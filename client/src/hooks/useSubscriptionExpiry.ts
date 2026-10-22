import { useEffect, useRef } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useAuthStore } from '@/stores/authStore'
import { useSubscriptionStore } from '@/stores/subscriptionStore'
import subscriptionService from '@/services/subscription.service'
import { hasActiveSubscription } from '@/utils/subscription'
import { queryKeys } from '@/lib/query-keys'

const POLL_INTERVAL_MS = 60_000

export function useSubscriptionExpiry(onExpired: () => void) {
  const memberId = useAuthStore((s) => s.user?.memberId)
  const hasActiveSub = useSubscriptionStore((s) => s.hasActiveSub)
  const setResolvedStatus = useSubscriptionStore((s) => s.setResolvedStatus)
  const callbackRef = useRef(onExpired)
  callbackRef.current = onExpired

  const query = useQuery({
    queryKey: queryKeys.subscription.member(memberId ?? undefined),
    queryFn: () => subscriptionService.getByMember(memberId!),
    enabled: Boolean(memberId && hasActiveSub === true),
    refetchInterval: POLL_INTERVAL_MS,
    staleTime: 30_000,
  })

  useEffect(() => {
    if (!query.data || !memberId) return

    const stillActive = hasActiveSubscription(query.data)
    if (!stillActive) {
      setResolvedStatus(false, memberId)
      callbackRef.current()
    }
  }, [query.data, memberId, setResolvedStatus])
}

