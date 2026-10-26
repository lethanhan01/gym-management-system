/**
 * ============================================================================
 * STAFF & EMPLOYEE MANAGEMENT TYPES
 * ============================================================================
 */

import type { PaginationMeta } from './common'

// 1. ENUMS & UNION TYPES
export type StaffPosition = 'owner' | 'staff' | 'trainer' | 'member'
export type StaffShiftType = 'morning' | 'afternoon' | 'evening'

// 2. DOMAIN MODELS & ENTITIES
export interface StaffProfile {
  staffId: string
  userId: string
  staffCode: string
  position: StaffPosition
  fullName: string
  email: string
  phone: string | null
  status: string
  specialty?: string | null
  experienceYears?: number | null
  bio?: string | null
  avatarFileId?: string | null
  avatarUrl?: string | null
  ratingAverage?: number | null
  totalReviews?: number
}

export interface StaffSchedule {
  scheduleId: string
  staffId: string
  shift: StaffShiftType
  workDate: string
}

export interface ScheduleWithStaff {
  scheduleId: string
  staffId: string
  staffCode: string
  fullName: string
  shift: StaffShiftType
  workDate: string // YYYY-MM-DD
}

export interface StaffListItem {
  staffId: string
  userId: string
  staffCode: string
  position: string
  fullName: string
  email: string
  phone: string | null
  status?: string
}

// 3. DTOS & REQUEST PAYLOADS
export interface UpdateMyProfileDto {
  fullName?: string
  phone?: string | null
  specialty?: string | null
  experienceYears?: number | null
  bio?: string | null
}

export interface CreateStaffDto {
  email: string
  fullName: string
  phone?: string
  position: StaffPosition
  groupIds?: string[]
}

export interface UpdateStaffDto {
  fullName?: string
  phone?: string | null
  position?: StaffPosition
}

// 4. QUERY PARAMS & RESULT SETS
export interface ListStaffParams {
  page?: number
  pageSize?: number
  position?: StaffPosition
  status?: string
  search?: string
  sort?: string
}

export interface StaffListResult {
  data: StaffListItem[]
  total: number
  meta?: PaginationMeta
}
