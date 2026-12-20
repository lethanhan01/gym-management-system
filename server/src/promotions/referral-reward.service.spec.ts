import { BadRequestException } from '@nestjs/common'
import { Prisma, PromotionSource, PromotionType, ReferralStatus, UserStatus } from '@prisma/client'
import { NotificationsService } from '../notifications/notifications.service'
import { PrismaService } from '../prisma/prisma.service'
import { ReferralRewardService } from './referral-reward.service'

function makeMockTx() {
  return {
    member: {
      findFirst: jest.fn(),
    },
    referral: {
      create: jest.fn(),
      findUnique: jest.fn(),
      updateMany: jest.fn(),
    },
    promotion: {
      create: jest.fn(),
    },
  }
}

describe('ReferralRewardService', () => {
  let service: ReferralRewardService
  let notifications: { safeNotifyUser: jest.Mock }

  beforeEach(() => {
    notifications = { safeNotifyUser: jest.fn().mockResolvedValue(true) }
    service = new ReferralRewardService(
      {} as PrismaService,
      notifications as unknown as NotificationsService
    )
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  it('[Review Focus #3] rejects unknown, deleted, locked, or self referral codes with REFERRAL_CODE_INVALID', async () => {
    const tx = makeMockTx()
    tx.member.findFirst.mockResolvedValue(null)

    await expect(
      service.validateReferrerByCode(tx as unknown as Prisma.TransactionClient, 'MEM-2026-999999')
    ).rejects.toThrow(BadRequestException)

    tx.member.findFirst.mockResolvedValue({
      memberId: BigInt(5),
      userId: BigInt(50),
      memberCode: 'MEM-2026-000005',
      deletedAt: null,
      user: { status: UserStatus.locked, deletedAt: null },
    })

    await expect(
      service.validateReferrerByCode(tx as unknown as Prisma.TransactionClient, 'MEM-2026-000005')
    ).rejects.toMatchObject({
      response: expect.objectContaining({ code: 'REFERRAL_CODE_INVALID' }),
    })

    tx.member.findFirst.mockResolvedValue({
      memberId: BigInt(5),
      userId: BigInt(50),
      memberCode: 'MEM-2026-000005',
      deletedAt: null,
      user: { status: UserStatus.active, deletedAt: null },
    })

    await expect(
      service.validateReferrerByCode(
        tx as unknown as Prisma.TransactionClient,
        'mem-2026-000005',
        BigInt(5)
      )
    ).rejects.toMatchObject({
      response: expect.objectContaining({ code: 'REFERRAL_CODE_INVALID' }),
    })
  })

  it('returns active referrer metadata when memberCode is valid', async () => {
    const tx = makeMockTx()
    tx.member.findFirst.mockResolvedValue({
      memberId: BigInt(5),
      userId: BigInt(50),
      memberCode: 'MEM-2026-000005',
      deletedAt: null,
      user: { status: UserStatus.active, deletedAt: null },
    })

    const referrer = await service.validateReferrerByCode(
      tx as unknown as Prisma.TransactionClient,
      ' mem-2026-000005 '
    )

    expect(referrer).toEqual({
      memberId: BigInt(5),
      userId: BigInt(50),
      memberCode: 'MEM-2026-000005',
    })
  })

  it('[Review Focus #4] marks pending referral rewarded idempotently, retries code collision, and creates 100% single-use reward code', async () => {
    const tx = makeMockTx()
    tx.referral.findUnique.mockResolvedValue({
      referralId: BigInt(12),
      referrerMemberId: BigInt(5),
      referredMemberId: BigInt(99),
      status: ReferralStatus.pending,
      referrerMember: {
        memberId: BigInt(5),
        userId: BigInt(50),
        deletedAt: null,
      },
    })

    const p2002 = new Prisma.PrismaClientKnownRequestError('Unique constraint failed', {
      code: 'P2002',
      clientVersion: '6.0.0',
    })
    tx.promotion.create.mockRejectedValueOnce(p2002).mockResolvedValueOnce({
      promotionId: BigInt(301),
      code: 'K9M2P4',
    })
    tx.referral.updateMany.mockResolvedValue({ count: 1 })

    const reward = await service.completeReferralAndIssueReward(
      tx as unknown as Prisma.TransactionClient,
      {
        referredMemberId: BigInt(99),
        referredFullName: 'Nguyen Van B',
        paymentId: BigInt(888),
      }
    )

    expect(tx.promotion.create).toHaveBeenCalledTimes(2)
    expect(tx.promotion.create).toHaveBeenLastCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          type: PromotionType.promo_code,
          source: PromotionSource.referral_reward,
          discountValue: new Prisma.Decimal(100),
          maxUses: 1,
          assignedMemberId: BigInt(5),
          endsAt: null,
        }),
      })
    )
    expect(tx.referral.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { referralId: BigInt(12), status: ReferralStatus.pending },
        data: expect.objectContaining({
          status: ReferralStatus.rewarded,
          rewardedPaymentId: BigInt(888),
          rewardPromotionId: BigInt(301),
        }),
      })
    )
    expect(reward).toEqual({
      referralId: BigInt(12),
      referrerUserId: BigInt(50),
      referrerMemberId: BigInt(5),
      referredMemberName: 'Nguyen Van B',
      promotionId: BigInt(301),
      promoCode: 'K9M2P4',
    })
  })

  it('returns null without creating promo when referral is already rewarded', async () => {
    const tx = makeMockTx()
    tx.referral.findUnique.mockResolvedValue({
      referralId: BigInt(12),
      referrerMemberId: BigInt(5),
      referredMemberId: BigInt(99),
      status: ReferralStatus.rewarded,
      referrerMember: { memberId: BigInt(5), userId: BigInt(50), deletedAt: null },
    })

    const reward = await service.completeReferralAndIssueReward(
      tx as unknown as Prisma.TransactionClient,
      {
        referredMemberId: BigInt(99),
        referredFullName: 'Nguyen Van B',
        paymentId: BigInt(888),
      }
    )

    expect(reward).toBeNull()
    expect(tx.promotion.create).not.toHaveBeenCalled()
  })

  it('sends referral reward notification with promoCode and dedupeKey', async () => {
    await service.notifyReferralReward({
      referralId: BigInt(12),
      referrerUserId: BigInt(50),
      referrerMemberId: BigInt(5),
      referredMemberName: 'Nguyen Van B',
      promotionId: BigInt(301),
      promoCode: 'K9M2P4',
    })

    expect(notifications.safeNotifyUser).toHaveBeenCalledWith(
      BigInt(50),
      expect.objectContaining({
        type: 'promotion.referral_reward',
        resourceType: 'promotion',
        resourceId: '301',
        dedupeKey: 'referral:12:reward',
        metadata: {
          promoCode: 'K9M2P4',
          referredMemberName: 'Nguyen Van B',
          discountPercent: 100,
        },
      })
    )
  })
})
