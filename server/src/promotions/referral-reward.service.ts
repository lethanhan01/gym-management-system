import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common'
import {
  Prisma,
  PromotionDiscountType,
  PromotionSource,
  PromotionStatus,
  PromotionType,
  Referral,
  ReferralStatus,
  UserStatus,
} from '@prisma/client'
import { NotificationsService } from '../notifications/notifications.service'
import { PrismaService } from '../prisma/prisma.service'
import { generatePromoCode6 } from './promotion-code.util'

export interface ValidatedReferrer {
  memberId: bigint
  userId: bigint
  memberCode: string
}

export interface ReferralRewardIssued {
  referralId: bigint
  referrerUserId: bigint
  referrerMemberId: bigint
  referredMemberName: string
  promotionId: bigint
  promoCode: string
}

type DbClient = Prisma.TransactionClient | PrismaService

const MAX_CODE_GENERATION_ATTEMPTS = 15

@Injectable()
export class ReferralRewardService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notifications: NotificationsService
  ) {}

  async validateReferrerByCode(
    db: DbClient,
    rawCode: string,
    excludeMemberId?: bigint
  ): Promise<ValidatedReferrer> {
    const normalized = rawCode.trim().toUpperCase()
    if (!normalized) {
      throw new BadRequestException({
        success: false,
        code: 'REFERRAL_CODE_INVALID',
        message: 'Mã giới thiệu không hợp lệ',
      })
    }

    const member = await db.member.findFirst({
      where: {
        memberCode: { equals: normalized, mode: 'insensitive' },
        deletedAt: null,
      },
      include: {
        user: { select: { status: true, deletedAt: true } },
      },
    })

    if (
      !member ||
      member.user.deletedAt !== null ||
      member.user.status !== UserStatus.active ||
      (excludeMemberId !== undefined && member.memberId === excludeMemberId)
    ) {
      throw new BadRequestException({
        success: false,
        code: 'REFERRAL_CODE_INVALID',
        message: 'Mã giới thiệu không tồn tại hoặc không hợp lệ',
      })
    }

    return {
      memberId: member.memberId,
      userId: member.userId,
      memberCode: member.memberCode,
    }
  }

  async createPendingReferral(
    tx: Prisma.TransactionClient,
    args: { referrerMemberId: bigint; referredMemberId: bigint; referralCodeUsed: string }
  ): Promise<Referral> {
    return tx.referral.create({
      data: {
        referrerMemberId: args.referrerMemberId,
        referredMemberId: args.referredMemberId,
        referralCodeUsed: args.referralCodeUsed,
        status: ReferralStatus.pending,
      },
    })
  }

  /**
   * Hoàn tất trạng thái giới thiệu (pending -> rewarded) idempotent trong cùng transaction
   * thanh toán lần đầu thành công, đồng thời sinh mã 6 ký tự giảm 100% gắn riêng cho người giới thiệu.
   */
  async completeReferralAndIssueReward(
    tx: Prisma.TransactionClient,
    args: { referredMemberId: bigint; referredFullName: string; paymentId: bigint }
  ): Promise<ReferralRewardIssued | null> {
    const referral = await tx.referral.findUnique({
      where: { referredMemberId: args.referredMemberId },
      include: {
        referrerMember: {
          select: { memberId: true, userId: true, deletedAt: true },
        },
      },
    })

    if (!referral || referral.status !== ReferralStatus.pending) {
      return null
    }
    if (referral.referrerMember.deletedAt !== null) {
      return null
    }

    const rewardPromo = await this.createUniqueRewardPromotion(
      tx,
      referral.referrerMemberId,
      args.referredFullName
    )

    const updated = await tx.referral.updateMany({
      where: {
        referralId: referral.referralId,
        status: ReferralStatus.pending,
      },
      data: {
        status: ReferralStatus.rewarded,
        rewardedPaymentId: args.paymentId,
        rewardPromotionId: rewardPromo.promotionId,
        rewardedAt: new Date(),
      },
    })

    if (updated.count !== 1) {
      await tx.promotion.delete({ where: { promotionId: rewardPromo.promotionId } })
      return null
    }

    return {
      referralId: referral.referralId,
      referrerUserId: referral.referrerMember.userId,
      referrerMemberId: referral.referrerMemberId,
      referredMemberName: args.referredFullName,
      promotionId: rewardPromo.promotionId,
      promoCode: rewardPromo.code,
    }
  }

  async notifyReferralReward(reward: ReferralRewardIssued): Promise<void> {
    await this.notifications.safeNotifyUser(reward.referrerUserId, {
      type: 'promotion.referral_reward',
      title: 'Nhận mã khuyến mãi giảm 100%',
      message: `Hội viên ${reward.referredMemberName} bạn giới thiệu đã thanh toán gói tập thành công. Mã khuyến mãi giảm 100% của bạn là: ${reward.promoCode}`,
      resourceType: 'promotion',
      resourceId: reward.promotionId.toString(),
      metadata: {
        promoCode: reward.promoCode,
        referredMemberName: reward.referredMemberName,
        discountPercent: 100,
      },
      dedupeKey: `referral:${reward.referralId.toString()}:reward`,
    })
  }

  private async createUniqueRewardPromotion(
    tx: Prisma.TransactionClient,
    referrerMemberId: bigint,
    referredFullName: string
  ): Promise<{ promotionId: bigint; code: string }> {
    for (let attempt = 0; attempt < MAX_CODE_GENERATION_ATTEMPTS; attempt++) {
      const code = generatePromoCode6()
      try {
        const created = await tx.promotion.create({
          data: {
            name: `Thưởng giới thiệu - ${referredFullName}`.slice(0, 120),
            description: `Mã giảm 100% tự động cấp khi giới thiệu thành công hội viên ${referredFullName}.`,
            type: PromotionType.promo_code,
            source: PromotionSource.referral_reward,
            code,
            discountType: PromotionDiscountType.percent,
            discountValue: new Prisma.Decimal(100),
            startsAt: null,
            endsAt: null,
            maxUses: 1,
            usedCount: 0,
            assignedMemberId: referrerMemberId,
            applyToAllPackages: true,
            status: PromotionStatus.active,
          },
          select: { promotionId: true, code: true },
        })
        return { promotionId: created.promotionId, code: created.code ?? code }
      } catch (err) {
        if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
          continue
        }
        throw err
      }
    }

    throw new InternalServerErrorException({
      success: false,
      code: 'PROMO_CODE_GENERATION_FAILED',
      message: 'Không thể tạo mã khuyến mãi duy nhất sau nhiều lần thử',
    })
  }
}
