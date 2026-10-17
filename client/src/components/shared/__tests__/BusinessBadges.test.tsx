import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemberStatusBadge, getMemberStatusTone } from '../MemberStatusBadge'
import { SessionStatusBadge, getSessionStatusTone } from '../SessionStatusBadge'
import { SubscriptionStatusBadge, getSubscriptionStatusTone } from '../SubscriptionStatusBadge'
import { PaymentStatusBadge, getPaymentStatusTone } from '../PaymentStatusBadge'

describe('Semantic Business Badges', () => {
  describe('MemberStatusBadge', () => {
    it('maps member statuses to correct semantic tones', () => {
      expect(getMemberStatusTone('active')).toBe('success')
      expect(getMemberStatusTone('pending')).toBe('warning')
      expect(getMemberStatusTone('pending_verification')).toBe('warning')
      expect(getMemberStatusTone('trial')).toBe('info')
      expect(getMemberStatusTone('expired')).toBe('danger')
      expect(getMemberStatusTone('inactive')).toBe('neutral')
      expect(getMemberStatusTone('suspended')).toBe('neutral')
      expect(getMemberStatusTone(null)).toBe('neutral')
    })

    it('renders member status badge with default or custom label', () => {
      render(<MemberStatusBadge status="active" label="Đang hoạt động" />)
      expect(screen.getByText('Đang hoạt động')).toBeInTheDocument()
    })
  })

  describe('SessionStatusBadge', () => {
    it('maps session statuses to correct semantic tones', () => {
      expect(getSessionStatusTone('confirmed')).toBe('success')
      expect(getSessionStatusTone('in_progress')).toBe('accent')
      expect(getSessionStatusTone('scheduled')).toBe('info')
      expect(getSessionStatusTone('cancelled')).toBe('danger')
      expect(getSessionStatusTone('no_show')).toBe('danger')
      expect(getSessionStatusTone('completed')).toBe('neutral')
      expect(getSessionStatusTone(null)).toBe('neutral')
    })

    it('renders session status badge with label', () => {
      render(<SessionStatusBadge status="confirmed" label="Đã xác nhận" />)
      expect(screen.getByText('Đã xác nhận')).toBeInTheDocument()
    })
  })

  describe('SubscriptionStatusBadge', () => {
    it('maps subscription statuses to correct semantic tones', () => {
      expect(getSubscriptionStatusTone('active')).toBe('success')
      expect(getSubscriptionStatusTone('expiring_soon')).toBe('warning')
      expect(getSubscriptionStatusTone('pending')).toBe('warning')
      expect(getSubscriptionStatusTone('expired')).toBe('danger')
      expect(getSubscriptionStatusTone('cancelled')).toBe('danger')
      expect(getSubscriptionStatusTone('paused')).toBe('neutral')
      expect(getSubscriptionStatusTone(null)).toBe('neutral')
    })

    it('renders subscription status badge with label', () => {
      render(<SubscriptionStatusBadge status="expiring_soon" label="Sắp hết hạn" />)
      expect(screen.getByText('Sắp hết hạn')).toBeInTheDocument()
    })
  })

  describe('PaymentStatusBadge', () => {
    it('maps payment statuses to correct semantic tones', () => {
      expect(getPaymentStatusTone('paid')).toBe('success')
      expect(getPaymentStatusTone('completed')).toBe('success')
      expect(getPaymentStatusTone('pending')).toBe('warning')
      expect(getPaymentStatusTone('processing')).toBe('warning')
      expect(getPaymentStatusTone('failed')).toBe('danger')
      expect(getPaymentStatusTone('rejected')).toBe('danger')
      expect(getPaymentStatusTone('refunded')).toBe('neutral')
      expect(getPaymentStatusTone(null)).toBe('neutral')
    })

    it('renders payment status badge with label', () => {
      render(<PaymentStatusBadge status="paid" label="Đã thanh toán" />)
      expect(screen.getByText('Đã thanh toán')).toBeInTheDocument()
    })
  })
})
