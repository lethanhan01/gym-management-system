import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common'
import {
  PaymentDiscountType,
  Prisma,
  PromotionDiscountType,
  PromotionSource,
  PromotionStatus,
  PromotionType,
} from '@prisma/client'
import { AuthenticatedUser } from '../auth/types/jwt-payload.interface'
import { AuditService } from '../common/audit/audit.service'
import { PrismaService } from '../prisma/prisma.service'
import { PromotionsPricingService } from './promotions-pricing.service'
import { PromotionsService } from './promotions.service'
import { ReferralRewardService } from './referral-reward.service'

function makePromotionRow(overrides: Record<string, unknown> = {}) {
  return {
    promotionId: BigInt(1),
    name: 'Tết 2026',
    description: 'Giảm 20% toàn bộ gói',
    type: PromotionType.time_based,
    source: PromotionSource.manual,
    code: null,
    discountType: PromotionDiscountType.percent,
    discountValue: new Prisma.Decimal(20),
    startsAt: new Date('2026-01-01T00:00:00Z'),
    endsAt: new Date('2026-02-01T00:00:00Z'),
    maxUses: null,
    usedCount: 0,
    assignedMemberId: null,
    assignedMember: null,
    applyToAllPackages: true,
    packages: [],
    status: PromotionStatus.active,
    createdByUserId: BigInt(1),
    createdAt: new Date('2026-01-01T00:00:00Z'),
    updatedAt: new Date('2026-01-01T00:00:00Z'),
    deletedAt: null,
    ...overrides,
  }
}

function makeMockPrisma() {
  const tx = {
    promotion: {
      update: jest.fn(),
    },
    promotionPackage: {
      deleteMany: jest.fn(),
      createMany: jest.fn(),
    },
  }
  return {
    promotion: {
      findMany: jest.fn().mockResolvedValue([]),
      findFirst: jest.fn(),
      count: jest.fn().mockResolvedValue(0),
      create: jest.fn(),
      update: jest.fn(),
    },
    package: {
      findFirst: jest.fn(),
      findMany: jest.fn().mockResolvedValue([]),
    },
    member: {
      findFirst: jest.fn(),
    },
    referral: {
      count: jest.fn().mockResolvedValue(0),
      findFirst: jest.fn().mockResolvedValue(null),
    },
    payment: {
      count: jest.fn().mockResolvedValue(0),
    },
    $transaction: jest.fn(async (cb: (t: typeof tx) => Promise<unknown>) => cb(tx)),
    _tx: tx,
  }
}

describe('PromotionsService', () => {
  let service: PromotionsService
  let prisma: ReturnType<typeof makeMockPrisma>
  let audit: { log: jest.Mock }
  let pricing: { previewDiscount: jest.Mock }
  let referralReward: { validateReferrerByCode: jest.Mock }

  const staffCaller: AuthenticatedUser = {
    userId: BigInt(10),
    email: 'staff@rogym.vn',
    roles: ['staff'],
    staffId: BigInt(2),
  }

  const memberCaller: AuthenticatedUser = {
    userId: BigInt(20),
    email: 'member@rogym.vn',
    roles: ['member'],
    memberId: BigInt(55),
  }

  beforeEach(() => {
    prisma = makeMockPrisma()
    audit = { log: jest.fn() }
    pricing = { previewDiscount: jest.fn() }
    referralReward = { validateReferrerByCode: jest.fn() }
    service = new PromotionsService(
      prisma as unknown as PrismaService,
      audit as unknown as AuditService,
      pricing as unknown as PromotionsPricingService,
      referralReward as unknown as ReferralRewardService
    )
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  it('creates a time-based promotion with selected packages', async () => {
    prisma.package.findMany.mockResolvedValue([{ packageId: BigInt(1) }, { packageId: BigInt(2) }])
    prisma.promotion.create.mockResolvedValue(
      makePromotionRow({
        applyToAllPackages: false,
        packages: [
          { package: { packageId: BigInt(1), packageCode: 'PKG-0001', name: '1 Tháng' } },
          { package: { packageId: BigInt(2), packageCode: 'PKG-0002', name: '3 Tháng' } },
        ],
      })
    )

    const res = await service.create(
      {
        name: 'Tết 2026',
        type: PromotionType.time_based,
        discountType: PromotionDiscountType.percent,
        discountValue: 20,
        startsAt: '2026-01-01T00:00:00Z',
        endsAt: '2026-02-01T00:00:00Z',
        applyToAllPackages: false,
        packageIds: [1, 2],
      },
      staffCaller.userId
    )

    expect(res.data.packages).toHaveLength(2)
    expect(audit.log).toHaveBeenCalledWith(expect.objectContaining({ action: 'promotion.create' }))
  })

  it('creates a manual 6-char promo code forced to 100% discount and default maxUses = 1', async () => {
    prisma.promotion.create.mockResolvedValue(
      makePromotionRow({
        promotionId: BigInt(9),
        type: PromotionType.promo_code,
        code: 'A7K9M2',
        discountType: PromotionDiscountType.percent,
        discountValue: new Prisma.Decimal(100),
        startsAt: null,
        endsAt: null,
        maxUses: 1,
      })
    )

    const res = await service.create(
      {
        name: 'Voucher VIP',
        type: PromotionType.promo_code,
        code: 'a7k9m2',
      },
      staffCaller.userId
    )

    expect(prisma.promotion.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          code: 'A7K9M2',
          discountType: PromotionDiscountType.percent,
          discountValue: new Prisma.Decimal(100),
          maxUses: 1,
        }),
      })
    )
    expect(res.data.code).toBe('A7K9M2')
  })

  it('rejects time-based creation when endsAt <= startsAt', async () => {
    await expect(
      service.create(
        {
          name: 'Invalid Range',
          type: PromotionType.time_based,
          discountType: PromotionDiscountType.percent,
          discountValue: 10,
          startsAt: '2026-05-10T00:00:00Z',
          endsAt: '2026-05-01T00:00:00Z',
        },
        staffCaller.userId
      )
    ).rejects.toThrow(BadRequestException)
  })

  it('[Review Focus #5] forbids mutating code, type, discountType, or discountValue when usedCount > 0', async () => {
    prisma.promotion.findFirst.mockResolvedValue(
      makePromotionRow({
        promotionId: BigInt(5),
        type: PromotionType.promo_code,
        code: 'A7K9M2',
        discountValue: new Prisma.Decimal(100),
        usedCount: 1,
        maxUses: 3,
      })
    )

    await expect(
      service.update(BigInt(5), { code: 'B8L2N3' }, staffCaller.userId)
    ).rejects.toThrow(ConflictException)

    await expect(
      service.update(BigInt(5), { code: 'B8L2N3' }, staffCaller.userId)
    ).rejects.toMatchObject({
      response: expect.objectContaining({ code: 'PROMOTION_IMMUTABLE_AFTER_USE' }),
    })

    // Still allows toggling status or extending endsAt
    prisma._tx.promotion.update.mockResolvedValue(
      makePromotionRow({
        promotionId: BigInt(5),
        type: PromotionType.promo_code,
        code: 'A7K9M2',
        usedCount: 1,
        status: PromotionStatus.inactive,
        endsAt: new Date('2026-12-31T00:00:00Z'),
      })
    )

    const updated = await service.update(
      BigInt(5),
      { status: PromotionStatus.inactive, endsAt: '2026-12-31T00:00:00Z' },
      staffCaller.userId
    )
    expect(updated.data.status).toBe(PromotionStatus.inactive)
  })

  it('prevents member from previewing discount for another member or counter_register context', async () => {
    prisma.package.findFirst.mockResolvedValue({
      packageId: BigInt(3),
      name: 'Gói 1 tháng',
      price: new Prisma.Decimal(500000),
    })

    await expect(
      service.preview({ packageId: 3, context: 'buy', memberId: 999 }, memberCaller)
    ).rejects.toThrow(ForbiddenException)

    await expect(
      service.preview({ packageId: 3, context: 'counter_register' }, memberCaller)
    ).rejects.toThrow(ForbiddenException)
  })

  it('validates referralCode and previews counter_register discount for staff', async () => {
    prisma.package.findFirst.mockResolvedValue({
      packageId: BigInt(3),
      name: 'Gói 1 tháng',
      price: new Prisma.Decimal(500000),
    })
    referralReward.validateReferrerByCode.mockResolvedValue({
      memberId: BigInt(1),
      userId: BigInt(2),
      memberCode: 'MEM-2026-000001',
    })
    pricing.previewDiscount.mockResolvedValue({
      originalAmount: 500000,
      discountAmount: 250000,
      finalAmount: 250000,
      appliedDiscountType: PaymentDiscountType.referral_50,
      promotionId: null,
      promotionName: 'Ưu đãi giới thiệu hội viên mới (-50%)',
      appliedPromoCode: null,
      referralId: null,
    })

    const res = await service.preview(
      { packageId: 3, context: 'counter_register', referralCode: 'MEM-2026-000001' },
      staffCaller
    )

    expect(referralReward.validateReferrerByCode).toHaveBeenCalled()
    expect(pricing.previewDiscount).toHaveBeenCalledWith(
      expect.objectContaining({ hasPendingReferralOverride: true })
    )
    expect(res.data.finalAmount).toBe(250000)
  })

  it('returns member referral summary, personal 6-char codes, and active time promotions in getMyPromotions', async () => {
    prisma.member.findFirst.mockResolvedValue({
      memberId: BigInt(55),
      memberCode: 'MEM-2026-000055',
    })
    prisma.promotion.findMany
      .mockResolvedValueOnce([
        makePromotionRow({
          promotionId: BigInt(21),
          type: PromotionType.promo_code,
          source: PromotionSource.referral_reward,
          code: 'K9M2P4',
          discountValue: new Prisma.Decimal(100),
          maxUses: 1,
          usedCount: 0,
        }),
      ])
      .mockResolvedValueOnce([makePromotionRow({ promotionId: BigInt(2) })])
    prisma.referral.count.mockResolvedValue(2)
    prisma.referral.findFirst.mockResolvedValue({ referralId: BigInt(8) })
    prisma.payment.count.mockResolvedValue(0)

    const res = await service.getMyPromotions(memberCaller)

    expect(res.data.memberCode).toBe('MEM-2026-000055')
    expect(res.data.successfulReferralsCount).toBe(2)
    expect(res.data.hasPendingReferralDiscount).toBe(true)
    expect(res.data.myCodes).toHaveLength(1)
    expect(res.data.myCodes[0].code).toBe('K9M2P4')
    expect(res.data.activeTimePromotions).toHaveLength(1)
  })

  it('throws NotFoundException when getting or deleting missing promotion', async () => {
    prisma.promotion.findFirst.mockResolvedValue(null)
    await expect(service.getById(BigInt(999))).rejects.toThrow(NotFoundException)
    await expect(service.remove(BigInt(999), staffCaller.userId)).rejects.toThrow(NotFoundException)
  })
})
