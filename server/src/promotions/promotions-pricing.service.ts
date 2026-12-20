import { BadRequestException, ConflictException, Injectable } from '@nestjs/common'
import {
  PaymentDiscountType,
  PaymentStatus,
  Prisma,
  PromotionDiscountType,
  PromotionStatus,
  PromotionType,
  ReferralStatus,
} from '@prisma/client'
import { PrismaService } from '../prisma/prisma.service'
import { isValidPromoCodeFormat, normalizePromoCode } from './promotion-code.util'

export type DiscountContext = 'buy' | 'renew' | 'counter_register'

export interface DiscountPreviewInput {
  packageId: bigint
  packagePrice: number
  context: DiscountContext
  memberId?: bigint | null
  promoCode?: string | null
  /** Dùng cho luồng đăng ký mới tại quầy khi hội viên chưa có bản ghi Referral trong DB. */
  hasPendingReferralOverride?: boolean
  now?: Date
}

export interface DiscountResolution {
  originalAmount: number
  discountAmount: number
  finalAmount: number
  appliedDiscountType: PaymentDiscountType
  promotionId: bigint | null
  promotionName: string | null
  appliedPromoCode: string | null
  referralId: bigint | null
}

type DbClient = Prisma.TransactionClient | PrismaService

@Injectable()
export class PromotionsPricingService {
  constructor(private readonly prisma: PrismaService) {}

  async previewDiscount(input: DiscountPreviewInput): Promise<DiscountResolution> {
    return this.resolveDiscount(this.prisma, input)
  }

  /**
   * Tính giá tập trung và khóa nguyên tử lượt sử dụng mã khuyến mãi (chống race condition)
   * bên trong một Prisma $transaction.
   */
  async resolveAndLockDiscount(
    tx: Prisma.TransactionClient,
    input: DiscountPreviewInput
  ): Promise<DiscountResolution> {
    const resolution = await this.resolveDiscount(tx, input)

    if (
      resolution.appliedDiscountType === PaymentDiscountType.promo_code &&
      resolution.promotionId !== null
    ) {
      await this.lockPromoCodeUsage(tx, resolution.promotionId, input.now ?? new Date())
    } else if (
      resolution.appliedDiscountType === PaymentDiscountType.time_based &&
      resolution.promotionId !== null
    ) {
      await tx.promotion.update({
        where: { promotionId: resolution.promotionId },
        data: { usedCount: { increment: 1 } },
      })
    }

    return resolution
  }

  private async resolveDiscount(
    db: DbClient,
    input: DiscountPreviewInput
  ): Promise<DiscountResolution> {
    if (!Number.isFinite(input.packagePrice) || input.packagePrice < 0) {
      throw new BadRequestException({
        success: false,
        code: 'INVALID_PACKAGE_PRICE',
        message: 'Giá gói tập không hợp lệ',
      })
    }

    const originalAmount = Math.round(input.packagePrice)
    const now = input.now ?? new Date()
    const rawCode = input.promoCode?.trim()

    // 1. Nếu có nhập mã khuyến mãi 6 ký tự (Loại 2) -> validate nghiêm ngặt & giảm 100%
    if (rawCode) {
      const code = normalizePromoCode(rawCode)
      if (!isValidPromoCodeFormat(code)) {
        throw new BadRequestException({
          success: false,
          code: 'PROMO_CODE_INVALID_FORMAT',
          message: 'Mã khuyến mãi phải gồm đúng 6 ký tự chữ in hoa hoặc chữ số',
        })
      }

      const promo = await db.promotion.findFirst({
        where: { code, type: PromotionType.promo_code, deletedAt: null },
      })
      if (!promo) {
        throw new BadRequestException({
          success: false,
          code: 'PROMO_CODE_NOT_FOUND',
          message: 'Mã khuyến mãi không tồn tại',
        })
      }
      if (promo.status !== PromotionStatus.active) {
        throw new BadRequestException({
          success: false,
          code: 'PROMO_CODE_INACTIVE',
          message: 'Mã khuyến mãi đã ngừng hoạt động',
        })
      }
      if (promo.startsAt && promo.startsAt > now) {
        throw new BadRequestException({
          success: false,
          code: 'PROMO_CODE_NOT_STARTED',
          message: 'Mã khuyến mãi chưa đến thời gian sử dụng',
        })
      }
      if (promo.endsAt && promo.endsAt < now) {
        throw new BadRequestException({
          success: false,
          code: 'PROMO_CODE_EXPIRED',
          message: 'Mã khuyến mãi đã hết hạn sử dụng',
        })
      }
      if (promo.maxUses !== null && promo.usedCount >= promo.maxUses) {
        throw new ConflictException({
          success: false,
          code: 'PROMO_CODE_EXHAUSTED',
          message: 'Mã khuyến mãi đã hết lượt sử dụng',
        })
      }
      if (
        promo.assignedMemberId !== null &&
        (!input.memberId || promo.assignedMemberId !== input.memberId)
      ) {
        throw new BadRequestException({
          success: false,
          code: 'PROMO_CODE_NOT_ASSIGNED',
          message: 'Mã khuyến mãi này không thuộc tài khoản hội viên hiện tại',
        })
      }

      const discountAmount = this.computePromotionDiscount(
        originalAmount,
        promo.discountType,
        Number(promo.discountValue)
      )

      return {
        originalAmount,
        discountAmount,
        finalAmount: Math.max(0, originalAmount - discountAmount),
        appliedDiscountType: PaymentDiscountType.promo_code,
        promotionId: promo.promotionId,
        promotionName: promo.name,
        appliedPromoCode: promo.code ?? code,
        referralId: null,
      }
    }

    // 2. Không nhập mã Loại 2 -> so sánh ưu đãi giới thiệu 50% (nếu đủ điều kiện) vs KM Loại 1 tốt nhất
    const referralCandidate = await this.resolveReferralCandidate(db, input, originalAmount)
    const timeBasedCandidate = await this.resolveBestTimePromotion(
      db,
      input.packageId,
      originalAmount,
      now
    )

    if (!referralCandidate && !timeBasedCandidate) {
      return {
        originalAmount,
        discountAmount: 0,
        finalAmount: originalAmount,
        appliedDiscountType: PaymentDiscountType.none,
        promotionId: null,
        promotionName: null,
        appliedPromoCode: null,
        referralId: null,
      }
    }

    // Quy tắc không cộng dồn: chọn 1 mức giảm lớn nhất; nếu bằng nhau ưu tiên referral 50%
    if (
      referralCandidate &&
      (!timeBasedCandidate ||
        referralCandidate.discountAmount >= timeBasedCandidate.discountAmount)
    ) {
      return {
        originalAmount,
        discountAmount: referralCandidate.discountAmount,
        finalAmount: Math.max(0, originalAmount - referralCandidate.discountAmount),
        appliedDiscountType: PaymentDiscountType.referral_50,
        promotionId: null,
        promotionName: 'Ưu đãi giới thiệu hội viên mới (-50%)',
        appliedPromoCode: null,
        referralId: referralCandidate.referralId,
      }
    }

    const best = timeBasedCandidate!
    return {
      originalAmount,
      discountAmount: best.discountAmount,
      finalAmount: Math.max(0, originalAmount - best.discountAmount),
      appliedDiscountType: PaymentDiscountType.time_based,
      promotionId: best.promotionId,
      promotionName: best.name,
      appliedPromoCode: null,
      referralId: null,
    }
  }

  private async resolveReferralCandidate(
    db: DbClient,
    input: DiscountPreviewInput,
    originalAmount: number
  ): Promise<{ referralId: bigint | null; discountAmount: number } | null> {
    if (input.context === 'renew' || originalAmount <= 0) return null

    if (input.hasPendingReferralOverride) {
      return {
        referralId: null,
        discountAmount: Math.round(originalAmount * 0.5),
      }
    }

    if (!input.memberId) return null

    const pendingReferral = await db.referral.findFirst({
      where: {
        referredMemberId: input.memberId,
        status: ReferralStatus.pending,
      },
      select: { referralId: true },
    })
    if (!pendingReferral) return null

    const priorSuccessPayments = await db.payment.count({
      where: {
        memberId: input.memberId,
        status: PaymentStatus.success,
      },
    })
    if (priorSuccessPayments > 0) return null

    return {
      referralId: pendingReferral.referralId,
      discountAmount: Math.round(originalAmount * 0.5),
    }
  }

  private async resolveBestTimePromotion(
    db: DbClient,
    packageId: bigint,
    originalAmount: number,
    now: Date
  ): Promise<{ promotionId: bigint; name: string; discountAmount: number } | null> {
    if (originalAmount <= 0) return null

    const activePromos = await db.promotion.findMany({
      where: {
        type: PromotionType.time_based,
        status: PromotionStatus.active,
        deletedAt: null,
        startsAt: { lte: now },
        endsAt: { gte: now },
      },
      include: {
        packages: { select: { packageId: true } },
      },
      orderBy: { promotionId: 'asc' },
    })

    let best: { promotionId: bigint; name: string; discountAmount: number } | null = null

    for (const promo of activePromos) {
      if (!promo.applyToAllPackages) {
        const matchesPackage = promo.packages.some((link) => link.packageId === packageId)
        if (!matchesPackage) continue
      }

      const discountAmount = this.computePromotionDiscount(
        originalAmount,
        promo.discountType,
        Number(promo.discountValue)
      )
      if (discountAmount <= 0) continue

      if (!best || discountAmount > best.discountAmount) {
        best = {
          promotionId: promo.promotionId,
          name: promo.name,
          discountAmount,
        }
      }
    }

    return best
  }

  private computePromotionDiscount(
    originalAmount: number,
    discountType: PromotionDiscountType,
    discountValue: number
  ): number {
    if (originalAmount <= 0 || !Number.isFinite(discountValue) || discountValue <= 0) return 0

    const raw =
      discountType === PromotionDiscountType.percent
        ? Math.round((originalAmount * discountValue) / 100)
        : Math.round(discountValue)

    return Math.min(originalAmount, Math.max(0, raw))
  }

  private async lockPromoCodeUsage(
    tx: Prisma.TransactionClient,
    promotionId: bigint,
    now: Date
  ): Promise<void> {
    const promo = await tx.promotion.findFirst({
      where: { promotionId, deletedAt: null },
      select: { promotionId: true, maxUses: true },
    })
    if (!promo) {
      throw new ConflictException({
        success: false,
        code: 'PROMO_CODE_EXHAUSTED',
        message: 'Mã khuyến mãi không còn khả dụng',
      })
    }

    const updated = await tx.promotion.updateMany({
      where: {
        promotionId,
        status: PromotionStatus.active,
        deletedAt: null,
        OR: [{ startsAt: null }, { startsAt: { lte: now } }],
        AND: [{ OR: [{ endsAt: null }, { endsAt: { gte: now } }] }],
        ...(promo.maxUses !== null ? { usedCount: { lt: promo.maxUses } } : {}),
      },
      data: { usedCount: { increment: 1 } },
    })

    if (updated.count !== 1) {
      throw new ConflictException({
        success: false,
        code: 'PROMO_CODE_EXHAUSTED',
        message: 'Mã khuyến mãi đã hết lượt sử dụng hoặc ngừng hiệu lực',
      })
    }
  }
}
