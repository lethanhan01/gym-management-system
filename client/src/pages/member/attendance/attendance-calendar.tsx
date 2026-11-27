import { memo, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { ChevronLeft, ChevronRight, Clock } from 'lucide-react'
import type { AttendanceLog } from '@/types/attendance'
import { Button } from '@/components/ui/actions'
import { Card } from '@/components/ui/data-display'
import { Box, Grid, HStack, PageErrorState, PageSkeleton, VStack } from '@/components/ui/layout'
import { Heading, Text } from '@/components/ui/typography'
import { cn } from '@/utils/cn'
import {
  buildCalendarGrid,
  fmtMonthYear,
  fmtTime,
  getDowLabels,
  groupLogsByDate,
  todayKey,
} from './attendance-utils'

interface AttendanceTooltipProps {
  log: AttendanceLog
  locale: string
  align?: 'left' | 'right'
}

function AttendanceTooltip({
  log,
  locale,
  align = 'left',
}: Readonly<AttendanceTooltipProps>) {
  return (
    <Box
      className={cn(
        'pointer-events-none absolute top-full z-30 mt-1 min-w-35 rounded-xl border border-status-success-border bg-surface-elevated p-3 shadow-2xl opacity-0 invisible -translate-y-1 transition-all duration-150 group-hover:opacity-100 group-hover:visible group-hover:translate-y-0 group-focus-within:opacity-100 group-focus-within:visible group-focus-within:translate-y-0',
        align === 'right' ? 'right-0 left-auto' : 'left-0'
      )}
    >
      <HStack gap={1} align="center">
        <Clock size={11} className="text-action-accent shrink-0" />
        <Text size="xs" tone="default">
          {fmtTime(log.startTime, locale)}
          {log.endTime ? ` → ${fmtTime(log.endTime, locale)}` : ''}
        </Text>
      </HStack>
    </Box>
  )
}

const AttendanceCalendarItem = memo(function AttendanceCalendarItem({
  log,
  locale,
  align,
}: {
  log: AttendanceLog
  locale: string
  align: 'left' | 'right'
}) {
  return (
    <Box className="group relative">
      <Box
        className="cursor-default truncate rounded-md bg-surface-card text-fg-muted px-1.5 py-0.5 text-[10px] font-semibold leading-tight"
        data-status="completed"
      >
        {fmtTime(log.startTime, locale)}
      </Box>
      <AttendanceTooltip log={log} locale={locale} align={align} />
    </Box>
  )
})

interface AttendanceCalendarViewProps {
  logs: AttendanceLog[]
  month: Date
  locale: string
  onPrevMonth: () => void
  onNextMonth: () => void
}

export function AttendanceCalendarView({
  logs,
  month,
  locale,
  onPrevMonth,
  onNextMonth,
}: Readonly<AttendanceCalendarViewProps>) {
  const { t } = useTranslation('member')
  const dowLabels = useMemo(() => getDowLabels(locale), [locale])
  const byDate = useMemo(() => groupLogsByDate(logs), [logs])
  const grid = useMemo(() => buildCalendarGrid(month), [month])
  const today = todayKey()

  return (
    <Card as="article" variant="compact" className="p-5">
      {/* Month navigation */}
      <HStack as="header" justify="between" className="mb-4">
        <Button
          variant="icon"
          size="sm"
          onClick={onPrevMonth}
          aria-label={t('attendance.prevMonth')}
        >
          <ChevronLeft size={16} />
        </Button>
        <Heading level={2} size="sm" className="capitalize">
          {fmtMonthYear(month, locale)}
        </Heading>
        <Button
          variant="icon"
          size="sm"
          onClick={onNextMonth}
          aria-label={t('attendance.nextMonth')}
        >
          <ChevronRight size={16} />
        </Button>
      </HStack>

      {/* DOW header */}
      <Grid cols={7} className="mb-1">
        {dowLabels.map((d) => (
          <Text
            key={d}
            variant="caption"
            weight="bold"
            tone="muted"
            className="py-1 text-center text-[11px] uppercase tracking-wider block"
          >
            {d}
          </Text>
        ))}
      </Grid>

      {/* Calendar grid */}
      <VStack gap={0} className="space-y-0.5">
        {grid.map((row, ri) => (
          <Grid key={`cal-row-${fmtMonthYear(month, locale)}-${ri}`} cols={7}>
            {row.map((cell, ci) => {
              const isToday = cell.key === today
              const cellLogs = cell.key ? (byDate.get(cell.key) ?? []) : []
              return (
                <Box
                  key={cell.key ? `cell-${cell.key}` : `empty-${ri}-${ci}`}
                  className={cn(
                    'relative min-h-17 rounded-[10px] border p-1 transition-all',
                    isToday
                      ? 'border-line-accent-subtle bg-action-accent-soft'
                      : 'border-line-subtle bg-surface-sunken'
                  )}
                >
                  {cell.date && (
                    <>
                      <Text
                        as="span"
                        weight="bold"
                        size="xs"
                        className={cn(
                          'flex h-6 w-6 items-center justify-center rounded-full',
                          isToday
                            ? 'bg-action-accent text-status-success-on-solid'
                            : 'text-fg-secondary'
                        )}
                      >
                        {cell.date.getDate()}
                      </Text>
                      <VStack gap={0} className="mt-0.5 space-y-0.5">
                        {cellLogs.map((log) => (
                          <AttendanceCalendarItem
                            key={log.attendanceId}
                            log={log}
                            locale={locale}
                            align={ci >= 4 ? 'right' : 'left'}
                          />
                        ))}
                      </VStack>
                    </>
                  )}
                </Box>
              )
            })}
          </Grid>
        ))}
      </VStack>
    </Card>
  )
}

export interface CalendarSectionContentProps {
  loading: boolean
  error: string | null
  logs: AttendanceLog[]
  month: Date
  locale: string
  onPrevMonth: () => void
  onNextMonth: () => void
  onRetry: () => void
}

export function CalendarSectionContent({
  loading,
  error,
  logs,
  month,
  locale,
  onPrevMonth,
  onNextMonth,
  onRetry,
}: Readonly<CalendarSectionContentProps>) {
  if (loading) {
    return <PageSkeleton rows={5} />
  }

  if (error) {
    return <PageErrorState message={error} onRetry={onRetry} />
  }

  return (
    <AttendanceCalendarView
      logs={logs}
      month={month}
      locale={locale}
      onPrevMonth={onPrevMonth}
      onNextMonth={onNextMonth}
    />
  )
}
