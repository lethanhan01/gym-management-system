import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithQueryClient } from '@/test/query-test-utils'
import promotionService from '@/services/promotion.service'
import packageService from '@/services/package.service'
import { memberService } from '@/services/member.service'
import type { Promotion } from '@/types/promotion'
import PromotionsPage from './PromotionsPage'

const mockPromotions: Promotion[] = [
  {
    promotionId: '1',
    name: 'Flash Sale Hè',
    description: 'Giảm 20%',
    type: 'time_based',
    source: 'manual',
    code: null,
    discountType: 'percent',
    discountValue: '20.00',
    startsAt: '2026-06-01T00:00:00Z',
    endsAt: '2026-06-30T23:59:59Z',
    maxUses: null,
    usedCount: 3,
    assignedMemberId: null,
    assignedMember: null,
    applyToAllPackages: true,
    packages: [],
    status: 'active',
    createdAt: '2026-06-01T00:00:00Z',
    updatedAt: '2026-06-01T00:00:00Z',
  },
  {
    promotionId: '2',
    name: 'Thưởng giới thiệu - B',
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
    assignedMember: { memberId: '10', memberCode: 'MEM-2026-000010', fullName: 'Nguyen Van A' },
    applyToAllPackages: true,
    packages: [],
    status: 'active',
    createdAt: '2026-06-02T00:00:00Z',
    updatedAt: '2026-06-02T00:00:00Z',
  },
]

describe('PromotionsPage', () => {
  beforeEach(() => {
    vi.spyOn(promotionService, 'list').mockResolvedValue({
      data: mockPromotions,
      meta: { page: 1, pageSize: 15, totalItems: 2, totalPages: 1 },
    })
    vi.spyOn(packageService, 'list').mockResolvedValue({
      data: [],
      meta: { page: 1, pageSize: 20, total: 0 },
    })
    vi.spyOn(memberService, 'list').mockResolvedValue({
      data: [],
      total: 0,
      page: 1,
      totalPages: 1,
    })
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('renders both time-based campaigns and 6-char referral reward codes', async () => {
    renderWithQueryClient(<PromotionsPage />)

    expect(await screen.findByText('Flash Sale Hè')).toBeInTheDocument()
    expect(screen.getByText('K9M2P4')).toBeInTheDocument()
    expect(screen.getByText('-20%')).toBeInTheDocument()
    expect(screen.getByText('-100%')).toBeInTheDocument()
  })

  it('opens create modal and validates required fields before calling API', async () => {
    const createSpy = vi.spyOn(promotionService, 'create').mockResolvedValue(mockPromotions[0])
    const user = userEvent.setup()

    renderWithQueryClient(<PromotionsPage />)
    await screen.findByText('Flash Sale Hè')

    await user.click(screen.getByRole('button', { name: /tạo khuyến mãi/i }))
    expect(screen.getByRole('dialog')).toBeInTheDocument()

    const submitButtons = screen.getAllByRole('button', { name: /tạo khuyến mãi/i })
    await user.click(submitButtons[submitButtons.length - 1])

    expect(await screen.findByText(/tối thiểu 2 ký tự/i)).toBeInTheDocument()
    expect(createSpy).not.toHaveBeenCalled()
  })

  it('toggles promotion status via mutation', async () => {
    const statusSpy = vi
      .spyOn(promotionService, 'updateStatus')
      .mockResolvedValue({ ...mockPromotions[0], status: 'inactive' })
    const user = userEvent.setup()

    renderWithQueryClient(<PromotionsPage />)
    await screen.findByText('Flash Sale Hè')

    const toggleButtons = screen.getAllByRole('button', { name: /ngừng hoạt động/i })
    await user.click(toggleButtons[0])

    await waitFor(() => {
      expect(statusSpy).toHaveBeenCalledWith('1', 'inactive')
    })
  })
})
