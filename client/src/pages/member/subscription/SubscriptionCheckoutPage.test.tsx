import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { QueryClientProvider } from '@tanstack/react-query'
import { createTestQueryClient } from '@/test/query-test-utils'
import SubscriptionCheckoutPage from './SubscriptionCheckoutPage'
import paymentAccountService from '@/services/paymentAccount.service'
import type { PaymentAccount } from '@/types/payment-account'
import paymentService from '@/services/payment.service'
import subscriptionService from '@/services/subscription.service'
import { useAuthStore } from '@/stores/authStore'
import i18n from '@/lib/i18n'

const mockNavigate = vi.fn()
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  }
})

vi.mock('@/services/paymentAccount.service', () => ({
  default: {
    list: vi.fn(),
    create: vi.fn(),
    remove: vi.fn(),
    setDefault: vi.fn(),
  },
}))

vi.mock('@/services/payment.service', () => ({
  default: {
    create: vi.fn(),
  },
}))

vi.mock('@/services/subscription.service', () => ({
  default: {
    create: vi.fn(),
    renew: vi.fn(),
    getByMember: vi.fn(),
  },
}))

vi.mock('@/services/promotion.service', () => ({
  default: {
    preview: vi.fn().mockResolvedValue({
      packageId: '1',
      packageName: 'Gói Cơ Bản',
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

const mockAccounts: PaymentAccount[] = [
  {
    accountId: 1,
    memberId: '101',
    type: 'bank_card',
    provider: 'Vietcombank',
    accountRef: '9876543210',
    label: 'VCB Luong',
    isDefault: true,
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    accountId: 2,
    memberId: '101',
    type: 'ewallet',
    provider: 'MoMo',
    accountRef: '0901234567',
    label: 'MoMo Chinh',
    isDefault: false,
    createdAt: '2026-01-02T00:00:00.000Z',
  },
]

describe('SubscriptionCheckoutPage', () => {
  beforeEach(async () => {
    vi.clearAllMocks()
    useAuthStore.setState({
      user: {
        userId: 'u1',
        memberId: '101',
        email: 'member@test.com',
        roles: ['member'],
        fullName: 'Nguyen Van A',
      },
      token: 'test-token',
      isAuthenticated: true,
    })
    vi.mocked(paymentAccountService.list).mockResolvedValue(mockAccounts)
    await i18n.changeLanguage('vi')
  })

  function renderWithState(mode: 'buy' | 'renew', state: Record<string, unknown> | null) {
    const queryClient = createTestQueryClient()
    return render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={[{ pathname: '/checkout', state }]}>
          <Routes>
            <Route path="/checkout" element={<SubscriptionCheckoutPage mode={mode} />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>
    )
  }

  it('renders checkout details, price and interactive payment method options', async () => {
    renderWithState('buy', {
      packageId: 'pkg-1',
      packageName: 'Gói Cơ Bản 1 Tháng',
      price: 500000,
      durationDays: 30,
    })

    await waitFor(() => {
      expect(screen.getByText('Gói Cơ Bản 1 Tháng')).toBeInTheDocument()
      expect(screen.getAllByText('500.000 ₫').length).toBeGreaterThan(0)
    })

    // Check payment method buttons have role radio and no sweep leak
    const radioMethods = screen.getAllByRole('radio')
    expect(radioMethods.length).toBe(3)
    radioMethods.forEach((btn) => {
      expect(btn).toHaveAttribute('data-no-sweep')
    })
  })

  it('allows switching payment method and shows relevant form fields', async () => {
    const user = userEvent.setup()
    renderWithState('buy', {
      packageId: 'pkg-1',
      packageName: 'Gói Cơ Bản 1 Tháng',
      price: 500000,
      durationDays: 30,
    })

    await waitFor(() => {
      expect(screen.getByText('Gói Cơ Bản 1 Tháng')).toBeInTheDocument()
    })

    // Click ewallet method
    const ewalletBtn = screen.getByRole('radio', { name: /ví điện tử/i })
    await user.click(ewalletBtn)

    expect(ewalletBtn).toHaveAttribute('aria-checked', 'true')
    expect(screen.getByPlaceholderText(/MoMo, ZaloPay/i)).toBeInTheDocument()
    expect(screen.getByPlaceholderText(/0912 345 678/i)).toBeInTheDocument()
  })

  it('fills payment fields when clicking a saved payment account', async () => {
    const user = userEvent.setup()
    renderWithState('buy', {
      packageId: 'pkg-1',
      packageName: 'Gói Cơ Bản 1 Tháng',
      price: 500000,
      durationDays: 30,
    })

    await waitFor(() => {
      expect(screen.getByText('VCB Luong')).toBeInTheDocument()
      expect(screen.getByText('MoMo Chinh')).toBeInTheDocument()
    })

    // Click on saved MoMo account
    const momoAccountBtn = screen.getByRole('button', { name: /MoMo Chinh/i })
    await user.click(momoAccountBtn)

    // Form fields should auto-fill with MoMo information
    const providerInput = screen.getByPlaceholderText(/MoMo, ZaloPay/i) as HTMLInputElement
    const phoneInput = screen.getByPlaceholderText(/0912 345 678/i) as HTMLInputElement
    expect(providerInput.value).toBe('MoMo')
    expect(phoneInput.value).toBe('0901234567')
  })

  it('submits checkout in "buy" mode and navigates to member dashboard on success', async () => {
    const user = userEvent.setup()
    vi.mocked(subscriptionService.create).mockResolvedValue({
      subscriptionId: '201',
      memberId: '101',
      packageId: 'pkg-1',
      packageName: 'Gói Cơ Bản 1 Tháng',
      package: null,
      trainerId: null,
      trainerName: null,
      startDate: '2026-10-12',
      endDate: '2026-11-11',
      status: 'pending',
      daysLeft: 30,
      cancelledAt: null,
      createdAt: '2026-10-12T00:00:00.000Z',
    })
    vi.mocked(paymentService.create).mockResolvedValue({
      success: true,
      data: {
        paymentId: 'pay-1',
        memberId: '101',
        subscriptionId: '201',
        amount: '500000',
        method: 'cash',
        status: 'success',
      },
    })

    renderWithState('buy', {
      packageId: 'pkg-1',
      packageName: 'Gói Cơ Bản 1 Tháng',
      price: 500000,
      durationDays: 30,
    })

    await waitFor(() => {
      expect(screen.getByText('Gói Cơ Bản 1 Tháng')).toBeInTheDocument()
    })

    // Click Cash method
    const cashBtn = screen.getByRole('radio', { name: /tiền mặt/i })
    await user.click(cashBtn)

    // Click Confirm button
    const submitBtn = screen.getByRole('button', { name: /xác nhận thanh toán/i })
    await user.click(submitBtn)

    await waitFor(() => {
      expect(subscriptionService.create).toHaveBeenCalledWith('101', 'pkg-1', undefined)
      expect(paymentService.create).toHaveBeenCalledWith(
        expect.objectContaining({
          memberId: 101,
          subscriptionId: 201,
          method: 'cash',
          amount: 500000,
        })
      )
      expect(mockNavigate).toHaveBeenCalledWith('/member', { replace: true })
    })
  })

  it('submits checkout in "renew" mode and navigates to current subscription', async () => {
    const user = userEvent.setup()
    vi.mocked(subscriptionService.renew).mockResolvedValue({
      subscriptionId: 'sub-777',
      memberId: '101',
      packageId: 'pkg-1',
      packageName: 'Gói Gia Hạn',
      package: null,
      trainerId: null,
      trainerName: null,
      startDate: '2026-10-12',
      endDate: '2026-11-11',
      status: 'active',
      daysLeft: 30,
      cancelledAt: null,
      createdAt: '2026-10-12T00:00:00.000Z',
    })

    renderWithState('renew', {
      packageId: 'pkg-1',
      packageName: 'Gói Gia Hạn',
      price: 500000,
      durationDays: 30,
      subscriptionId: 'sub-777',
    })

    await waitFor(() => {
      expect(screen.getByText('Gói Gia Hạn')).toBeInTheDocument()
    })

    const submitBtn = screen.getByRole('button', { name: /xác nhận gia hạn/i })
    await user.click(submitBtn)

    await waitFor(() => {
      expect(subscriptionService.renew).toHaveBeenCalledWith(
        'sub-777',
        expect.objectContaining({
          method: expect.any(String),
        })
      )
      expect(mockNavigate).toHaveBeenCalledWith('/member/subscription/current', {
        state: { justActivated: true },
        replace: true,
      })
    })
  })
})
