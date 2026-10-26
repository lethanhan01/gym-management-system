/**
 * ============================================================================
 * STAFF ATTENDANCE & TIMESHEET TYPES
 * ============================================================================
 */

// 1. DOMAIN MODELS & ENTITIES
export interface StaffAttendanceLog {
  logId: string
  staffId: string
  checkIn: string
  checkOut: string | null
  durationMinutes: number | null
}

// 2. QUERY PARAMS & RESULTS
export interface GetMyStaffAttendanceParams {
  from: string
  to: string
  pageSize?: number
}

export interface StaffAttendanceListResult {
  data: StaffAttendanceLog[]
  total: number
}
