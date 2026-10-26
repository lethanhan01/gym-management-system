import { describe, expect, it, vi, beforeEach } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { useSubscriptionExpiry } from './useSubscriptionExpiry'
import subscriptionService from '@/services/subscription.service'
import type { Subscription } from '@/types/subscription'
import { useAuthStore } from '@/stores/authStore'
import { useSubscriptionStore } from '@/stores/subscriptionStore'
import { createQueryWrapper } from '@/test/query-test-utils'

vi.mock('@/services/subscription.service', () => ({
  default: {
    getByMember: vi.fn(),
  },
}))

const sampleActiveSub: Subscription = {
  subscriptionId: 'sub-1',
  memberId: 'm1',
  packageId: 'pkg-1',
  packageName: 'Gói VIP 12 tháng',
  package: {
    packageId: 'pkg-1',
    packageCode: 'VIP-12',
    name: 'Gói VIP 12 tháng',
    durationDays: 365,
    price: '12000000',
    status: 'active',
  },
  trainerId: null,
  trainerName: null,
  startDate: '2026-01-01',
  endDate: '2026-12-31',
  status: 'active',
  daysLeft: 100,
  cancelledAt: null,
  createdAt: '2026-01-01',
}

const sampleExpiredSub: Subscription = {
  ...sampleActiveSub,
  endDate: '2026-01-02',
  status: 'expired',
  daysLeft: 0,
}

describe('useSubscriptionExpiry', () => {
  const onExpired = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
    useAuthStore.setState({
      user: {
        userId: 'u1',
        memberId: 'm1',
        roles: ['member'],
        fullName: 'Nguyễn Văn A',
        email: 'a@example.com',
      },
    })
    useSubscriptionStore.setState({
      hasActiveSub: true,
      checkedMemberId: 'm1',
      setResolvedStatus: vi.fn(),
    })
  })

  it('does nothing when subscription remains active', async () => {
    vi.mocked(subscriptionService.getByMember).mockResolvedValue([sampleActiveSub])

    renderHook(() => useSubscriptionExpiry(onExpired), {
      wrapper: createQueryWrapper(),
    })

    await waitFor(() => {
      expect(subscriptionService.getByMember).toHaveBeenCalledWith('m1')
    })

    expect(onExpired).not.toHaveBeenCalled()
  })

  it('triggers onExpired and sets resolved status to false when subscription expires', async () => {
    vi.mocked(subscriptionService.getByMember).mockResolvedValue([sampleExpiredSub])

    const setResolvedStatus = vi.fn()
    useSubscriptionStore.setState({ setResolvedStatus, hasActiveSub: true })

    renderHook(() => useSubscriptionExpiry(onExpired), {
      wrapper: createQueryWrapper(),
    })

    await waitFor(() => {
      expect(onExpired).toHaveBeenCalledTimes(1)
    })

    expect(setResolvedStatus).toHaveBeenCalledWith(false, 'm1')
  })

  it('does not trigger query if hasActiveSub is false', () => {
    useSubscriptionStore.setState({ hasActiveSub: false })

    renderHook(() => useSubscriptionExpiry(onExpired), {
      wrapper: createQueryWrapper(),
    })

    expect(subscriptionService.getByMember).not.toHaveBeenCalled()
    expect(onExpired).not.toHaveBeenCalled()
  })
})
