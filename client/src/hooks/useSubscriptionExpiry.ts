import { useEffect, useRef } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuthStore } from '@/stores/authStore'
import { useActiveSubscription } from '@/hooks/queries/useSubscriptionQueries'
import subscriptionService from '@/services/subscription.service'
import type { Subscription } from '@/types/subscription'
import { hasActiveSubscription } from '@/utils/subscription'
import { queryKeys } from '@/lib/query-keys'

const POLL_INTERVAL_MS = 60_000

export function useSubscriptionExpiry(onExpired: () => void) {
  const memberId = useAuthStore((s) => s.user?.memberId)
  const { hasActiveSub } = useActiveSubscription()
  const queryClient = useQueryClient()
  const callbackRef = useRef(onExpired)
  callbackRef.current = onExpired
  const hasNotifiedRef = useRef(false)

  const query = useQuery({
    queryKey: queryKeys.subscription.member(memberId ? String(memberId) : undefined),
    queryFn: () => subscriptionService.getByMember(String(memberId)),
    enabled: Boolean(memberId && hasActiveSub === true),
    refetchInterval: POLL_INTERVAL_MS,
    staleTime: 30_000,
  })

  useEffect(() => {
    if (!query.data || !memberId) return

    const rawList = Array.isArray(query.data)
      ? query.data
      : (query.data as { subscriptions?: Subscription[] })?.subscriptions
    if (!Array.isArray(rawList)) return

    const stillActive = hasActiveSubscription(rawList)
    if (!stillActive && !hasNotifiedRef.current) {
      hasNotifiedRef.current = true
      queryClient.setQueryData(queryKeys.subscription.member(String(memberId)), {
        subscriptions: rawList,
        hasActiveSub: false,
      })
      callbackRef.current()
    } else if (stillActive) {
      hasNotifiedRef.current = false
    }
  }, [query.data, memberId, queryClient])
}
