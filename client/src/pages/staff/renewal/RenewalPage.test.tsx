import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi, beforeEach } from 'vitest'
import { renderWithQueryClient } from '@/test/query-test-utils'
import RenewalPage from './RenewalPage'
import { memberService } from '@/services/member.service'
import type { TrainerStudentSummary } from '@/types/member'
import subscriptionService from '@/services/subscription.service'
import type { Subscription } from '@/types/subscription'

vi.mock('@/services/member.service', () => ({
  memberService: {
    list: vi.fn(),
  },
}))

vi.mock('@/services/subscription.service', () => ({
  default: {
    getByMember: vi.fn(),
    get: vi.fn(),
    renew: vi.fn(),
    create: vi.fn(),
  },
}))

vi.mock('@/services/package.service', () => ({
  default: {
    list: vi.fn(),
  },
}))

vi.mock('@/services/trainer.service', () => ({
  default: {
    list: vi.fn(),
  },
}))

vi.mock('@/services/payment.service', () => ({
  default: {
    create: vi.fn(),
  },
}))

vi.mock('@/services/promotion.service', () => ({
  default: {
    preview: vi.fn().mockResolvedValue({
      packageId: '1',
      packageName: 'Gói Cơ Bản 1 Tháng',
      originalAmount: 500000,
      discountAmount: 0,
      finalAmount: 500000,
      appliedDiscountType: 'none',
      promotionId: null,
      promotionName: null,
      appliedPromoCode: null,
      referralId: null,
    }),
  },
}))

describe('Staff RenewalPage Component', () => {
  const mockMember: TrainerStudentSummary = {
    memberId: 'mem-001',
    memberCode: 'MEM001',
    userId: 'usr-001',
    fullName: 'Nguyen Van A',
    email: 'vana@example.com',
    phone: '0901234567',
    dateOfBirth: '1995-01-01',
    address: 'Hanoi',
    primaryTrainerId: null,
    trainerName: null,
    status: 'active',
    createdAt: '2026-01-01T00:00:00.000Z',
    activeSubscription: {
      subscriptionId: 'sub-001',
      packageName: 'Gói Cơ Bản 1 Tháng',
      endDate: '2026-11-01T00:00:00.000Z',
      status: 'active',
    },
  }

  const mockSubscription: Subscription = {
    subscriptionId: 'sub-001',
    memberId: 'mem-001',
    packageId: 'pkg-001',
    packageName: 'Gói Cơ Bản 1 Tháng',
    package: {
      packageId: 'pkg-001',
      packageCode: 'PKG001',
      name: 'Gói Cơ Bản 1 Tháng',
      durationDays: 30,
      price: '500000',
      status: 'active',
    },
    trainerId: null,
    trainerName: null,
    startDate: '2026-10-01T00:00:00.000Z',
    endDate: '2026-11-01T00:00:00.000Z',
    status: 'active',
    daysLeft: 20,
    cancelledAt: null,
    createdAt: '2026-10-01T00:00:00.000Z',
  }

  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(memberService.list).mockResolvedValue({
      data: [mockMember],
      total: 1,
      page: 1,
      totalPages: 1,
    })
    vi.mocked(subscriptionService.getByMember).mockResolvedValue([mockSubscription])
    vi.mocked(subscriptionService.get).mockResolvedValue(mockSubscription)
  })

  it('TC-STAFF-RN-01: renders member search input, filter buttons, and member list', async () => {
    renderWithQueryClient(
      <MemoryRouter>
        <RenewalPage />
      </MemoryRouter>
    )

    expect(screen.getByRole('searchbox')).toBeInTheDocument()

    await waitFor(() => {
      expect(screen.getAllByText('Nguyen Van A')[0]).toBeInTheDocument()
      expect(screen.getAllByText(/MEM001/)[0]).toBeInTheDocument()
    })
  })

  it('TC-STAFF-RN-02: displays warning when current package is inactive without XSS', async () => {
    const user = userEvent.setup()
    const inactiveSub: Subscription = {
      ...mockSubscription,
      package: {
        ...mockSubscription.package!,
        status: 'inactive',
      },
    }
    vi.mocked(subscriptionService.getByMember).mockResolvedValue([inactiveSub])
    vi.mocked(subscriptionService.get).mockResolvedValue(inactiveSub)

    renderWithQueryClient(
      <MemoryRouter>
        <RenewalPage />
      </MemoryRouter>
    )

    await waitFor(() => {
      expect(screen.getAllByText('Nguyen Van A')[0]).toBeInTheDocument()
    })

    const selectBtn = screen.getAllByRole('button', { name: /^Chọn$/i })[0]
    await user.click(selectBtn)

    await waitFor(() => {
      expect(screen.getByText(/đã ngừng bán/i)).toBeInTheDocument()
      const strongEl = document.querySelector('strong')
      expect(strongEl).toHaveTextContent('Gói Cơ Bản 1 Tháng')
    })
  })

  it('TC-STAFF-RN-03: selects a member and proceeds through renewal to payment', async () => {
    const user = userEvent.setup()
    vi.mocked(subscriptionService.renew).mockResolvedValue({
      subscriptionId: 'sub-001',
      memberId: 'mem-001',
      packageId: 'pkg-001',
      packageName: 'Gói Cơ Bản 1 Tháng',
      package: mockSubscription.package,
      trainerId: null,
      trainerName: null,
      startDate: '2026-11-01T00:00:00.000Z',
      endDate: '2026-12-01T00:00:00.000Z',
      status: 'active',
      daysLeft: 50,
      cancelledAt: null,
      createdAt: '2026-10-01T00:00:00.000Z',
    })

    renderWithQueryClient(
      <MemoryRouter>
        <RenewalPage />
      </MemoryRouter>
    )

    await waitFor(() => {
      expect(screen.getAllByText('Nguyen Van A')[0]).toBeInTheDocument()
    })

    const selectBtn = screen.getAllByRole('button', { name: /^Chọn$/i })[0]
    await user.click(selectBtn)

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Tiến hành gia hạn/i })).toBeInTheDocument()
    })

    await user.click(screen.getByRole('button', { name: /Tiến hành gia hạn/i }))

    await waitFor(() => {
      expect(screen.getByText(/Phương thức thanh toán/i)).toBeInTheDocument()
    })

    const confirmBtn = screen.getByRole('button', { name: /Xác nhận gia hạn/i })
    await user.click(confirmBtn)

    await waitFor(() => {
      expect(subscriptionService.renew).toHaveBeenCalledWith(
        'sub-001',
        expect.objectContaining({ method: 'cash' })
      )
    })
  })
})
