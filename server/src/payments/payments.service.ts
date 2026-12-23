import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common'
import { PaymentDiscountType, PaymentStatus, Prisma, SubscriptionStatus } from '@prisma/client'
import { AuthenticatedUser } from '../auth/types/jwt-payload.interface'
import { ChatGateway } from '../chat/chat.gateway'
import { ChatService } from '../chat/chat.service'
import { AuditService } from '../common/audit/audit.service'
import { PrismaService } from '../prisma/prisma.service'
import { NotificationsService } from '../notifications/notifications.service'
import { LineMessagingService } from '../line-messaging/line-messaging.service'
import { PromotionsPricingService } from '../promotions/promotions-pricing.service'
import { ReferralRewardService } from '../promotions/referral-reward.service'
import { WorkoutPlansService } from '../workout/workout-plans/workout-plans.service'
import { CreatePaymentDto } from './dto/create-payment.dto'
import { ListPaymentsDto } from './dto/list-payments.dto'
import { CreatePaymentAccountDto } from './dto/create-payment-account.dto'

function todayVN(): Date {
  const s = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' })
  return new Date(s)
}

function isOwnerOrStaff(user: Pick<AuthenticatedUser, 'roles'>): boolean {
  return user.roles.some((r) => r === 'owner' || r === 'staff')
}

function decimalToNumber(value: unknown): number {
  if (typeof value === 'number') return value
  if (value && typeof value === 'object') {
    if ('toNumber' in value && typeof (value as { toNumber: unknown }).toNumber === 'function') {
      return (value as { toNumber: () => number }).toNumber()
    }
    if ('toFixed' in value && typeof (value as { toFixed: unknown }).toFixed === 'function') {
      return Number((value as { toFixed: (n: number) => string }).toFixed(2))
    }
  }
  return Number(value)
}

@Injectable()
export class PaymentsService {
  private readonly logger = new Logger(PaymentsService.name)

  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
    private readonly notifications: NotificationsService,
    private readonly lineMessaging: LineMessagingService,
    private readonly promotionsPricing: PromotionsPricingService,
    private readonly referralReward: ReferralRewardService,
    private readonly chatService: ChatService,
    private readonly chatGateway: ChatGateway,
    private readonly workoutPlans: WorkoutPlansService
  ) {}

  async createPayment(dto: CreatePaymentDto, caller: AuthenticatedUser) {
    const memberId = BigInt(dto.memberId)
    const subscriptionId = BigInt(dto.subscriptionId)

    if (caller.roles.includes('member') && !isOwnerOrStaff(caller)) {
      const selfMemberId = await this.resolveCallerMemberId(caller)
      if (selfMemberId !== memberId) {
        throw new ForbiddenException({
          success: false,
          code: 'FORBIDDEN',
          message: 'Member chi duoc thanh toan cho chinh minh',
        })
      }
    }

    const sub = await this.prisma.subscription.findFirst({
      where: { subscriptionId, deletedAt: null },
      include: { package: true, member: { include: { user: true } } },
    })
    if (sub?.memberId !== memberId) {
      throw new BadRequestException({
        success: false,
        code: 'FK_CONSTRAINT',
        message: 'memberId hoac subscriptionId khong hop le',
      })
    }

    if (sub.status !== SubscriptionStatus.pending) {
      throw new ConflictException({
        success: false,
        code: 'SUBSCRIPTION_NOT_PENDING',
        message: `Subscription dang o trang thai ${sub.status}`,
      })
    }

    const paymentStatus = dto.status ?? PaymentStatus.success
    const today = todayVN()
    const activeOther = await this.prisma.subscription.findFirst({
      where: {
        memberId: sub.memberId,
        subscriptionId: { not: sub.subscriptionId },
        status: SubscriptionStatus.active,
        endDate: { gte: today },
        deletedAt: null,
      },
    })
    const shouldActivate =
      paymentStatus === PaymentStatus.success && sub.startDate <= today && !activeOther

    const packagePrice = decimalToNumber(sub.package?.price ?? dto.amount ?? 0)

    const result = await this.prisma.$transaction(async (tx) => {
      const discount =
        paymentStatus === PaymentStatus.success
          ? await this.promotionsPricing.resolveAndLockDiscount(tx, {
              packageId: sub.packageId,
              packagePrice,
              context: 'buy',
              memberId: sub.memberId,
              promoCode: dto.promoCode,
            })
          : {
              originalAmount: Math.round(packagePrice),
              discountAmount: 0,
              finalAmount: Math.round(packagePrice),
              appliedDiscountType: PaymentDiscountType.none,
              promotionId: null,
              promotionName: null,
              appliedPromoCode: null,
              referralId: null,
            }

      const payment = await tx.payment.create({
        data: {
          memberId: sub.memberId,
          subscriptionId: sub.subscriptionId,
          originalAmount: new Prisma.Decimal(discount.originalAmount),
          discountAmount: new Prisma.Decimal(discount.discountAmount),
          amount: new Prisma.Decimal(discount.finalAmount),
          appliedDiscountType: discount.appliedDiscountType,
          appliedPromoCode: discount.appliedPromoCode,
          promotionId: discount.promotionId,
          referralId: discount.referralId,
          method: dto.method,
          status: paymentStatus,
          transactionReference: dto.transactionReference?.trim() || null,
          paidAt: new Date(),
        },
      })

      const subscription = shouldActivate
        ? await tx.subscription.update({
            where: { subscriptionId: sub.subscriptionId },
            data: { status: SubscriptionStatus.active },
            include: { package: true },
          })
        : sub

      const rewardIssued =
        paymentStatus === PaymentStatus.success
          ? await this.referralReward.completeReferralAndIssueReward(tx, {
              referredMemberId: sub.memberId,
              referredFullName: sub.member.user.fullName,
              paymentId: payment.paymentId,
            })
          : null

      return { payment, subscription, discount, rewardIssued }
    })

    if (result.rewardIssued) {
      await this.referralReward.notifyReferralReward(result.rewardIssued)
    }

    this.audit.log({
      actorUserId: caller.userId,
      action: paymentStatus === PaymentStatus.success ? 'payment.success' : 'payment.fail',
      resourceType: 'payment',
      resourceId: result.payment.paymentId.toString(),
      afterData: {
        subscriptionId: dto.subscriptionId,
        originalAmount: result.discount.originalAmount,
        discountAmount: result.discount.discountAmount,
        amount: result.discount.finalAmount,
        appliedDiscountType: result.discount.appliedDiscountType,
        appliedPromoCode: result.discount.appliedPromoCode,
        method: dto.method,
        status: paymentStatus,
        activated: shouldActivate,
      } as unknown as Record<string, unknown>,
    })
    if (shouldActivate) {
      this.audit.log({
        actorUserId: caller.userId,
        action: 'subscription.activate',
        resourceType: 'subscription',
        resourceId: sub.subscriptionId.toString(),
        afterData: {
          activatedByPaymentId: result.payment.paymentId.toString(),
        } as unknown as Record<string, unknown>,
      })
    }

    await this.notifyPaymentResult({
      paymentId: result.payment.paymentId,
      subscriptionId: sub.subscriptionId,
      memberUserId: sub.member.userId,
      packageName: sub.package?.name ?? null,
      status: paymentStatus,
      subscriptionActivated: shouldActivate,
      actorUserId: caller.userId,
    })

    if (shouldActivate && sub.package?.includesPt && sub.trainerId != null) {
      try {
        const greeting = await this.chatService.sendFirstTimeTrainerGreeting(
          sub.memberId,
          sub.trainerId
        )
        if (greeting) {
          await this.chatGateway.broadcastNewMessage(greeting.conversationId, greeting)
        }
      } catch (error) {
        this.logger.warn(
          `Auto trainer greeting failed (subscriptionId=${sub.subscriptionId.toString()}): ${error instanceof Error ? error.message : String(error)}`
        )
      }

      try {
        await this.workoutPlans.autoAssignDefaultPlanIfUnassigned(sub.memberId, sub.trainerId)
      } catch (error) {
        this.logger.warn(
          `Auto workout plan assignment failed (subscriptionId=${sub.subscriptionId.toString()}): ${error instanceof Error ? error.message : String(error)}`
        )
      }
    }

    return {
      data: {
        paymentId: result.payment.paymentId.toString(),
        subscriptionId: sub.subscriptionId.toString(),
        memberId: sub.memberId.toString(),
        originalAmount: result.discount.originalAmount.toFixed(2),
        discountAmount: result.discount.discountAmount.toFixed(2),
        amount: result.payment.amount.toFixed(2),
        appliedDiscountType: result.discount.appliedDiscountType,
        appliedPromoCode: result.discount.appliedPromoCode,
        promotionName: result.discount.promotionName,
        method: result.payment.method,
        status: result.payment.status,
        transactionReference: result.payment.transactionReference,
        paidAt: result.payment.paidAt,
        subscription: {
          subscriptionId: result.subscription.subscriptionId.toString(),
          status: result.subscription.status,
          startDate: result.subscription.startDate,
          endDate: result.subscription.endDate,
        },
        subscriptionActivated: shouldActivate,
      },
    }
  }

  async listPayments(dto: ListPaymentsDto, caller: AuthenticatedUser) {
    const {
      page = 1,
      pageSize = 20,
      memberId,
      subscriptionId,
      status,
      method,
      sort = 'paid_at:desc',
    } = dto
    const from = dto.from ?? dto.dateFrom
    const to = dto.to ?? dto.dateTo

    const where: Prisma.PaymentWhereInput = {}
    if (subscriptionId) where.subscriptionId = BigInt(subscriptionId)
    if (status) where.status = status
    if (method) where.method = method
    if (from || to) {
      where.paidAt = {
        ...(from ? { gte: new Date(from) } : {}),
        ...(to ? { lte: new Date(`${to}T23:59:59.999Z`) } : {}),
      }
    }

    await this.applyCallerPaymentScope(where, memberId, subscriptionId, caller)

    const orderBy = this.buildOrder(sort)
    const data = await this.prisma.payment.findMany({
      where,
      include: {
        member: {
          include: {
            user: true,
            primaryTrainer: { include: { user: true } },
          },
        },
        subscription: {
          include: {
            package: true,
            trainer: { include: { user: true } },
          },
        },
        promotion: {
          select: { promotionId: true, name: true, code: true },
        },
      },
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy,
    })
    const total = await this.prisma.payment.count({ where })

    return {
      data: data.map((p) => {
        const responsibleStaff = p.subscription.trainer ?? p.member?.primaryTrainer ?? null
        const packageData = p.subscription.package
        const packageName = packageData?.name ?? 'Goi tap'
        return {
          paymentId: p.paymentId.toString(),
          memberId: p.memberId.toString(),
          subscriptionId: p.subscriptionId.toString(),
          packageName,
          originalAmount: (p.originalAmount ?? p.amount).toFixed(2),
          discountAmount: p.discountAmount ? p.discountAmount.toFixed(2) : '0.00',
          amount: p.amount.toFixed(2),
          appliedDiscountType: p.appliedDiscountType ?? PaymentDiscountType.none,
          appliedPromoCode: p.appliedPromoCode ?? null,
          promotionName: p.promotion?.name ?? null,
          method: p.method,
          status: p.status,
          transactionReference: p.transactionReference,
          paidAt: p.paidAt,
          canRefund: isOwnerOrStaff(caller) && p.status === PaymentStatus.success,
          member: {
            memberId: p.member?.memberId.toString() ?? p.memberId.toString(),
            memberCode: p.member?.memberCode ?? `MEM-${p.memberId.toString()}`,
            fullName: p.member?.user.fullName ?? `Hoi vien #${p.memberId.toString()}`,
          },
          service: {
            subscriptionId:
              p.subscription.subscriptionId?.toString() ?? p.subscriptionId.toString(),
            packageId: packageData?.packageId?.toString() ?? '',
            packageCode: packageData?.packageCode ?? '',
            name: packageName,
          },
          staff: responsibleStaff
            ? {
                staffId: responsibleStaff.staffId.toString(),
                staffCode: responsibleStaff.staffCode,
                fullName: responsibleStaff.user.fullName,
                source: p.subscription.trainer ? 'subscription' : 'member',
              }
            : null,
        }
      }),
      meta: {
        page,
        pageSize,
        totalItems: total,
        totalPages: Math.max(1, Math.ceil(total / pageSize)),
      },
    }
  }

  private async resolveCallerMemberId(caller: AuthenticatedUser): Promise<bigint> {
    if (caller.memberId) return caller.memberId
    const member = await this.prisma.member.findFirst({
      where: { userId: caller.userId, deletedAt: null },
    })
    if (!member)
      throw new ForbiddenException({
        success: false,
        code: 'MEMBER_PROFILE_NOT_FOUND',
        message: 'Khong tim thay member profile',
      })
    return member.memberId
  }

  private async applyCallerPaymentScope(
    where: Prisma.PaymentWhereInput,
    memberId: number | string | bigint | undefined,
    subscriptionId: number | string | bigint | undefined,
    caller: AuthenticatedUser
  ) {
    if (isOwnerOrStaff(caller)) {
      if (memberId) where.memberId = BigInt(memberId)
      return
    }

    if (caller.roles.includes('member')) {
      const selfMemberId = await this.resolveCallerMemberId(caller)
      if (memberId && BigInt(memberId) !== selfMemberId) {
        throw new ForbiddenException({
          success: false,
          code: 'FORBIDDEN',
          message: 'Member chi duoc xem payment cua chinh minh',
        })
      }
      where.memberId = selfMemberId
      if (subscriptionId) {
        await this.assertSubscriptionBelongsToMember(BigInt(subscriptionId), selfMemberId)
      }
      return
    }

    if (caller.roles.includes('trainer')) {
      if (!caller.staffId) {
        throw new ForbiddenException({
          success: false,
          code: 'FORBIDDEN',
          message: 'Khong tim thay staff profile',
        })
      }
      if (memberId) {
        await this.assertTrainerOwnsMember(BigInt(memberId), caller.staffId)
        where.memberId = BigInt(memberId)
      } else {
        where.member = { primaryTrainerId: caller.staffId }
      }
      return
    }

    throw new ForbiddenException({
      success: false,
      code: 'FORBIDDEN',
      message: 'Khong co quyen xem payments',
    })
  }

  private async notifyPaymentResult(args: {
    paymentId: bigint
    subscriptionId: bigint
    memberUserId: bigint
    packageName: string | null
    status: PaymentStatus
    subscriptionActivated: boolean
    actorUserId: bigint
  }) {
    const isSuccess = args.status === PaymentStatus.success
    let memberTitle = 'Thanh toan that bai'
    let memberMessage = `Thanh toan cho goi ${args.packageName ?? ''} khong thanh cong.`

    if (isSuccess) {
      if (args.subscriptionActivated) {
        memberTitle = 'Thanh toan thanh cong'
        memberMessage = `Thanh toan thanh cong, goi ${args.packageName ?? ''} da duoc kich hoat.`
      } else {
        memberTitle = 'Da ghi nhan thanh toan'
        memberMessage = `Thanh toan cho goi ${args.packageName ?? ''} da duoc ghi nhan va dang cho kich hoat.`
      }
    }

    await this.notifications.safeNotifyUser(args.memberUserId, {
      type: isSuccess ? 'payment.success' : 'payment.failed',
      title: memberTitle,
      message: memberMessage,
      resourceType: 'payment',
      resourceId: args.paymentId.toString(),
      metadata: {
        subscriptionId: args.subscriptionId.toString(),
        subscriptionActivated: args.subscriptionActivated,
        packageName: args.packageName,
      },
      dedupeKey: `payment:${args.paymentId.toString()}:${args.status}`,
    })
    if (isSuccess) {
      await this.lineMessaging.safePushPaymentSuccess(args.paymentId)
    }
    await this.notifications.safeNotifyGroups(
      ['owner', 'staff'],
      {
        type: isSuccess ? 'payment.success.admin' : 'payment.failed.admin',
        title: isSuccess ? 'Thanh toan moi' : 'Thanh toan that bai',
        message: isSuccess
          ? 'Co mot giao dich thanh toan moi.'
          : 'Co mot giao dich thanh toan that bai.',
        resourceType: 'payment',
        resourceId: args.paymentId.toString(),
        metadata: {
          subscriptionId: args.subscriptionId.toString(),
          subscriptionActivated: args.subscriptionActivated,
          packageName: args.packageName,
        },
        dedupeKey: `payment:${args.paymentId.toString()}:${args.status}:admin`,
      },
      { excludeActorUserId: args.actorUserId }
    )
  }

  private async assertSubscriptionBelongsToMember(subscriptionId: bigint, memberId: bigint) {
    const sub = await this.prisma.subscription.findFirst({
      where: { subscriptionId, deletedAt: null },
    })
    if (sub?.memberId !== memberId) {
      throw new ForbiddenException({
        success: false,
        code: 'FORBIDDEN',
        message: 'Subscription khong thuoc member nay',
      })
    }
  }

  private async assertTrainerOwnsMember(memberId: bigint, staffId: bigint) {
    const member = await this.prisma.member.findFirst({ where: { memberId, deletedAt: null } })
    if (member?.primaryTrainerId !== staffId) {
      throw new ForbiddenException({
        success: false,
        code: 'FORBIDDEN',
        message: 'PT khong phu trach member nay',
      })
    }
  }

  private buildOrder(sort: string): Prisma.PaymentOrderByWithRelationInput {
    const [field, dirRaw] = sort.split(':')
    const dir = dirRaw === 'asc' ? 'asc' : 'desc'
    if (field === 'amount') return { amount: dir }
    return { paidAt: dir }
  }

  async listPaymentAccounts(memberId: bigint) {
    const accounts = await this.prisma.paymentAccount.findMany({
      where: { memberId, deletedAt: null },
      orderBy: [{ isDefault: 'desc' }, { createdAt: 'asc' }],
    })
    return { accounts }
  }

  async createPaymentAccount(memberId: bigint, dto: CreatePaymentAccountDto) {
    if (dto.isDefault) {
      await this.prisma.paymentAccount.updateMany({
        where: { memberId, deletedAt: null },
        data: { isDefault: false },
      })
    }
    const account = await this.prisma.paymentAccount.create({
      data: {
        memberId,
        type: dto.type,
        provider: dto.provider,
        accountRef: dto.accountRef,
        label: dto.label,
        isDefault: dto.isDefault ?? false,
      },
    })
    return { account }
  }

  async setDefaultPaymentAccount(memberId: bigint, accountId: number) {
    await this.prisma.paymentAccount.updateMany({
      where: { memberId, deletedAt: null },
      data: { isDefault: false },
    })
    const account = await this.prisma.paymentAccount.update({
      where: { accountId },
      data: { isDefault: true },
    })
    return { account }
  }

  async removePaymentAccount(memberId: bigint, accountId: number) {
    const account = await this.prisma.paymentAccount.findFirst({
      where: { accountId, deletedAt: null },
    })
    if (!account)
      throw new NotFoundException({ success: false, message: 'Tài khoản không tồn tại' })
    if (account.memberId !== memberId)
      throw new ForbiddenException({ success: false, message: 'Không có quyền xoá tài khoản này' })
    await this.prisma.paymentAccount.update({
      where: { accountId },
      data: { deletedAt: new Date() },
    })
    return { success: true }
  }
}
