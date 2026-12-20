import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common'
import { PackageStatus, PaymentStatus, Prisma, SubscriptionStatus } from '@prisma/client'
import { AuthenticatedUser } from '../../auth/types/jwt-payload.interface'
import { AuditService } from '../../common/audit/audit.service'
import { PrismaService } from '../../prisma/prisma.service'
import { NotificationsService } from '../../notifications/notifications.service'
import { PromotionsPricingService } from '../../promotions/promotions-pricing.service'
import { CreateSubscriptionDto } from './dto/create-subscription.dto'
import { ListSubscriptionsDto } from './dto/list-subscriptions.dto'
import { RenewSubscriptionDto } from './dto/renew-subscription.dto'

function todayVN(): Date {
  const s = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' })
  return new Date(s)
}

function addDays(d: Date, n: number): Date {
  const r = new Date(d)
  r.setDate(r.getDate() + n)
  return r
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
export class SubscriptionsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
    private readonly notifications: NotificationsService,
    private readonly promotionsPricing: PromotionsPricingService
  ) {}

  async createSubscription(dto: CreateSubscriptionDto, caller: AuthenticatedUser) {
    const memberId = BigInt(dto.memberId)

    if (!isOwnerOrStaff(caller) && caller.roles.includes('member')) {
      const callerMemberId = await this.resolveCallerMemberId(caller)
      if (callerMemberId !== memberId) {
        throw new ForbiddenException({
          success: false,
          code: 'FORBIDDEN',
          message: 'Member chi duoc tao subscription cho chinh minh',
        })
      }
    }

    const member = await this.prisma.member.findFirst({
      where: { memberId, deletedAt: null },
      include: { user: true },
    })
    if (!member)
      throw new BadRequestException({
        success: false,
        code: 'FK_CONSTRAINT',
        message: 'Hoi vien khong ton tai',
      })

    if (!isOwnerOrStaff(caller) && !member.user.emailVerifiedAt) {
      throw new ForbiddenException({
        success: false,
        code: 'EMAIL_NOT_VERIFIED',
        message: 'Hoi vien chua xac thuc email',
      })
    }

    const pkg = await this.prisma.package.findFirst({
      where: { packageId: BigInt(dto.packageId), status: 'active', deletedAt: null },
    })
    if (!pkg)
      throw new BadRequestException({
        success: false,
        code: 'FK_CONSTRAINT',
        message: 'Goi tap khong ton tai hoac da ngung kinh doanh',
      })

    const existingSub = await this.prisma.subscription.findFirst({
      where: {
        memberId,
        deletedAt: null,
        OR: [
          { status: SubscriptionStatus.pending },
          { status: SubscriptionStatus.active, endDate: { gte: todayVN() } },
        ],
      },
    })
    if (existingSub) {
      throw new ConflictException({
        success: false,
        code: 'SUBSCRIPTION_ALREADY_EXISTS',
        message:
          'Hoi vien da co goi tap dang hoat dong hoac cho kich hoat. Vui long huy goi cu truoc khi dang ky goi moi.',
      })
    }

    let trainerId: bigint | null = null
    if (pkg.includesPt) {
      if (!dto.trainerId) {
        throw new BadRequestException({
          success: false,
          code: 'TRAINER_REQUIRED',
          message: 'Goi tap co PT yeu cau chon PT truoc khi dang ky',
        })
      }
      const trainer = await this.prisma.staff.findFirst({
        where: {
          staffId: BigInt(dto.trainerId),
          deletedAt: null,
          position: { in: ['trainer', 'pt'] },
        },
      })
      if (!trainer)
        throw new BadRequestException({
          success: false,
          code: 'TRAINER_NOT_FOUND',
          message: 'PT khong ton tai hoac khong hop le',
        })
      trainerId = trainer.staffId
    }

    const today = todayVN()
    const endDate = addDays(today, pkg.durationDays - 1)

    const subscription = await this.prisma.$transaction(async (tx) => {
      const sub = await tx.subscription.create({
        data: {
          memberId,
          packageId: pkg.packageId,
          trainerId,
          startDate: today,
          endDate,
          status: SubscriptionStatus.pending,
        },
        include: { member: true, package: true, trainer: { include: { user: true } } },
      })
      if (trainerId !== null) {
        await tx.member.update({ where: { memberId }, data: { primaryTrainerId: trainerId } })
      }
      return sub
    })

    this.audit.log({
      actorUserId: caller.userId,
      action: 'subscription.create',
      resourceType: 'subscription',
      resourceId: subscription.subscriptionId.toString(),
      afterData: {
        memberId: memberId.toString(),
        packageId: dto.packageId,
        trainerId: trainerId?.toString() ?? null,
        startDate: today,
        endDate,
        status: 'pending',
      } as unknown as Record<string, unknown>,
    })

    await this.notifySubscriptionCreated(subscription, caller.userId)

    return { data: this.serializeSubscription(subscription) }
  }

  async renewSubscription(
    subscriptionId: bigint,
    dto: RenewSubscriptionDto,
    caller: AuthenticatedUser
  ) {
    const sub = await this.prisma.subscription.findFirst({
      where: { subscriptionId, deletedAt: null },
      include: {
        member: { include: { user: true } },
        package: true,
        trainer: { include: { user: true } },
      },
    })
    if (!sub || sub.status !== SubscriptionStatus.active) {
      throw new NotFoundException({
        success: false,
        code: 'NOT_FOUND',
        message: 'Chi co the gia han goi dang hoat dong',
      })
    }

    if (sub.package!.status !== PackageStatus.active) {
      throw new BadRequestException({
        success: false,
        code: 'PACKAGE_INACTIVE',
        message: 'Gói tập này đã ngừng bán, không thể gia hạn.',
      })
    }

    await this.assertCanAccessSubscription(sub.memberId, sub.member.userId, caller)

    const newEndDate = addDays(sub.endDate, sub.package!.durationDays)
    const packagePrice = decimalToNumber(sub.package!.price)
    // Gia han = tinh giam gia tai server + cong them duration + ghi lich su thanh toan
    // trong cung 1 transaction de tranh lech du lieu giua thanh toan va han goi.
    const { updated, discount } = await this.prisma.$transaction(async (tx) => {
      const resolvedDiscount = await this.promotionsPricing.resolveAndLockDiscount(tx, {
        packageId: sub.packageId,
        packagePrice,
        context: 'renew',
        memberId: sub.memberId,
        promoCode: dto.promoCode,
      })
      await tx.payment.create({
        data: {
          memberId: sub.memberId,
          subscriptionId: sub.subscriptionId,
          originalAmount: new Prisma.Decimal(resolvedDiscount.originalAmount),
          discountAmount: new Prisma.Decimal(resolvedDiscount.discountAmount),
          amount: new Prisma.Decimal(resolvedDiscount.finalAmount),
          appliedDiscountType: resolvedDiscount.appliedDiscountType,
          appliedPromoCode: resolvedDiscount.appliedPromoCode,
          promotionId: resolvedDiscount.promotionId,
          referralId: resolvedDiscount.referralId,
          method: dto.method,
          status: PaymentStatus.success,
          transactionReference: dto.transactionReference?.trim() || null,
          paidAt: new Date(),
        },
      })
      const renewedSub = await tx.subscription.update({
        where: { subscriptionId },
        data: { endDate: newEndDate },
        include: { member: true, package: true, trainer: { include: { user: true } } },
      })
      return { updated: renewedSub, discount: resolvedDiscount }
    })

    this.audit.log({
      actorUserId: caller.userId,
      action: 'subscription.renew',
      resourceType: 'subscription',
      resourceId: subscriptionId.toString(),
      beforeData: { endDate: sub.endDate } as unknown as Record<string, unknown>,
      afterData: {
        endDate: newEndDate,
        originalAmount: discount.originalAmount,
        discountAmount: discount.discountAmount,
        finalAmount: discount.finalAmount,
        appliedDiscountType: discount.appliedDiscountType,
      } as unknown as Record<string, unknown>,
    })

    await this.notifySubscriptionRenewed(updated, caller.userId)

    return {
      data: {
        ...this.serializeSubscription(updated),
        payment: {
          originalAmount: discount.originalAmount,
          discountAmount: discount.discountAmount,
          finalAmount: discount.finalAmount,
          appliedDiscountType: discount.appliedDiscountType,
          appliedPromoCode: discount.appliedPromoCode,
        },
      },
    }
  }

  private async applySubscriptionRoleScope(
    where: Prisma.SubscriptionWhereInput,
    memberId: number | undefined,
    caller: AuthenticatedUser
  ): Promise<void> {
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
          message: 'Member chi duoc xem subscription cua chinh minh',
        })
      }
      where.memberId = selfMemberId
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
        where.trainerId = caller.staffId
      }
      return
    }

    throw new ForbiddenException({
      success: false,
      code: 'FORBIDDEN',
      message: 'Khong co quyen xem subscriptions',
    })
  }

  async listSubscriptions(dto: ListSubscriptionsDto, caller: AuthenticatedUser) {
    const {
      page = 1,
      pageSize = 20,
      memberId,
      packageId,
      status,
      from,
      to,
      sort = 'created_at:desc',
    } = dto
    const where: Prisma.SubscriptionWhereInput = { deletedAt: null }

    if (packageId) where.packageId = BigInt(packageId)
    if (status) where.status = status
    if (from || to) {
      where.createdAt = {
        ...(from ? { gte: new Date(from) } : {}),
        ...(to ? { lte: new Date(`${to}T23:59:59.999Z`) } : {}),
      }
    }

    await this.applySubscriptionRoleScope(where, memberId, caller)

    const orderBy = this.buildOrder(sort)
    const data = await this.prisma.subscription.findMany({
      where,
      include: { member: true, package: true, trainer: { include: { user: true } } },
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy,
    })
    const total = await this.prisma.subscription.count({ where })

    return {
      data: data.map((s) => this.serializeSubscription(s)),
      meta: {
        page,
        pageSize,
        totalItems: total,
        totalPages: Math.max(1, Math.ceil(total / pageSize)),
      },
    }
  }

  async listByMember(memberId: bigint, caller: AuthenticatedUser) {
    return this.listSubscriptions({ memberId: Number(memberId), page: 1, pageSize: 100 }, caller)
  }

  async getSubscription(subscriptionId: bigint, caller: AuthenticatedUser) {
    const sub = await this.prisma.subscription.findFirst({
      where: { subscriptionId, deletedAt: null },
      include: {
        member: { include: { user: true } },
        package: true,
        trainer: { include: { user: true } },
      },
    })
    if (!sub)
      throw new NotFoundException({
        success: false,
        code: 'NOT_FOUND',
        message: 'Subscription khong ton tai',
      })
    await this.assertCanAccessSubscription(sub.memberId, sub.member.userId, caller)
    return { data: this.serializeSubscription(sub) }
  }

  async cancelSubscription(subscriptionId: bigint, caller: AuthenticatedUser) {
    const sub = await this.prisma.subscription.findFirst({
      where: { subscriptionId, deletedAt: null },
      include: { member: { include: { user: true } }, package: true },
    })
    if (
      !sub ||
      sub.status === SubscriptionStatus.cancelled ||
      sub.status === SubscriptionStatus.expired
    ) {
      throw new NotFoundException({
        success: false,
        code: 'NOT_FOUND',
        message: 'Subscription khong ton tai',
      })
    }

    await this.assertCanAccessSubscription(sub.memberId, sub.member.userId, caller)

    if (sub.status !== SubscriptionStatus.active && sub.status !== SubscriptionStatus.pending) {
      throw new ConflictException({
        success: false,
        code: 'SUBSCRIPTION_NOT_CANCELLABLE',
        message: `Khong the huy subscription voi trang thai ${sub.status}`,
      })
    }

    const now = new Date()
    const today = todayVN()
    const yesterday = addDays(today, -1)
    const effectiveEndDate = new Date(Math.min(sub.endDate.getTime(), yesterday.getTime()))
    await this.prisma.$transaction(async (tx) => {
      await tx.subscription.update({
        where: { subscriptionId },
        data: { status: SubscriptionStatus.cancelled, cancelledAt: now, endDate: effectiveEndDate },
      })
      if (sub.trainerId !== null) {
        await tx.member.update({
          where: { memberId: sub.memberId },
          data: { primaryTrainerId: null },
        })
      }
    })

    this.audit.log({
      actorUserId: caller.userId,
      action: 'subscription.cancel',
      resourceType: 'subscription',
      resourceId: subscriptionId.toString(),
      beforeData: { status: sub.status } as unknown as Record<string, unknown>,
      afterData: { status: 'cancelled' } as unknown as Record<string, unknown>,
    })

    await this.notifySubscriptionCancelled(sub, caller.userId)

    return {
      data: {
        subscriptionId: subscriptionId.toString(),
        status: 'cancelled',
        cancelledAt: now,
        endDate: effectiveEndDate,
      },
    }
  }

  private async assertCanAccessSubscription(
    memberId: bigint,
    memberUserId: bigint,
    caller: AuthenticatedUser
  ) {
    if (isOwnerOrStaff(caller)) return
    if (
      caller.roles.includes('member') &&
      (caller.userId === memberUserId || caller.memberId === memberId)
    )
      return
    if (caller.roles.includes('trainer') && caller.staffId) {
      await this.assertTrainerOwnsMember(memberId, caller.staffId)
      return
    }
    throw new ForbiddenException({
      success: false,
      code: 'FORBIDDEN',
      message: 'Khong co quyen truy cap subscription nay',
    })
  }

  private async assertTrainerOwnsMember(memberId: bigint, staffId: bigint) {
    const activePtSub = await this.prisma.subscription.findFirst({
      where: {
        memberId,
        trainerId: staffId,
        status: SubscriptionStatus.active,
        endDate: { gte: todayVN() },
        deletedAt: null,
      },
    })
    if (!activePtSub) {
      throw new ForbiddenException({
        success: false,
        code: 'FORBIDDEN',
        message: 'PT khong phu trach member nay',
      })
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

  private async notifySubscriptionCreated(
    subscription: {
      subscriptionId: bigint
      member: { userId: bigint }
      package?: { name: string } | null
    },
    actorUserId: bigint
  ) {
    await this.notifications.safeNotifyUser(subscription.member.userId, {
      type: 'subscription.created',
      title: 'Da tao yeu cau dang ky goi',
      message: `Yeu cau dang ky goi ${subscription.package?.name ?? ''} da duoc tao va dang cho thanh toan.`,
      resourceType: 'subscription',
      resourceId: subscription.subscriptionId.toString(),
      metadata: { packageName: subscription.package?.name ?? null },
      dedupeKey: `subscription:${subscription.subscriptionId.toString()}:created`,
    })
    await this.notifications.safeNotifyGroups(
      ['owner', 'staff'],
      {
        type: 'subscription.created.admin',
        title: 'Dang ky goi moi',
        message: 'Co mot yeu cau dang ky goi moi dang cho xu ly.',
        resourceType: 'subscription',
        resourceId: subscription.subscriptionId.toString(),
        metadata: { packageName: subscription.package?.name ?? null },
        dedupeKey: `subscription:${subscription.subscriptionId.toString()}:created-admin`,
      },
      { excludeActorUserId: actorUserId }
    )
  }

  private async notifySubscriptionRenewed(
    subscription: {
      subscriptionId: bigint
      endDate?: Date | null
      member: { userId: bigint }
      package?: { name: string } | null
    },
    actorUserId: bigint
  ) {
    const endDateStr = subscription.endDate ? subscription.endDate.toISOString().split('T')[0] : 'unknown'
    await this.notifications.safeNotifyUser(subscription.member.userId, {
      type: 'subscription.renewed',
      title: 'Gia han goi thanh cong',
      message: `Goi ${subscription.package?.name ?? ''} da duoc gia han thanh cong.`,
      resourceType: 'subscription',
      resourceId: subscription.subscriptionId.toString(),
      metadata: { packageName: subscription.package?.name ?? null },
      dedupeKey: `subscription:${subscription.subscriptionId.toString()}:renewed:${endDateStr}`,
    })
    await this.notifications.safeNotifyGroups(
      ['owner', 'staff'],
      {
        type: 'subscription.renewed.admin',
        title: 'Goi tap duoc gia han',
        message: 'Co mot goi tap vua duoc gia han thanh cong.',
        resourceType: 'subscription',
        resourceId: subscription.subscriptionId.toString(),
        metadata: { packageName: subscription.package?.name ?? null },
        dedupeKey: `subscription:${subscription.subscriptionId.toString()}:renewed-admin:${endDateStr}`,
      },
      { excludeActorUserId: actorUserId }
    )
  }

  private async notifySubscriptionCancelled(
    subscription: {
      subscriptionId: bigint
      member: { userId: bigint }
      package?: { name: string } | null
    },
    actorUserId: bigint
  ) {
    await this.notifications.safeNotifyUser(subscription.member.userId, {
      type: 'subscription.cancelled',
      title: 'Goi tap da huy',
      message: `Goi ${subscription.package?.name ?? ''} da duoc huy.`,
      resourceType: 'subscription',
      resourceId: subscription.subscriptionId.toString(),
      metadata: { packageName: subscription.package?.name ?? null },
      dedupeKey: `subscription:${subscription.subscriptionId.toString()}:cancelled`,
    })
    await this.notifications.safeNotifyGroups(
      ['owner', 'staff'],
      {
        type: 'subscription.cancelled.admin',
        title: 'Goi tap da huy',
        message: 'Co mot goi tap vua duoc huy.',
        resourceType: 'subscription',
        resourceId: subscription.subscriptionId.toString(),
        metadata: { packageName: subscription.package?.name ?? null },
        dedupeKey: `subscription:${subscription.subscriptionId.toString()}:cancelled-admin`,
      },
      { excludeActorUserId: actorUserId }
    )
  }

  private buildOrder(sort: string): Prisma.SubscriptionOrderByWithRelationInput {
    const [field, dirRaw] = sort.split(':')
    const dir = dirRaw === 'asc' ? 'asc' : 'desc'
    if (field === 'start_date') return { startDate: dir }
    if (field === 'end_date') return { endDate: dir }
    return { createdAt: dir }
  }

  private serializeSubscription(sub: {
    subscriptionId: bigint
    memberId: bigint
    packageId: bigint
    trainerId?: bigint | null
    startDate: Date
    endDate: Date
    status: string
    cancelledAt: Date | null
    deletedAt: Date | null
    createdAt: Date
    member?: { memberCode?: string | null }
    package?: {
      packageId?: bigint
      packageCode?: string
      name: string
      durationDays: number
      price: { toFixed: (n: number) => string }
      status?: string
    }
    trainer?: { staffId: bigint; user: { fullName: string } } | null
  }) {
    const today = todayVN()
    const effectiveStatus = sub.status === 'active' && sub.endDate < today ? 'expired' : sub.status
    const daysLeft =
      effectiveStatus === 'active'
        ? Math.max(0, Math.ceil((sub.endDate.getTime() - today.getTime()) / 86400000) + 1)
        : null

    return {
      subscriptionId: sub.subscriptionId.toString(),
      memberId: sub.memberId.toString(),
      memberCode: sub.member?.memberCode ?? null,
      packageId: sub.packageId.toString(),
      packageName: sub.package?.name ?? null,
      package: sub.package
        ? {
            packageId: (sub.package.packageId ?? sub.packageId).toString(),
            packageCode: sub.package.packageCode ?? null,
            name: sub.package.name,
            durationDays: sub.package.durationDays,
            price: sub.package.price.toFixed(2),
            status: sub.package.status ?? null,
          }
        : null,
      trainerId: sub.trainerId?.toString() ?? null,
      trainerName: sub.trainer?.user?.fullName ?? null,
      startDate: sub.startDate,
      endDate: sub.endDate,
      status: effectiveStatus,
      daysLeft,
      cancelledAt: sub.cancelledAt,
      createdAt: sub.createdAt,
    }
  }
}
