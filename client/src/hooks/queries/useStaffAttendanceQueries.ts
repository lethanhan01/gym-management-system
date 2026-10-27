import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import staffAttendanceService from '@/services/staffAttendance.service'
import type { StaffAttendanceLog } from '@/types/staff-attendance'
import { getApiError, getApiErrorCode } from '@/lib/api-error'
import { todayInput, startOfLocalDayIso, endOfLocalDayIso } from '@/utils/date'
import { toast } from '@/lib/toast'
import { queryKeys } from '@/lib/query-keys'

export interface StaffAttendanceTodayResult {
  todayLogs: StaffAttendanceLog[]
  openLog: StaffAttendanceLog | null
}

/**
 * Hook nạp danh sách chấm công hôm nay của nhân viên hiện tại
 */
export function useStaffAttendanceToday() {
  const today = todayInput()
  const from = startOfLocalDayIso(today)
  const to = endOfLocalDayIso(today)

  return useQuery({
    queryKey: queryKeys.attendance.list({ today, staffOwn: true }),
    queryFn: async ({ signal }) => {
      const res = await staffAttendanceService.getMyAttendance(
        { from, to, pageSize: 50 },
        { signal }
      )
      return res.data
    },
    select: (logs: StaffAttendanceLog[]): StaffAttendanceTodayResult => {
      const openLog = logs.find((l) => l.checkOut === null) ?? null
      return {
        todayLogs: logs,
        openLog,
      }
    },
    staleTime: 60_000,
  })
}

/**
 * Hook thực hiện chấm vào (Check-in) cho nhân viên
 */
export function useStaffCheckIn() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => staffAttendanceService.checkIn(),
    onSuccess: (log) => {
      toast.success('Chấm vào thành công.')
      void queryClient.invalidateQueries({ queryKey: queryKeys.attendance.all })
      return log
    },
    onError: (err) => {
      toast.error(getApiError(err, 'Chấm vào thất bại.'))
    },
  })
}

/**
 * Hook thực hiện chấm ra (Check-out) cho nhân viên
 */
export function useStaffCheckOut() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => staffAttendanceService.checkOut(),
    onSuccess: (updated) => {
      toast.success('Chấm ra thành công.')
      void queryClient.invalidateQueries({ queryKey: queryKeys.attendance.all })
      return updated
    },
    onError: (err) => {
      if (getApiErrorCode(err) === 'ATTENDANCE_VOIDED_DIFFERENT_DAY') {
        toast.error(getApiError(err, 'Ca làm việc đã bị hủy vì chấm ra khác ngày.'))
        void queryClient.invalidateQueries({ queryKey: queryKeys.attendance.all })
      } else {
        toast.error(getApiError(err, 'Chấm ra thất bại.'))
      }
    },
  })
}
