/**
 * ============================================================================
 * ATTENDANCE & CHECK-IN TYPES
 * ============================================================================
 */

import type { PaginationMeta } from './common'

// 1. ENUMS & UNION TYPES
export type AttendanceMethod = 'realtime' | 'manual' | 'qr'

// 2. DOMAIN MODELS & ENTITIES
export interface AttendanceLog {
  attendanceId: string
  memberId: string
  memberCode: string
  memberName: string
  subscriptionId: string
  sessionId: string | null
  startTime: string
  endTime: string | null
  method: AttendanceMethod
}

// 3. DTOS & REQUEST PAYLOADS
export interface QrTokenResponse {
  token: string
  payload: { version: 'v1'; date: string }
  validDate: string
  expiresAt: string
}

export interface ManualCheckInPayload {
  memberCode: string
  occurredAt: string
}

export interface QrCheckInPayload {
  token: string
}

export interface CheckOutPayload {
  endedAt: string
}

// 4. QUERY PARAMS & RESULT SETS
export interface ListAttendanceLogsParams {
  memberId?: string
  sessionId?: string
  method?: string
  from?: string
  to?: string
  month?: string
  page?: number
  pageSize?: number
}

export interface AttendanceLogsListResult {
  data: AttendanceLog[]
  total: number
  meta?: PaginationMeta
}
