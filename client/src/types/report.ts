/**
 * ============================================================================
 * REPORTING & ANALYTICS TYPES
 * ============================================================================
 */

// 1. ENUMS & UNION TYPES
export type ShiftType = 'morning' | 'afternoon' | 'evening'

// 2. DOMAIN MODELS & ENTITIES
export interface RevenueBreakdown {
  date: string
  amount: string
}

export interface RevenueData {
  total: string
  currency: string
  breakdown: RevenueBreakdown[]
}

export interface MemberBreakdown {
  date: string
  count: number
}

export interface MemberData {
  total: number
  breakdown: MemberBreakdown[]
}

export interface RenewalData {
  renewed: number
  churned: number
  renewalRate: number | null
}

export interface TopPackageItem {
  packageId: string
  name: string
  price: string
  durationDays: number
  count: number
}

export interface StaffPerformanceItem {
  staffId: string
  staffCode: string
  fullName: string
  completedSessions: number
  avgFeedbackSeverityScore: number | null
  avgRating?: number | null
  totalRatings?: number
}

export interface EmployeePerformanceItem {
  staffId: string
  staffCode: string
  fullName: string
  position: string
  shiftsWorked: number
  avgFeedbackSeverityScore: number | null
  avgRating?: number | null
  totalRatings?: number
  performancePercent: number
  actualMinutes: number
  expectedMinutes: number
}

export interface AttendanceLogEntry {
  logId: string
  date: string
  checkIn: string
  checkOut: string | null
  durationMinutes: number | null
}

export interface ScheduleEntry {
  scheduleId: string
  shift: ShiftType
  workDate: string
}

export interface EmployeePerformanceDetail {
  staffId: string
  staffCode: string
  fullName: string
  position: string
  attendanceLogs: AttendanceLogEntry[]
  schedules: ScheduleEntry[]
}

// 3. QUERY PARAMS
export interface ReportDateRangeParams {
  from?: string
  to?: string
}

export interface TrainerPerformanceParams extends ReportDateRangeParams {
  trainerId?: string
}
