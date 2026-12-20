import type { PaginationMeta } from './common'

export type PromotionType = 'time_based' | 'promo_code'
export type PromotionSource = 'manual' | 'referral_reward'
export type PromotionDiscountType = 'percent' | 'fixed'
export type PromotionStatus = 'active' | 'inactive'
export type PaymentDiscountType = 'none' | 'time_based' | 'promo_code' | 'referral_50'
export type PromotionPreviewContext = 'buy' | 'renew' | 'counter_register'

export interface PromotionPackageRef {
  packageId: string
  packageCode: string
  name: string
}

export interface PromotionAssignedMember {
  memberId: string
  memberCode: string
  fullName: string
}

export interface Promotion {
  promotionId: string
  name: string
  description: string | null
  type: PromotionType
  source: PromotionSource
  code: string | null
  discountType: PromotionDiscountType
  discountValue: string
  startsAt: string | null
  endsAt: string | null
  maxUses: number | null
  usedCount: number
  assignedMemberId: string | null
  assignedMember: PromotionAssignedMember | null
  applyToAllPackages: boolean
  packages: PromotionPackageRef[]
  status: PromotionStatus
  createdAt: string
  updatedAt: string
}

export interface ListPromotionsParams {
  page?: number
  pageSize?: number
  type?: PromotionType
  source?: PromotionSource
  status?: PromotionStatus
  search?: string
}

export interface PromotionsListResult {
  data: Promotion[]
  meta: PaginationMeta
}

export interface CreatePromotionPayload {
  name: string
  description?: string
  type: PromotionType
  code?: string
  autoGenerateCode?: boolean
  discountType?: PromotionDiscountType
  discountValue?: number
  startsAt?: string
  endsAt?: string
  maxUses?: number | null
  assignedMemberId?: number | null
  applyToAllPackages?: boolean
  packageIds?: number[]
  status?: PromotionStatus
}

export interface UpdatePromotionPayload {
  name?: string
  description?: string | null
  type?: PromotionType
  code?: string
  discountType?: PromotionDiscountType
  discountValue?: number
  startsAt?: string | null
  endsAt?: string | null
  maxUses?: number | null
  assignedMemberId?: number | null
  applyToAllPackages?: boolean
  packageIds?: number[]
  status?: PromotionStatus
}

export interface PromotionPreviewRequest {
  packageId: number
  context: PromotionPreviewContext
  memberId?: number
  promoCode?: string
  referralCode?: string
}

export interface PromotionPreviewResult {
  packageId: string
  packageName: string
  originalAmount: number
  discountAmount: number
  finalAmount: number
  appliedDiscountType: PaymentDiscountType
  promotionId: string | null
  promotionName: string | null
  appliedPromoCode: string | null
  referralId: string | null
}

export interface MyPromotionsData {
  memberCode: string
  successfulReferralsCount: number
  hasPendingReferralDiscount: boolean
  myCodes: Promotion[]
  activeTimePromotions: Promotion[]
}
