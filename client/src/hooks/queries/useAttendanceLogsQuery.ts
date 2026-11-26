import { useQuery, type UseQueryResult } from '@tanstack/react-query'
import { attendanceService } from '@/services/attendance.service'
import type { AttendanceLog } from '@/types/attendance'
import { queryKeys } from '@/lib/query-keys'

export interface AttendanceLogsFilters {
  memberId?: string
  sessionId?: string
  method?: string
  from?: string
  to?: string
  month?: string
  page?: number
  pageSize?: number
}

export function useAttendanceLogsQuery(
  filters: AttendanceLogsFilters = {}
): UseQueryResult<{ data: AttendanceLog[]; total: number }, Error> {
  return useQuery({
    queryKey: queryKeys.attendance.list(filters as Record<string, unknown>),
    queryFn: ({ signal }) => attendanceService.getAttendance({ ...filters, signal }),
    enabled: Boolean(filters.memberId),
    staleTime: 1000 * 60 * 3,
  })
}
