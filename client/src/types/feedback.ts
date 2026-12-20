/**
 * ============================================================================
 * FEEDBACK & REVIEWS TYPES
 * ============================================================================
 */

import type { PaginationMeta } from './common'

// 1. ENUMS & UNION TYPES
export type FeedbackType = 'staff' | 'facility' | 'equipment' | 'service'
export type FeedbackSeverity = 'low' | 'medium' | 'high'
export type FeedbackStatus = 'open' | 'in_progress' | 'resolved' | 'rejected'

// 2. DOMAIN MODELS & ENTITIES
export interface FeedbackMemberInfo {
  memberId: string
  memberCode: string
  fullName: string
}

export interface Feedback {
  feedbackId: string
  memberId: string
  memberCode?: string
  member?: FeedbackMemberInfo
  feedbackType: FeedbackType
  content: string
  rating: number
  tags: string[]
  isAnonymous: boolean
  imageUrls: string[]
  severity: FeedbackSeverity
  status: FeedbackStatus
  subjectStaffId: string | null
  subjectStaffName: string | null
  subjectEquipmentId: string | null
  subjectEquipmentName: string | null
  subjectRoomId: string | null
  subjectRoomName: string | null
  sessionId: string | null
  handledByStaffId: string | null
  handledAt: string | null
  response: string | null
  createdAt: string
}

// 3. DTOS & REQUEST PAYLOADS
export interface CreateFeedbackDto {
  memberId?: string
  feedbackType: FeedbackType
  content: string
  rating?: number
  tags?: string[]
  isAnonymous?: boolean
  imageUrls?: string[]
  severity?: FeedbackSeverity
  subjectStaffId?: string
  subjectEquipmentId?: string
  subjectRoomId?: string
  sessionId?: string
}

export interface RespondFeedbackDto {
  response: string
  status: FeedbackStatus
}

// 4. OPTIONS, PARAMS & RESULT SETS
export interface FeedbackTrainerOption {
  staffId: string
  staffCode: string
  fullName: string
  phone?: string | null
}

export interface FeedbackSessionOption {
  sessionId: string
  trainerStaffId: string
  trainerName: string
  roomName: string
  startTime: string
  endTime: string
}

export interface FeedbackRoomOption {
  roomId: string
  roomCode: string
  name: string
  roomType?: string | null
}

export interface FeedbackEquipmentOption {
  equipmentId: string
  equipmentCode: string
  name: string
  roomId: string
}

export interface FeedbackOptions {
  trainers: {
    assigned: FeedbackTrainerOption[]
    all: FeedbackTrainerOption[]
  }
  recentSessions: FeedbackSessionOption[]
  rooms: FeedbackRoomOption[]
  equipment: FeedbackEquipmentOption[]
  quickTags: {
    staff: { positive: string[]; negative: string[] }
    facility: { positive: string[]; negative: string[] }
  }
}

export interface ListFeedbackParams {
  type?: FeedbackType
  status?: FeedbackStatus
  severity?: FeedbackSeverity
  page?: number
  pageSize?: number
}

export interface FeedbackListResult {
  data: Feedback[]
  meta?: PaginationMeta
}
