/**
 * ============================================================================
 * PAYMENT & INVOICE TYPES
 * ============================================================================
 */

import type { PaginationMeta } from './common'

// 1. ENUMS & UNION TYPES
export type PaymentMethod = 'cash' | 'bank_card' | 'ewallet'
export type PaymentStatus = 'success' | 'failed'

// 2. DOMAIN MODELS & ENTITIES
export interface Payment {
  paymentId: string
  memberId: string
  subscriptionId: string
  packageName: string
  amount: string
  method: PaymentMethod
  status: PaymentStatus
  transactionReference: string | null
  paidAt: string
  canRefund?: boolean
  member?: {
    memberId: string
    memberCode: string
    fullName: string
  }
  service?: {
    subscriptionId: string
    packageId: string
    packageCode: string
    name: string
  }
  staff?: {
    staffId: string
    staffCode: string
    fullName: string
    source: 'subscription' | 'member'
  } | null
}

// 3. DTOS & REQUEST PAYLOADS
export interface CreatePaymentPayload {
  memberId: number
  subscriptionId: number
  method: PaymentMethod
  amount: number
  transactionReference?: string
}

// 4. QUERY PARAMS & RESULT SETS
export interface ListPaymentsParams {
  page?: number
  pageSize?: number
  memberId?: string | number
  subscriptionId?: string | number
  status?: PaymentStatus
  method?: PaymentMethod
  from?: string
  to?: string
  sort?: string
}

export type PaymentsMeta = PaginationMeta

export interface PaymentsListResult {
  data: Payment[]
  meta: PaymentsMeta
}
