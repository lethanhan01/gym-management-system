import { memo, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Clock, LogIn, LogOut, Timer } from 'lucide-react'
import type { StaffAttendanceLog } from '@/types/staff-attendance'
import { Button } from '@/components/ui/actions'
import { Box, Flex } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'
import { fmtTime } from '../attendance/attendance.utils'

interface StaffShiftCardProps {
  readonly openLog: StaffAttendanceLog | null
  readonly todayLogs: StaffAttendanceLog[]
  readonly actionLoading: boolean
  readonly onCheckIn: () => void
  readonly onCheckOut: () => void
}

export const StaffShiftCard = memo(function StaffShiftCard({
  openLog,
  todayLogs,
  actionLoading,
  onCheckIn,
  onCheckOut,
}: StaffShiftCardProps) {
  const { t } = useTranslation('staff')
  const [tickElapsed, setTickElapsed] = useState('')

  useEffect(() => {
    if (!openLog) return
    const checkInMs = new Date(openLog.checkIn).getTime()
    function update() {
      const diff = Math.max(0, Math.floor((Date.now() - checkInMs) / 1000))
      const h = Math.floor(diff / 3600)
      const m = Math.floor((diff % 3600) / 60)
      const s = diff % 60
      setTickElapsed(
        `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
      )
    }
    update()
    const id = setInterval(update, 1000)
    return () => clearInterval(id)
  }, [openLog])

  const elapsed = openLog ? tickElapsed : ''

  const totalMinutes = useMemo(
    () =>
      todayLogs
        .filter((l) => l.durationMinutes !== null)
        .reduce((acc, l) => acc + (l.durationMinutes ?? 0), 0),
    [todayLogs]
  )

  return (
    <section className="rogym-card rogym-card--compact p-5 flex flex-col gap-4">
      <header className="flex items-center justify-between">
        <h2 className="text-base font-bold text-fg-primary">{t('dashboard.attendanceToday')}</h2>
        <Link to="/staff/attendance" className="text-action-accent hover:underline text-xs">
          {t('dashboard.viewDetail')}
        </Link>
      </header>

      {openLog ? (
        <Box className="rounded-xl bg-surface-sunken border border-line-subtle p-4 space-y-2">
          <Flex align="center" className="gap-2 text-action-accent">
            <Box className="h-2 w-2 rounded-full bg-status-success-solid animate-pulse" aria-hidden="true" />
            <Text className="text-sm font-semibold">{t('dashboard.working')}</Text>
          </Flex>
          <Flex align="center" className="gap-2 text-fg-dim text-xs">
            <LogIn size={12} />
            <Text>{t('dashboard.checkedInAt', { time: fmtTime(openLog.checkIn) })}</Text>
          </Flex>
          {elapsed && (
            <Flex align="center" className="gap-2 text-sm text-fg-primary">
              <Timer size={13} className="text-action-accent" />
              <time className="font-mono font-semibold">{elapsed}</time>
            </Flex>
          )}
        </Box>
      ) : (
        <Box className="rounded-xl bg-surface-sunken border border-line-subtle p-4">
          <Flex align="center" className="gap-2 text-fg-dim text-sm">
            <Box className="h-2 w-2 rounded-full bg-line-strong" aria-hidden="true" />
            <Text>{t('dashboard.notCheckedIn')}</Text>
          </Flex>
        </Box>
      )}

      {totalMinutes > 0 && (
        <Flex align="center" className="gap-2 text-xs text-fg-dim">
          <Clock size={12} />
          <Text>
            {t('dashboard.workedTime', {
              hours: Math.floor(totalMinutes / 60),
              minutes: totalMinutes % 60,
            })}
          </Text>
        </Flex>
      )}

      <Box className="grid grid-cols-2 gap-2 mt-auto">
        <Button
          type="button"
          variant="primary"
          size="sm"
          onClick={onCheckIn}
          disabled={actionLoading || !!openLog}
          loading={actionLoading && !openLog}
          leftIcon={<LogIn size={14} />}
          className="flex items-center justify-center gap-1.5 py-2 disabled:opacity-40"
        >
          {t('dashboard.clockIn')}
        </Button>
        <Button
          type="button"
          variant="danger"
          size="sm"
          onClick={onCheckOut}
          disabled={actionLoading || !openLog}
          loading={actionLoading && !!openLog}
          leftIcon={<LogOut size={14} />}
          className="flex items-center justify-center gap-1.5 py-2 disabled:opacity-40"
        >
          {t('dashboard.clockOut')}
        </Button>
      </Box>
    </section>
  )
})
