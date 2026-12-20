import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest'
import { screen } from '@testing-library/react'
import { renderWithQueryClient } from '@/test/query-test-utils'
import promotionService from '@/services/promotion.service'
import { MemberPromotionsCard } from './MemberPromotionsCard'

describe('MemberPromotionsCard', () => {
  beforeEach(() => {
    vi.spyOn(promotionService, 'getMyPromotions').mockResolvedValue({
      memberCode: 'MEM-2026-000010',
      successfulReferralsCount: 2,
      hasPendingReferralDiscount: true,
      myCodes: [
        {
          promotionId: '301',
          name: 'Thưởng giới thiệu - Nguyen Van B',
          description: null,
          type: 'promo_code',
          source: 'referral_reward',
          code: 'K9M2P4',
          discountType: 'percent',
          discountValue: '100.00',
          startsAt: null,
          endsAt: null,
          maxUses: 1,
          usedCount: 0,
          assignedMemberId: '10',
          assignedMember: null,
          applyToAllPackages: true,
          packages: [],
          status: 'active',
          createdAt: '2026-06-01T00:00:00Z',
          updatedAt: '2026-06-01T00:00:00Z',
        },
        {
          promotionId: '302',
          name: 'Thưởng giới thiệu - Tran Van C',
          description: null,
          type: 'promo_code',
          source: 'referral_reward',
          code: 'A7B8C9',
          discountType: 'percent',
          discountValue: '100.00',
          startsAt: null,
          endsAt: null,
          maxUses: 1,
          usedCount: 1,
          assignedMemberId: '10',
          assignedMember: null,
          applyToAllPackages: true,
          packages: [],
          status: 'active',
          createdAt: '2026-05-01T00:00:00Z',
          updatedAt: '2026-05-01T00:00:00Z',
        },
      ],
      activeTimePromotions: [
        {
          promotionId: '5',
          name: 'Hè rực rỡ',
          description: null,
          type: 'time_based',
          source: 'manual',
          code: null,
          discountType: 'percent',
          discountValue: '20.00',
          startsAt: '2026-06-01T00:00:00Z',
          endsAt: '2026-06-30T00:00:00Z',
          maxUses: null,
          usedCount: 5,
          assignedMemberId: null,
          assignedMember: null,
          applyToAllPackages: true,
          packages: [],
          status: 'active',
          createdAt: '2026-06-01T00:00:00Z',
          updatedAt: '2026-06-01T00:00:00Z',
        },
      ],
    })
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('displays referral memberCode, pending 50% badge, personal 6-char vouchers, and active time campaigns', async () => {
    renderWithQueryClient(<MemberPromotionsCard id="promotions" />)

    expect(await screen.findByText('MEM-2026-000010')).toBeInTheDocument()
    expect(screen.getByText(/giảm 50% cho lần mua gói tập đầu tiên/i)).toBeInTheDocument()
    expect(screen.getByText('K9M2P4')).toBeInTheDocument()
    expect(screen.getByText('A7B8C9')).toBeInTheDocument()
    expect(screen.getByText('Chưa dùng')).toBeInTheDocument()
    expect(screen.getByText('Đã dùng')).toBeInTheDocument()
    expect(screen.getByText('Hè rực rỡ')).toBeInTheDocument()
  })
})
