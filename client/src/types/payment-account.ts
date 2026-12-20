/**
 * ============================================================================
 * PAYMENT ACCOUNT & BANKING TYPES
 * ============================================================================
 */

import type { PaymentMethod } from './payment'

// 1. DOMAIN MODELS & ENTITIES
export interface PaymentAccount {
  accountId: number
  memberId: string
  type: PaymentMethod
  provider: string | null
  accountRef: string | null
  label: string | null
  isDefault: boolean
  createdAt: string
}

// 2. DTOS & REQUEST PAYLOADS
export interface CreatePaymentAccountPayload {
  type: PaymentMethod
  provider?: string
  accountRef?: string
  label?: string
  isDefault?: boolean
}
