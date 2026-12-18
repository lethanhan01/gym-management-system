import { BadRequestException, ConflictException } from '@nestjs/common'
import {
  PaymentDiscountType,
  Prisma,
  PromotionDiscountType,
  PromotionSource,
  PromotionStatus,
  PromotionType,
  ReferralStatus,
} from '@prisma/client'
import { PrismaService } from '../prisma/prisma.service'
import { PromotionsPricingService } from './promotions-pricing.service'
import {
  generatePromoCode6,
  isValidPromoCodeFormat,
  normalizePromoCode,
} from './promotion-code.util'

function makePromotion(overrides: Record<string, unknown> = {}) {
  return {
    promotionId: BigInt(10),
    name: 'Flash Sale',
    description: null,
    type: PromotionType.time_based,
    source: PromotionSource.manual,
    code: null,
    discountType: PromotionDiscountType.percent,
    discountValue: new Prisma.Decimal(20),
    startsAt: new Date('2026-01-01T00:00:00Z'),
    endsAt: new Date('2027-01-01T00:00:00Z'),
    maxUses: null,
    usedCount: 0,
    assignedMemberId: null,
    applyToAllPackages: true,
    status: PromotionStatus.active,
    createdByUserId: BigInt(1),
    createdAt: new Date('2026-01-01T00:00:00Z'),
    updatedAt: new Date('2026-01-01T00:00:00Z'),
    deletedAt: null,
    packages: [],
    ...overrides,
  }
}

function makeMockPrisma() {
  return {
    promotion: {
      findFirst: jest.fn(),
      findMany: jest.fn().mockResolvedValue([]),
      updateMany: jest.fn().mockResolvedValue({ count: 1 }),
    },
    referral: {
      findFirst: jest.fn().mockResolvedValue(null),
    },
    payment: {
      count: jest.fn().mockResolvedValue(0),
    },
  }
}

describe('promotion-code.util', () => {
  it('normalizes and validates 6-character alphanumeric promo codes', () => {
    expect(normalizePromoCode('  a7k9m2 ')).toBe('A7K9M2')
    expect(isValidPromoCodeFormat('A7K9M2')).toBe(true)
    expect(isValidPromoCodeFormat('A7K9M')).toBe(false)
    expect(isValidPromoCodeFormat('A7K9M23')).toBe(false)
    expect(isValidPromoCodeFormat('A7K-M2')).toBe(false)
  })

  it('generates 6-character uppercase codes excluding ambiguous characters', () => {
    for (let i = 0; i < 25; i++) {
      const code = generatePromoCode6()
      expect(code).toMatch(/^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{6}$/)
    }
  })
})

describe('PromotionsPricingService', () => {
  let service: PromotionsPricingService
  let prisma: ReturnType<typeof makeMockPrisma>
  const now = new Date('2026-06-15T10:00:00Z')

  beforeEach(() => {
    prisma = makeMockPrisma()
    service = new PromotionsPricingService(prisma as unknown as PrismaService)
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  it('picks the highest VND discount among overlapping time-based promotions respecting package scope', async () => {
    prisma.promotion.findMany.mockResolvedValue([
      makePromotion({
        promotionId: BigInt(1),
        name: '15% All',
        discountType: PromotionDiscountType.percent,
        discountValue: new Prisma.Decimal(15), // 150,000
        applyToAllPackages: true,
      }),
      makePromotion({
        promotionId: BigInt(2),
        name: '250k VIP Only',
        discountType: PromotionDiscountType.fixed,
        discountValue: new Prisma.Decimal(250000),
        applyToAllPackages: false,
        packages: [{ packageId: BigInt(5) }],
      }),
      makePromotion({
        promotionId: BigInt(3),
        name: '500k Other Pkg',
        discountType: PromotionDiscountType.fixed,
        discountValue: new Prisma.Decimal(500000),
        applyToAllPackages: false,
        packages: [{ packageId: BigInt(99) }],
      }),
    ])

    const result = await service.previewDiscount({
      packageId: BigInt(5),
      packagePrice: 1000000,
      context: 'buy',
      memberId: BigInt(100),
      now,
    })

    expect(result).toEqual({
      originalAmount: 1000000,
      discountAmount: 250000,
      finalAmount: 750000,
      appliedDiscountType: PaymentDiscountType.time_based,
      promotionId: BigInt(2),
      promotionName: '250k VIP Only',
      appliedPromoCode: null,
      referralId: null,
    })
  })

  it('applies referral 50% on first buy when it beats or ties active time-based promotions', async () => {
    prisma.referral.findFirst.mockResolvedValue({
      referralId: BigInt(77),
      status: ReferralStatus.pending,
    })
    prisma.payment.count.mockResolvedValue(0)
    prisma.promotion.findMany.mockResolvedValue([
      makePromotion({
        promotionId: BigInt(1),
        name: 'Summer 50%',
        discountType: PromotionDiscountType.percent,
        discountValue: new Prisma.Decimal(50),
      }),
    ])

    const result = await service.previewDiscount({
      packageId: BigInt(5),
      packagePrice: 1000000,
      context: 'buy',
      memberId: BigInt(100),
      now,
    })

    expect(result.appliedDiscountType).toBe(PaymentDiscountType.referral_50)
    expect(result.discountAmount).toBe(500000)
    expect(result.finalAmount).toBe(500000)
    expect(result.referralId).toBe(BigInt(77))
    expect(result.promotionId).toBeNull()
  })

  it('picks time-based promotion when it beats referral 50%', async () => {
    prisma.referral.findFirst.mockResolvedValue({
      referralId: BigInt(77),
      status: ReferralStatus.pending,
    })
    prisma.payment.count.mockResolvedValue(0)
    prisma.promotion.findMany.mockResolvedValue([
      makePromotion({
        promotionId: BigInt(8),
        name: 'Grand Opening 60%',
        discountType: PromotionDiscountType.percent,
        discountValue: new Prisma.Decimal(60),
      }),
    ])

    const result = await service.previewDiscount({
      packageId: BigInt(5),
      packagePrice: 1000000,
      context: 'buy',
      memberId: BigInt(100),
      now,
    })

    expect(result.appliedDiscountType).toBe(PaymentDiscountType.time_based)
    expect(result.discountAmount).toBe(600000)
    expect(result.finalAmount).toBe(400000)
    expect(result.promotionId).toBe(BigInt(8))
  })

  it('does not apply referral 50% on renew context', async () => {
    prisma.referral.findFirst.mockResolvedValue({
      referralId: BigInt(77),
      status: ReferralStatus.pending,
    })

    const result = await service.previewDiscount({
      packageId: BigInt(5),
      packagePrice: 1000000,
      context: 'renew',
      memberId: BigInt(100),
      now,
    })

    expect(result.appliedDiscountType).toBe(PaymentDiscountType.none)
    expect(result.finalAmount).toBe(1000000)
  })

  it('applies valid 6-char promo code for 100% discount (finalAmount = 0)', async () => {
    prisma.promotion.findFirst.mockResolvedValue(
      makePromotion({
        promotionId: BigInt(42),
        name: 'Thưởng giới thiệu',
        type: PromotionType.promo_code,
        source: PromotionSource.referral_reward,
        code: 'A7K9M2',
        discountType: PromotionDiscountType.percent,
        discountValue: new Prisma.Decimal(100),
        startsAt: null,
        endsAt: null,
        maxUses: 1,
        usedCount: 0,
        assignedMemberId: BigInt(100),
      })
    )

    const result = await service.previewDiscount({
      packageId: BigInt(5),
      packagePrice: 1200000,
      context: 'renew',
      memberId: BigInt(100),
      promoCode: ' a7k9m2 ',
      now,
    })

    expect(result).toEqual({
      originalAmount: 1200000,
      discountAmount: 1200000,
      finalAmount: 0,
      appliedDiscountType: PaymentDiscountType.promo_code,
      promotionId: BigInt(42),
      promotionName: 'Thưởng giới thiệu',
      appliedPromoCode: 'A7K9M2',
      referralId: null,
    })
  })

  it.each([
    ['format', 'ABC', null, 'PROMO_CODE_INVALID_FORMAT'],
    ['not found', 'A7K9M2', null, 'PROMO_CODE_NOT_FOUND'],
    [
      'inactive',
      'A7K9M2',
      makePromotion({
        type: PromotionType.promo_code,
        code: 'A7K9M2',
        status: PromotionStatus.inactive,
      }),
      'PROMO_CODE_INACTIVE',
    ],
    [
      'not started',
      'A7K9M2',
      makePromotion({
        type: PromotionType.promo_code,
        code: 'A7K9M2',
        startsAt: new Date('2026-07-01T00:00:00Z'),
      }),
      'PROMO_CODE_NOT_STARTED',
    ],
    [
      'expired',
      'A7K9M2',
      makePromotion({
        type: PromotionType.promo_code,
        code: 'A7K9M2',
        endsAt: new Date('2026-05-01T00:00:00Z'),
      }),
      'PROMO_CODE_EXPIRED',
    ],
    [
      'exhausted',
      'A7K9M2',
      makePromotion({
        type: PromotionType.promo_code,
        code: 'A7K9M2',
        maxUses: 1,
        usedCount: 1,
      }),
      'PROMO_CODE_EXHAUSTED',
    ],
    [
      'assigned to other member',
      'A7K9M2',
      makePromotion({
        type: PromotionType.promo_code,
        code: 'A7K9M2',
        maxUses: 1,
        usedCount: 0,
        assignedMemberId: BigInt(999),
      }),
      'PROMO_CODE_NOT_ASSIGNED',
    ],
  ])(
    'rejects invalid promo code when %s with code %s',
    async (_label, promoCode, dbRow, expectedCode) => {
      prisma.promotion.findFirst.mockResolvedValue(dbRow)

      await expect(
        service.previewDiscount({
          packageId: BigInt(5),
          packagePrice: 500000,
          context: 'buy',
          memberId: BigInt(100),
          promoCode,
          now,
        })
      ).rejects.toMatchObject({
        response: expect.objectContaining({ code: expectedCode }),
      })
    }
  )

  it('[Review Focus #1] throws ConflictException PROMO_CODE_EXHAUSTED when atomic lock updateMany affects 0 rows', async () => {
    const tx = makeMockPrisma()
    tx.promotion.findFirst.mockResolvedValue(
      makePromotion({
        promotionId: BigInt(42),
        type: PromotionType.promo_code,
        code: 'A7K9M2',
        discountType: PromotionDiscountType.percent,
        discountValue: new Prisma.Decimal(100),
        startsAt: null,
        endsAt: null,
        maxUses: 1,
        usedCount: 0,
        assignedMemberId: BigInt(100),
      })
    )
    tx.promotion.updateMany.mockResolvedValue({ count: 0 })

    await expect(
      service.resolveAndLockDiscount(tx as unknown as Prisma.TransactionClient, {
        packageId: BigInt(5),
        packagePrice: 800000,
        context: 'buy',
        memberId: BigInt(100),
        promoCode: 'A7K9M2',
        now,
      })
    ).rejects.toThrow(ConflictException)

    await expect(
      service.resolveAndLockDiscount(tx as unknown as Prisma.TransactionClient, {
        packageId: BigInt(5),
        packagePrice: 800000,
        context: 'buy',
        memberId: BigInt(100),
        promoCode: 'A7K9M2',
        now,
      })
    ).rejects.toMatchObject({
      response: expect.objectContaining({ code: 'PROMO_CODE_EXHAUSTED' }),
    })
  })

  it('rejects BadRequestException when packagePrice is negative', async () => {
    await expect(
      service.previewDiscount({
        packageId: BigInt(5),
        packagePrice: -100,
        context: 'buy',
        now,
      })
    ).rejects.toThrow(BadRequestException)
  })
})
