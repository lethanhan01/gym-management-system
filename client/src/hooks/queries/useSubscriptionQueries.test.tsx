import { describe, expect, it, vi, beforeEach } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import {
  useSubscriptionCheck,
  useActiveSubscription,
} from './useSubscriptionQueries'
import subscriptionService from '@/services/subscription.service'
import type { Subscription } from '@/types/subscription'
import { createQueryWrapper } from '@/test/query-test-utils'
import { useAuthStore } from '@/stores/authStore'

vi.mock('@/services/subscription.service', () => ({
  default: {
    getByMember: vi.fn(),
  },
}))

const activeSub: Subscription = {
  subscriptionId: 'sub-active',
  memberId: 'm-1',
  packageId: 'pkg-1',
  packageName: 'Standard',
  package: null,
  trainerId: null,
  trainerName: null,
  status: 'active',
  startDate: '2026-10-01',
  endDate: '2026-12-31',
  daysLeft: 60,
  cancelledAt: null,
  createdAt: '2026-10-01T00:00:00Z',
}

const expiredSub: Subscription = {
  subscriptionId: 'sub-expired',
  memberId: 'm-1',
  packageId: 'pkg-1',
  packageName: 'Standard',
  package: null,
  trainerId: null,
  trainerName: null,
  status: 'expired',
  startDate: '2026-01-01',
  endDate: '2026-06-01',
  daysLeft: 0,
  cancelledAt: null,
  createdAt: '2026-01-01T00:00:00Z',
}

describe('useSubscriptionQueries', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    useAuthStore.getState().clearAuth()
  })

  it('TC-SUBQ-01: returns hasActiveSub = true when member has active subscription', async () => {
    vi.mocked(subscriptionService.getByMember).mockResolvedValue([activeSub])

    const { result } = renderHook(() => useSubscriptionCheck('m-1'), {
      wrapper: createQueryWrapper(),
    })

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true)
    })

    expect(result.current.data?.hasActiveSub).toBe(true)
    expect(result.current.data?.subscriptions).toEqual([activeSub])
  })

  it('TC-SUBQ-02: returns hasActiveSub = false when member has only expired subscription', async () => {
    vi.mocked(subscriptionService.getByMember).mockResolvedValue([expiredSub])

    const { result } = renderHook(() => useSubscriptionCheck('m-1'), {
      wrapper: createQueryWrapper(),
    })

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true)
    })

    expect(result.current.data?.hasActiveSub).toBe(false)
  })

  it('TC-SUBQ-03: useActiveSubscription reads memberId from authStore', async () => {
    useAuthStore.setState({
      user: {
        userId: 'u-1',
        email: 'member@test.vn',
        fullName: 'Member One',
        roles: ['member'],
        memberId: 'm-1',
      },
      token: 'jwt-1',
      isAuthenticated: true,
      hasHydrated: true,
    })

    vi.mocked(subscriptionService.getByMember).mockResolvedValue([activeSub])

    const { result } = renderHook(() => useActiveSubscription(), {
      wrapper: createQueryWrapper(),
    })

    await waitFor(() => {
      expect(result.current.hasActiveSub).toBe(true)
    })

    expect(result.current.checkedMemberId).toBe('m-1')
  })

  it('TC-SUBQ-04: flags missing_member_profile when role is member but memberId is missing', () => {
    useAuthStore.setState({
      user: {
        userId: 'u-1',
        email: 'member@test.vn',
        fullName: 'Member Without Profile',
        roles: ['member'],
        memberId: null,
      },
      token: 'jwt-1',
      isAuthenticated: true,
      hasHydrated: true,
    })

    const { result } = renderHook(() => useActiveSubscription(), {
      wrapper: createQueryWrapper(),
    })

    expect(result.current.isError).toBe(true)
    expect(result.current.errorCode).toBe('missing_member_profile')
  })
})
