import axios from 'axios'
import type { Subscription } from '@/types/subscription'
import { InvalidSubscriptionResponseError } from '@/utils/subscriptionResponse'

export const GYM_TIME_ZONE = 'Asia/Ho_Chi_Minh'

type SubscriptionAccessCandidate = Pick<Subscription, 'status' | 'endDate'>

function datePartsInGymTimeZone(date: Date): Record<string, string> {
  return Object.fromEntries(
    new Intl.DateTimeFormat('en-US', {
      timeZone: GYM_TIME_ZONE,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    })
      .formatToParts(date)
      .filter((part) => part.type !== 'literal')
      .map((part) => [part.type, part.value])
  )
}

export function gymDateKey(date = new Date()): string {
  const parts = datePartsInGymTimeZone(date)
  return `${parts.year}-${parts.month}-${parts.day}`
}

export function subscriptionEndDateKey(value: string): string | null {
  const dateOnly = /^(\d{4}-\d{2}-\d{2})/.exec(value)?.[1]
  if (dateOnly) return dateOnly

  const parsed = new Date(value)
  return Number.isNaN(parsed.getTime()) ? null : gymDateKey(parsed)
}

export function isSubscriptionActive(
  subscription: SubscriptionAccessCandidate,
  now = new Date()
): boolean {
  if (subscription.status !== 'active') return false
  const endDate = subscriptionEndDateKey(subscription.endDate)
  return endDate !== null && endDate >= gymDateKey(now)
}

export function hasActiveSubscription(
  subscriptions?: SubscriptionAccessCandidate[] | null,
  now = new Date()
): boolean {
  if (!Array.isArray(subscriptions)) return false
  return subscriptions.some((subscription) => isSubscriptionActive(subscription, now))
}

export type SubscriptionCheckErrorCode =
  | 'timeout'
  | 'network'
  | 'forbidden'
  | 'service_unavailable'
  | 'invalid_response'
  | 'missing_member_profile'
  | 'unknown'

const TRANSIENT_HTTP_STATUSES = new Set([500, 502, 503, 504])

export function classifySubscriptionCheckError(error: unknown): SubscriptionCheckErrorCode {
  if (error instanceof InvalidSubscriptionResponseError) return 'invalid_response'
  if (!axios.isAxiosError(error)) return 'unknown'

  if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') return 'timeout'

  const status = error.response?.status
  if (status === 403) return 'forbidden'
  if (status !== undefined && TRANSIENT_HTTP_STATUSES.has(status)) return 'service_unavailable'
  if (!error.response) return 'network'
  return 'unknown'
}
