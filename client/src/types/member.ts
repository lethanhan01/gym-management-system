/**
 * ============================================================================
 * MEMBER & TRAINER REVIEW TYPES
 * ============================================================================
 */

import type { PaginationMeta } from './common'

// 1. ENUMS & UNION TYPES
export type MemberSubscriptionStatus = 'pending' | 'active' | 'expired' | 'cancelled'
export type TrainerReviewSort = 'newest' | 'highest' | 'lowest'

// 2. DOMAIN MODELS & ENTITIES
export interface MemberProfile {
  memberId: string
  memberCode: string
  userId: string
  fullName: string
  email: string
  phone: string
  dateOfBirth: string | null
  address: string | null
  primaryTrainerId: string | null
  trainerName: string | null
  avatarFileId?: string | null
  avatarUrl?: string | null
  primaryTrainer?: {
    staffId: string
    staffCode: string
    fullName: string
    phone: string | null
    email: string
  } | null
  createdAt: string
  subscriptions?: Array<{
    subscriptionId: string
    packageId: string
    packageName: string
    includesPt: boolean
    startDate: string
    endDate: string
    status: MemberSubscriptionStatus
    createdAt: string
  }>
}

/**
 * Interface thống nhất cho tiến độ thể trạng hội viên.
 * Hỗ trợ linh hoạt cho cả dữ liệu thô (string) và dữ liệu đã chuẩn hóa (number).
 */
export interface MemberProgress {
  progressId: string
  memberId: string
  staffId: string | null
  staffName?: string | null
  weight: number | null
  height?: number | null
  bmi: number | null
  goal: string | null
  notes: string | null
  recordedAt: string
  deletedAt?: string | null
}

export interface ActiveSubscriptionSummary {
  subscriptionId: string
  packageName: string
  endDate: string
  status: MemberSubscriptionStatus
}

export interface TrainerStudentSummary extends MemberProfile {
  status: string
  activeSubscription: ActiveSubscriptionSummary | null
}

export interface TrainerStudentDetail extends MemberProfile {
  status: string
  emailVerifiedAt: string | null
  avatarFileId: string | null
  primaryTrainer: {
    staffId: string
    staffCode: string
    fullName: string
    phone: string | null
    email: string
  } | null
  subscriptions: Array<{
    subscriptionId: string
    packageId: string
    packageName: string
    includesPt: boolean
    startDate: string
    endDate: string
    status: MemberSubscriptionStatus
    cancelledAt: string | null
    createdAt: string
  }>
}

export interface TrainerSummary {
  staffId: string
  staffCode: string
  fullName: string
  position: string
  avatarFileId?: string | null
  avatarUrl?: string | null
  specialty?: string | null
  experienceYears?: number | null
  bio?: string | null
  ratingAverage?: number | null
  totalReviews?: number
  topTags?: string[]
}

export interface TrainerReviewItem {
  feedbackId: string
  rating: number
  content: string
  tags: string[]
  isAnonymous: boolean
  reviewerName: string | null
  reviewerAvatarFileId: string | null
  reviewerAvatarUrl?: string | null
  createdAt: string
}

export interface TrainerReviewStats {
  ratingAverage: number | null
  totalReviews: number
  ratingCounts: Record<string, number>
  topTags: string[]
}

export interface TrainerReviewPagination {
  page: number
  pageSize: number
  totalReviews: number
  totalPages: number
  hasMore: boolean
}

export interface TrainerReviewDetail {
  trainer: TrainerSummary
  stats: TrainerReviewStats
  pagination: TrainerReviewPagination
  reviews: TrainerReviewItem[]
}

// 3. DTOS & REQUEST PAYLOADS
export interface CreateMemberDto {
  fullName: string
  email: string
  password: string
  phone?: string
  dateOfBirth: string
  address?: string
  packageId: number
  paymentMethod: 'cash' | 'bank_card' | 'ewallet'
  transactionReference?: string
  referralCode?: string
  promoCode?: string
}

export interface CreateProgressDto {
  weight?: number
  bmi?: number
  goal?: string
  notes?: string
  recordedAt?: string
}

export interface UpdateMemberProfileDto {
  fullName?: string
  phone?: string
  dateOfBirth?: string
  address?: string
}

// 4. QUERY PARAMS & RESULT SETS
export interface ListMembersParams {
  page?: number
  pageSize?: number
  search?: string
  status?: string
  subStatus?: 'active' | 'expired'
  sort?: string
}

export interface GetTrainerReviewsParams {
  page?: number
  pageSize?: number
  rating?: number
  sort?: TrainerReviewSort
}

export interface CreateMemberResult {
  memberId: string
  memberCode: string
  fullName: string
  email: string
}

export interface MembersListResult {
  data: MemberProfile[]
  meta?: PaginationMeta
  total?: number
}
