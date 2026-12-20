/**
 * ============================================================================
 * SUBSCRIPTION & MEMBERSHIP CONTRACT TYPES
 * ============================================================================
 */

// 1. ENUMS & UNION TYPES
export type SubscriptionStatus = 'pending' | 'active' | 'expired' | 'cancelled'

// 2. DOMAIN MODELS & ENTITIES
export interface Subscription {
  subscriptionId: string
  memberId: string
  packageId: string
  packageName: string | null
  package: {
    packageId: string
    packageCode: string | null
    name: string
    durationDays: number
    price: string
    status: 'active' | 'inactive' | null
  } | null
  trainerId: string | null
  trainerName: string | null
  startDate: string
  endDate: string
  status: SubscriptionStatus
  daysLeft: number | null
  cancelledAt: string | null
  createdAt: string
}

// 3. DTOS & REQUEST OPTIONS
export interface SubscriptionRequestOptions {
  timeout?: number
  accessToken?: string
  suppressAuthRedirect?: boolean
  signal?: AbortSignal
}

export interface CreateSubscriptionDto {
  memberId: string
  packageId: string
  trainerId?: string | null
  startDate?: string
}

export interface FreezeSubscriptionDto {
  days: number
  reason?: string
}

export interface TransferSubscriptionDto {
  targetMemberId: string
  fee?: number
}
