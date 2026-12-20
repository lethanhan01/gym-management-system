import { memo } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import type { AttendanceLog } from '@/types/attendance'
import { formatTime } from '@/utils/date'
import { Box, PageEmptyState } from '@/components/ui/layout'

const MemberCheckInRow = memo(function MemberCheckInRow({ log }: { log: AttendanceLog }) {
  return (
    <li className="flex items-center justify-between gap-4 rounded-xl border border-line-subtle bg-surface-sunken p-3">
      <Box>
        <p className="text-sm font-semibold text-fg-primary">{log.memberName}</p>
        <p className="mt-0.5 text-xs text-fg-dim">{log.memberCode}</p>
      </Box>
      <p className="text-right text-xs text-fg-secondary">
        {formatTime(log.startTime)}
        {log.endTime && ` – ${formatTime(log.endTime)}`}
      </p>
    </li>
  )
})

interface StaffAttendanceFeedProps {
  readonly attendance: AttendanceLog[]
}

export function StaffAttendanceFeed({ attendance }: StaffAttendanceFeedProps) {
  const { t } = useTranslation('staff')
  const visibleAttendance = attendance.slice(0, 8)

  return (
    <section className="rogym-card rogym-card--compact p-6">
      <header className="mb-5 flex items-center justify-between">
        <h2 className="text-lg font-bold text-fg-primary">{t('dashboard.memberCheckIns')}</h2>
        <Link className="text-action-accent hover:underline text-sm" to="/staff/check-in">
          {t('dashboard.viewAll')}
        </Link>
      </header>
      {attendance.length === 0 ? (
        <PageEmptyState title={t('dashboard.noCheckIns')} />
      ) : (
        <ul className="space-y-2">
          {visibleAttendance.map((log) => (
            <MemberCheckInRow key={log.attendanceId} log={log} />
          ))}
        </ul>
      )}
    </section>
  )
}
