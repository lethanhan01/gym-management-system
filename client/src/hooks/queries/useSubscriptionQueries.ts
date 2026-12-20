import { useQuery } from '@tanstack/react-query'
import subscriptionService from '@/services/subscription.service'
import type { Subscription } from '@/types/subscription'
import {
  hasActiveSubscription,
  classifySubscriptionCheckError,
  type SubscriptionCheckErrorCode,
} from '@/utils/subscription'
import { queryKeys } from '@/lib/query-keys'
import { useAuthStore } from '@/stores/authStore'

export interface SubscriptionCheckResult {
  subscriptions: Subscription[]
  hasActiveSub: boolean
}

/**
 * Hook kiểm tra trạng thái hợp đồng hội viên theo memberId tùy chọn
 */
export function useSubscriptionCheck(memberId?: string | null) {
  const normalizedId = memberId ? String(memberId).trim() : null

  return useQuery({
    queryKey: queryKeys.subscription.member(normalizedId ?? undefined),
    queryFn: async ({ signal }) => {
      const subscriptions = await subscriptionService.getByMember(normalizedId!, { signal })
      return {
        subscriptions,
        hasActiveSub: hasActiveSubscription(subscriptions),
      }
    },
    enabled: Boolean(normalizedId),
    staleTime: 60_000,
    retryOnMount: false,
    refetchOnMount: false,
    retry: (failureCount, error) => {
      const code = classifySubscriptionCheckError(error)
      const isRetryable = code === 'timeout' || code === 'network' || code === 'service_unavailable'
      return isRetryable && failureCount < 2
    },
  })
}

export interface ActiveSubscriptionState {
  subscriptions: Subscription[]
  hasActiveSub: boolean | null
  isLoading: boolean
  isSuccess: boolean
  isError: boolean
  errorCode: SubscriptionCheckErrorCode | null
  checkedMemberId: string | null
  refetch: () => Promise<unknown>
}

/**
 * Hook tiện ích tự động lấy user.memberId từ authStore
 * Dùng cho các components UI chung: Topbar, Sidebar, BottomNav, DashboardLayout, SubscriptionRequired
 */
export function useActiveSubscription(): ActiveSubscriptionState {
  const user = useAuthStore((s) => s.user)
  const isMember = user?.roles.includes('member') ?? false
  const memberId = isMember && user?.memberId ? String(user.memberId).trim() : null

  const query = useSubscriptionCheck(memberId)

  let errorCode: SubscriptionCheckErrorCode | null = null
  if (isMember && !memberId) {
    errorCode = 'missing_member_profile'
  } else if (query.error) {
    errorCode = classifySubscriptionCheckError(query.error)
  }

  return {
    subscriptions: query.data?.subscriptions ?? [],
    hasActiveSub: isMember ? (memberId ? (query.data ? query.data.hasActiveSub : null) : false) : null,
    isLoading: isMember && Boolean(memberId) ? query.isLoading : false,
    isSuccess: isMember && Boolean(memberId) ? query.isSuccess : false,
    isError: isMember && (Boolean(query.isError) || !memberId),
    errorCode,
    checkedMemberId: memberId,
    refetch: query.refetch,
  }
}

export { classifySubscriptionCheckError }
export type { SubscriptionCheckErrorCode }
