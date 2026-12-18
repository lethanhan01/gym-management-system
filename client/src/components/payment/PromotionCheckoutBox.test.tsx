import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithQueryClient } from '@/test/query-test-utils'
import promotionService from '@/services/promotion.service'
import { PromotionCheckoutBox } from './PromotionCheckoutBox'

describe('PromotionCheckoutBox', () => {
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
      referralId: '12',
    })
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('automatically previews and displays referral 50% discount breakdown', async () => {
    const onChange = vi.fn()
    renderWithQueryClient(
      <PromotionCheckoutBox
        packageId="1"
        basePrice={1000000}
        context="buy"
        memberId="10"
        onPreviewChange={onChange}
      />
    )

    expect(await screen.findByText(/giới thiệu hội viên mới/i)).toBeInTheDocument()
    await waitFor(() => {
      expect(onChange).toHaveBeenCalledWith(
        expect.objectContaining({
          appliedPromoCode: null,
          isFree: false,
          preview: expect.objectContaining({ finalAmount: 500000 }),
        })
      )
    })
  })

  it('applies valid 6-char promo code for 100% discount (0đ) and allows removing it', async () => {
    const previewSpy = vi.spyOn(promotionService, 'preview')
    previewSpy.mockResolvedValueOnce({
      packageId: '1',
      packageName: 'Gói 1 tháng',
      originalAmount: 1000000,
      discountAmount: 0,
      finalAmount: 1000000,
      appliedDiscountType: 'none',
      promotionId: null,
      promotionName: null,
      appliedPromoCode: null,
      referralId: null,
    })
    previewSpy.mockResolvedValueOnce({
      packageId: '1',
      packageName: 'Gói 1 tháng',
      originalAmount: 1000000,
      discountAmount: 1000000,
      finalAmount: 0,
      appliedDiscountType: 'promo_code',
      promotionId: '42',
      promotionName: 'Thưởng giới thiệu',
      appliedPromoCode: 'K9M2P4',
      referralId: null,
    })

    const onChange = vi.fn()
    const user = userEvent.setup()

    renderWithQueryClient(
      <PromotionCheckoutBox
        packageId="1"
        basePrice={1000000}
        context="renew"
        memberId="10"
        onPreviewChange={onChange}
      />
    )

    const input = screen.getByLabelText(/mã khuyến mãi/i)
    await user.type(input, 'k9m2p4')
    await user.click(screen.getByRole('button', { name: /áp dụng/i }))

    expect(await screen.findByText(/miễn phí \(0đ/i)).toBeInTheDocument()
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ appliedPromoCode: 'K9M2P4', isFree: true })
    )

    await user.click(screen.getByRole('button', { name: /gỡ mã/i }))
    expect(screen.queryByText(/miễn phí \(0đ/i)).not.toBeInTheDocument()
  })
})
