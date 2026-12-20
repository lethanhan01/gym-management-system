import type { SubscriptionCheckErrorCode } from '@/utils/subscription'

export type { SubscriptionCheckErrorCode }

export const RETRYABLE_ERRORS = new Set<SubscriptionCheckErrorCode>([
  'timeout',
  'network',
  'service_unavailable',
  'unknown',
])
