import api from './api'
import type { StaffAttendanceLog, GetMyStaffAttendanceParams } from '@/types/staff-attendance'

const staffAttendanceService = {
  async checkIn(): Promise<StaffAttendanceLog> {
    const res = await api.post<{ success: boolean; data: StaffAttendanceLog }>(
      '/staff/me/attendance/check-in'
    )
    return res.data.data
  },

  async checkOut(): Promise<StaffAttendanceLog> {
    const res = await api.post<{ success: boolean; data: StaffAttendanceLog }>(
      '/staff/me/attendance/check-out'
    )
    return res.data.data
  },

  async getMyAttendance({
    signal,
    ...params
  }: GetMyStaffAttendanceParams & { signal?: AbortSignal }): Promise<{
    data: StaffAttendanceLog[]
    total: number
  }> {
    const res = await api.get<{ success: boolean; data: { data: StaffAttendanceLog[]; total: number } }>(
      '/staff/me/attendance',
      { params, signal }
    )
    return res.data.data
  },
}

export default staffAttendanceService
