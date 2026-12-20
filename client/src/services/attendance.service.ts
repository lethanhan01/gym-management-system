import api from './api'
import type {
  AttendanceLog,
  QrTokenResponse,
  ManualCheckInPayload,
  ListAttendanceLogsParams,
} from '@/types/attendance'

function monthQuery(params: ListAttendanceLogsParams) {
  const { month, ...rest } = params
  const query: Record<string, unknown> = { ...rest }

  if (month) {
    const [yearStr, monthStr] = month.split('-')
    const lastDay = new Date(Number(yearStr), Number(monthStr), 0).getDate()
    query.from = `${yearStr}-${monthStr}-01`
    query.to = `${yearStr}-${monthStr}-${String(lastDay).padStart(2, '0')}`
  }

  return query
}

export const attendanceService = {
  getAttendance: async (
    { signal, ...params }: ListAttendanceLogsParams & { signal?: AbortSignal } = {}
  ): Promise<{ data: AttendanceLog[]; total: number }> => {
    const res = await api.get<{
      success: boolean
      data: AttendanceLog[]
      meta?: { totalItems: number }
    }>('/attendance-logs', { params: monthQuery(params), ...(signal ? { signal } : {}) })
    return {
      data: res.data.data,
      total: res.data.meta?.totalItems ?? res.data.data.length,
    }
  },

  getLogs: async (
    params: ListAttendanceLogsParams & { signal?: AbortSignal } = {}
  ): Promise<{ data: AttendanceLog[]; total: number }> => {
    return attendanceService.getAttendance(params)
  },

  manualCheckin: async (data: ManualCheckInPayload): Promise<AttendanceLog> => {
    const res = await api.post<{ success: boolean; data: AttendanceLog }>(
      '/attendance/manual-checkin',
      data
    )
    return res.data.data
  },

  getQrToken: async ({ signal }: { signal?: AbortSignal } = {}): Promise<QrTokenResponse> => {
    const res = await api.get<{ success: boolean; data: QrTokenResponse }>('/attendance/qr-token', {
      signal,
    })
    return res.data.data
  },

  qrCheckin: async (token: string): Promise<AttendanceLog> => {
    const res = await api.post<{ success: boolean; data: AttendanceLog }>(
      '/attendance/qr-checkin',
      { token }
    )
    return res.data.data
  },

  checkout: async (attendanceId: string, endedAt: string): Promise<AttendanceLog> => {
    const res = await api.patch<{ success: boolean; data: AttendanceLog }>(
      `/attendance-logs/${attendanceId}/checkout`,
      { endedAt }
    )
    return res.data.data
  },
}
