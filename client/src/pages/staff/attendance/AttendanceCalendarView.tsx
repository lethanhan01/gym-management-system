import { memo, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { CalendarX, ChevronLeft, ChevronRight, Clock } from 'lucide-react'
import type { StaffAttendanceLog } from '@/types/staff-attendance'
import { Button } from '@/components/ui/actions'
import { Box, Flex, PageErrorState, PageSkeleton } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'
import { cn } from '@/utils/cn'
import { DOW_LABELS, dateKey, fmtMonthYear, fmtTime, todayKey } from './attendance.utils'

function AttendanceTooltip({
  log,
  align = 'left',
}: Readonly<{
  log: StaffAttendanceLog
  align?: 'left' | 'right'
}>) {
  const { t } = useTranslation('staff')

  function fmtDuration(totalMinutes: number) {
    const h = Math.floor(totalMinutes / 60)
    const m = totalMinutes % 60
    if (h === 0) return t('attendance.durationMinutes', { minutes: m })
    if (m === 0) return t('attendance.durationHours', { hours: h })
    return t('attendance.durationHoursMinutes', { hours: h, minutes: m })
  }

  return (
    <Box
      className={cn(
        'pointer-events-none absolute top-full z-30 mt-1 min-w-36 rounded-xl border border-status-success-border bg-surface-elevated p-3 shadow-2xl opacity-0 invisible -translate-y-1 transition-all duration-150 group-hover:opacity-100 group-hover:visible group-hover:translate-y-0 group-focus-within:opacity-100 group-focus-within:visible group-focus-within:translate-y-0',
        align === 'right' ? 'right-0 left-auto' : 'left-0'
      )}
    >
      <Box className="text-xs text-fg-secondary">
        <Flex align="center" className="gap-1.5">
          <Clock size={11} className="text-action-accent" />
          <Text className="text-fg-primary">
            {fmtTime(log.checkIn)}
            {log.checkOut ? ` → ${fmtTime(log.checkOut)}` : ''}
          </Text>
        </Flex>
        {log.durationMinutes !== null && (
          <p className="mt-1 text-[10px] text-fg-muted">
            {fmtDuration(log.durationMinutes)}
          </p>
        )}
      </Box>
    </Box>
  )
}

const AttendanceCalendarItem = memo(function AttendanceCalendarItem({
  log,
  align,
}: {
  log: StaffAttendanceLog
  align: 'left' | 'right'
}) {
  return (
    <Box className="group relative">
      <Box
        className="cursor-default truncate rounded-md bg-surface-card text-fg-muted px-1.5 py-0.5 text-[10px] font-semibold leading-tight"
        data-status="completed"
      >
        {fmtTime(log.checkIn)}
      </Box>
      <AttendanceTooltip log={log} align={align} />
    </Box>
  )
})

interface AttendanceCalendarViewProps {
  readonly logs: StaffAttendanceLog[]
  readonly month: Date
  readonly onPrevMonth: () => void
  readonly onNextMonth: () => void
  readonly loading: boolean
  readonly error: string | null
  readonly onRetry: () => void
}

export function AttendanceCalendarView({
  logs,
  month,
  onPrevMonth,
  onNextMonth,
  loading,
  error,
  onRetry,
}: AttendanceCalendarViewProps) {
  const { t } = useTranslation('staff')

  const byDate = useMemo(() => {
    const map = new Map<string, StaffAttendanceLog[]>()
    for (const log of logs) {
      const k = dateKey(log.checkIn)
      const arr = map.get(k) ?? []
      arr.push(log)
      map.set(k, arr)
    }
    return map
  }, [logs])

  const grid = useMemo(() => {
    const year = month.getFullYear()
    const mon = month.getMonth()
    const firstDay = new Date(year, mon, 1)
    const startOffset = (firstDay.getDay() + 6) % 7
    const daysInMonth = new Date(year, mon + 1, 0).getDate()
    const cells: Array<{ date: Date | null; key: string | null }> = []
    for (let i = 0; i < startOffset; i++) cells.push({ date: null, key: null })
    for (let d = 1; d <= daysInMonth; d++) {
      const date = new Date(year, mon, d)
      const key = `${year}-${mon}-${d}`
      cells.push({ date, key })
    }
    while (cells.length % 7 !== 0) cells.push({ date: null, key: null })
    const rows: (typeof cells)[] = []
    for (let i = 0; i < cells.length; i += 7) rows.push(cells.slice(i, i + 7))
    return rows
  }, [month])

  const today = todayKey()

  return (
    <section className="rogym-card rogym-card--compact p-5">
      <header className="mb-4 flex items-center justify-between">
        <Button
          type="button"
          variant="icon"
          size="compact"
          onClick={onPrevMonth}
          className="h-8 w-8 rounded-full transition-colors hover:bg-surface-card-hover text-fg-muted"
          aria-label={t('attendance.prevMonth')}
        >
          <ChevronLeft size={16} />
        </Button>
        <p className="text-sm font-bold text-fg-primary capitalize">{fmtMonthYear(month)}</p>
        <Button
          type="button"
          variant="icon"
          size="compact"
          onClick={onNextMonth}
          className="h-8 w-8 rounded-full transition-colors hover:bg-surface-card-hover text-fg-muted"
          aria-label={t('attendance.nextMonth')}
        >
          <ChevronRight size={16} />
        </Button>
      </header>

      <Box className="overflow-x-auto -mx-1 px-1">
        <Box className="mb-1 grid grid-cols-7 min-w-80">
          {DOW_LABELS.map((d) => (
            <Box
              key={d}
              className="py-1 text-center text-[11px] font-bold uppercase tracking-wider text-fg-dim"
            >
              {d}
            </Box>
          ))}
        </Box>

        {loading ? (
          <PageSkeleton rows={5} />
        ) : error ? (
          <PageErrorState message={error} onRetry={onRetry} />
        ) : (
          <Box className="space-y-0.5 min-w-80">
            {grid.map((row, ri) => (
              <Box key={`cal-row-${fmtMonthYear(month)}-${ri}`} className="grid grid-cols-7">
                {row.map((cell, ci) => {
                  const isToday = cell.key === today
                  const cellLogs = cell.key ? (byDate.get(cell.key) ?? []) : []
                  return (
                    <Box
                      key={cell.key ? `cell-${cell.key}` : `empty-${ri}-${ci}`}
                      className={`relative min-h-18 rounded-[10px] border p-1 transition-all ${
                        isToday
                          ? 'border-line-accent-subtle bg-action-accent-soft'
                          : 'border-line-subtle bg-surface-sunken'
                      }`}
                    >
                      {cell.date && (
                        <>
                          <Text
                            className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                              isToday
                                ? 'bg-action-accent text-status-success-on-solid'
                                : 'text-fg-secondary'
                            }`}
                          >
                            {cell.date.getDate()}
                          </Text>
                          <Box className="mt-0.5 space-y-0.5">
                            {cellLogs.map((log) => (
                              <AttendanceCalendarItem
                                key={log.logId}
                                log={log}
                                align={ci >= 4 ? 'right' : 'left'}
                              />
                            ))}
                          </Box>
                        </>
                      )}
                    </Box>
                  )
                })}
              </Box>
            ))}
          </Box>
        )}

        {!loading && !error && logs.length === 0 && (
          <Flex direction="column" align="center" className="gap-2 py-6">
            <CalendarX size={28} className="text-fg-dim" />
            <p className="text-sm text-fg-muted">{t('attendance.noLogsThisMonth')}</p>
          </Flex>
        )}
      </Box>
    </section>
  )
}
