import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import staffAttendanceService from '@/services/staffAttendance.service'
import type { StaffAttendanceLog } from '@/types/staff-attendance'
import {
  useStaffAttendanceToday,
  useStaffCheckIn,
  useStaffCheckOut,
} from '@/hooks/queries/useStaffAttendanceQueries'
import { Box, Page, PageHeader } from '@/components/ui/layout'
import { getApiError } from '@/lib/api-error'
import { toISODate } from './attendance.utils'
import { ShiftClockCard } from './ShiftClockCard'
import { AttendanceCalendarView } from './AttendanceCalendarView'

export default function StaffAttendancePage() {
  const { t } = useTranslation('staff')

  // Trạng thái chấm vào/ra + timer dùng chung với Dashboard.
  const { data: attendanceData } = useStaffAttendanceToday()
  const openLog = attendanceData?.openLog ?? null
  const checkInMutation = useStaffCheckIn()
  const checkOutMutation = useStaffCheckOut()
  const actionLoading = checkInMutation.isPending || checkOutMutation.isPending

  const [calMonth, setCalMonth] = useState(() => {
    const d = new Date()
    d.setDate(1)
    d.setHours(0, 0, 0, 0)
    return d
  })
  const [calLogs, setCalLogs] = useState<StaffAttendanceLog[]>([])
  const [calLoading, setCalLoading] = useState(true)
  const [calError, setCalError] = useState<string | null>(null)

  const loadCalLogs = useCallback(() => {
    setCalLoading(true)
    setCalError(null)
    const from = toISODate(new Date(calMonth.getFullYear(), calMonth.getMonth(), 1))
    const to = toISODate(new Date(calMonth.getFullYear(), calMonth.getMonth() + 1, 0))
    staffAttendanceService
      .getMyAttendance({ from, to, pageSize: 100 })
      .then((res) => setCalLogs(res.data))
      .catch((err) => setCalError(getApiError(err, t('attendance.loadFailed'))))
      .finally(() => setCalLoading(false))
  }, [calMonth, t])

  useEffect(() => {
    loadCalLogs()
  }, [loadCalLogs])

  async function handleCheckIn() {
    const log = await checkInMutation.mutateAsync().catch(() => null)
    if (log) setCalLogs((prev) => [log, ...prev])
  }

  async function handleCheckOut() {
    const updated = await checkOutMutation.mutateAsync().catch(() => null)
    if (updated) {
      setCalLogs((prev) => prev.map((l) => (l.logId === updated.logId ? updated : l)))
    } else {
      // Có thể ngày công đã bị hủy do chấm ra khác ngày → đồng bộ lại lịch.
      loadCalLogs()
    }
  }

  function prevMonth() {
    setCalMonth((m) => new Date(m.getFullYear(), m.getMonth() - 1, 1))
  }

  function nextMonth() {
    setCalMonth((m) => new Date(m.getFullYear(), m.getMonth() + 1, 1))
  }

  return (
    <Page>
      <PageHeader
        eyebrow={t('attendance.eyebrow')}
        title={t('attendance.title')}
        description={t('attendance.description')}
      />

      <Box className="grid gap-5 lg:grid-cols-[320px_1fr]">
        <ShiftClockCard
          openLog={openLog}
          loading={actionLoading}
          onCheckIn={handleCheckIn}
          onCheckOut={handleCheckOut}
        />

        <AttendanceCalendarView
          logs={calLogs}
          month={calMonth}
          onPrevMonth={prevMonth}
          onNextMonth={nextMonth}
          loading={calLoading}
          error={calError}
          onRetry={loadCalLogs}
        />
      </Box>
    </Page>
  )
}
