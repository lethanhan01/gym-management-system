import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import { renderWithQueryClient } from '@/test/query-test-utils'
import promotionService from '@/services/promotion.service'
import type { Package } from '@/types/package'
import { RegisterConfirmStep } from './RegisterConfirmStep'
import type { MemberFormData, PaymentFormData } from './useMemberRegister'

const mockMember: MemberFormData = {
  fullName: 'Tran Van D',
  email: 'd@rogym.vn',
  phone: '0912345678',
  dateOfBirth: '1999-05-01',
  address: 'Hanoi',
  referralCode: 'MEM-2026-000001',
  password: 'Password123',
  confirmPassword: 'Password123',
}

const mockPkg: Package = {
  packageId: '1',
  packageCode: 'PKG-0001',
  name: 'Gói 1 tháng',
  durationDays: 30,
  price: '1000000',
  benefits: null,
  includesPt: false,
  status: 'active',
  stats: { activeSubscriptions: 0, pendingSubscriptions: 0, totalSubscriptions: 0 },
  createdAt: '2026-01-01T00:00:00.000Z',
  deletedAt: null,
}

describe('RegisterConfirmStep', () => {
  beforeEach(() => {
    vi.spyOn(promotionService, 'preview').mockResolvedValue({
      packageId: '1',
      packageName: 'Gói 1 tháng',
      originalAmount: 1000000,
      discountAmount: 500000,
      finalAmount: 500000,
      appliedDiscountType: 'referral_50',
      promotionId: null,
      promotionName: 'Ưu đãi giới thiệu hội viên mới (-50%)',
      appliedPromoCode: null,
      referralId: null,
    })
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('previews counter_register referral 50% discount and updates displayed total', async () => {
    const paymentData: PaymentFormData = { paymentMethod: 'cash', transactionReference: '' }

    renderWithQueryClient(
      <RegisterConfirmStep
        member={mockMember}
        pkg={mockPkg}
        data={paymentData}
        onChange={vi.fn()}
        onBack={vi.fn()}
        onSubmit={vi.fn()}
        submitting={false}
      />
    )

    await waitFor(() => {
      expect(promotionService.preview).toHaveBeenCalledWith({
        packageId: 1,
        context: 'counter_register',
        referralCode: 'MEM-2026-000001',
      })
    })
    expect(await screen.findByText(/giới thiệu hội viên mới/i)).toBeInTheDocument()
  })

  it('hides payment method selector when finalAmount is 0đ (isFree = true)', () => {
    const paymentData: PaymentFormData = {
      paymentMethod: 'cash',
      transactionReference: '',
      promoCode: 'K9M2P4',
      isFree: true,
    }

    renderWithQueryClient(
      <RegisterConfirmStep
        member={mockMember}
        pkg={mockPkg}
        data={paymentData}
        onChange={vi.fn()}
        onBack={vi.fn()}
        onSubmit={vi.fn()}
        submitting={false}
      />
    )

    expect(screen.queryByText(/phương thức thanh toán/i)).not.toBeInTheDocument()
  })
})
