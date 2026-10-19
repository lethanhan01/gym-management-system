import { memo, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ChevronLeft, ChevronRight, Clock } from 'lucide-react'
import { type AttendanceLog } from '@/services/attendance.service'
import { useAttendanceLogsQuery } from '@/hooks/queries/useAttendanceLogsQuery'
import {
  Badge,
  Box,
  Button,
  Card,
  DatePickerInput,
  Grid,
  Heading,
  HStack,
  Page,
  PageEmptyState,
  PageErrorState,
  PageHeader,
  PageSkeleton,
  Skeleton,
  Text,
  VStack,
  type BadgeTone,
} from '@/components/ui'
import { getApiError } from '@/lib/api-error'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/stores/authStore'

// ── Format helpers ─────────────────────────────────────────────────────────────

function toISODate(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function fmtTime(iso: string, locale: string) {
  return new Date(iso).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })
}

function fmtDateShort(iso: string, locale: string) {
  return new Date(iso).toLocaleDateString(locale, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function fmtMonthYear(d: Date, locale: string) {
  return d.toLocaleDateString(locale, { month: 'long', year: 'numeric' })
}

function getDowLabels(locale: string): string[] {
  const base = new Date(2024, 0, 1) // Monday 1 Jan 2024
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(base)
    d.setDate(base.getDate() + i)
    return d.toLocaleDateString(locale, { weekday: 'short' })
  })
}

function dateKey(iso: string) {
  const d = new Date(iso)
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`
}

function todayKey() {
  const d = new Date()
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`
}

// ── Attendance tooltip ─────────────────────────────────────────────────────────

function AttendanceTooltip({
  log,
  locale,
  align = 'left',
}: Readonly<{
  log: AttendanceLog
  locale: string
  align?: 'left' | 'right'
}>) {
  return (
    <Box
      className={cn(
        'pointer-events-none absolute top-full z-30 mt-1 min-w-[140px] rounded-xl border border-status-success-border bg-surface-elevated p-3 shadow-2xl opacity-0 invisible -translate-y-1 transition-all duration-150 group-hover:opacity-100 group-hover:visible group-hover:translate-y-0 group-focus-within:opacity-100 group-focus-within:visible group-focus-within:translate-y-0',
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

// ── Calendar view ──────────────────────────────────────────────────────────────

function AttendanceCalendarView({
  logs,
  month,
  locale,
  onPrevMonth,
  onNextMonth,
}: Readonly<{
  logs: AttendanceLog[]
  month: Date
  locale: string
  onPrevMonth: () => void
  onNextMonth: () => void
}>) {
  const dowLabels = useMemo(() => getDowLabels(locale), [locale])
  const byDate = useMemo(() => {
    const map = new Map<string, AttendanceLog[]>()
    for (const log of logs) {
      const k = dateKey(log.startTime)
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
    <Card as="article" variant="compact" className="p-5">
      {/* Month navigation */}
      <HStack as="header" justify="between" className="mb-4">
        <Button
          variant="icon"
          size="sm"
          onClick={onPrevMonth}
          aria-label="Previous month"
        >
          <ChevronLeft size={16} />
        </Button>
        <Heading level={2} size="sm" className="capitalize">{fmtMonthYear(month, locale)}</Heading>
        <Button
          variant="icon"
          size="sm"
          onClick={onNextMonth}
          aria-label="Next month"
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

      {/* Weeks */}
      <VStack gap={0} className="space-y-0.5">
        {grid.map((row, ri) => (
          <Grid key={`cal-row-${fmtMonthYear(month, locale)}-${ri}`} cols={7}>
            {row.map((cell, ci) => {
              const isToday = cell.key === today
              const cellLogs = cell.key ? (byDate.get(cell.key) ?? []) : []
              return (
                <Box
                  key={cell.key ? `cell-${cell.key}` : `empty-${ri}-${ci}`}
                  className={`relative min-h-[68px] rounded-[10px] border p-1 transition-all ${
                    isToday
                      ? 'border-line-accent-subtle bg-action-accent-soft'
                      : 'border-line-subtle bg-surface-sunken'
                  }`}
                >
                  {cell.date && (
                    <>
                      <Text
                        as="span"
                        weight="bold"
                        size="xs"
                        className={`flex h-6 w-6 items-center justify-center rounded-full ${
                          isToday
                            ? 'bg-action-accent text-status-success-on-solid'
                            : 'text-fg-secondary'
                        }`}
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

interface AttendanceListContentProps {
  loading: boolean
  error: string | null
  logs: AttendanceLog[]
  locale: string
  noDataTitle: string
  methodLabels: Record<string, { label: string; tone: BadgeTone }>
}

function AttendanceListContent({
  loading,
  error,
  logs,
  locale,
  noDataTitle,
  methodLabels,
}: Readonly<AttendanceListContentProps>) {
  if (loading) {
    return (
      <VStack gap={2}>
        {['sk-1', 'sk-2', 'sk-3', 'sk-4'].map((id) => (
          <Skeleton key={id} height={56} rounded="xl" />
        ))}
      </VStack>
    )
  }

  if (error) {
    return (
      <VStack align="center" gap={2} className="py-6">
        <Text size="sm" tone="muted" className="text-center">{error}</Text>
      </VStack>
    )
  }

  if (logs.length === 0) {
    return <PageEmptyState title={noDataTitle} />
  }

  return (
    <VStack gap={2}>
      {logs.map((log) => {
        const method = methodLabels[log.method] ?? { label: log.method, tone: 'neutral' as BadgeTone }
        return (
          <HStack
            key={log.attendanceId}
            justify="between"
            gap={3}
            className="rounded-xl px-4 py-3 border border-line-subtle/50 bg-surface-card w-full"
          >
            <HStack gap={3}>
              <Clock size={14} className="text-action-accent shrink-0" />
              <VStack gap={0}>
                <Text size="sm" weight="semibold" tone="default">
                  {fmtDateShort(log.startTime, locale)}
                </Text>
                <Text size="xs" tone="muted" className="mt-0.5">
                  {fmtTime(log.startTime, locale)}
                  {log.endTime ? ` → ${fmtTime(log.endTime, locale)}` : ''}
                </Text>
              </VStack>
            </HStack>
            <Badge tone={method.tone}>
              {method.label}
            </Badge>
          </HStack>
        )
      })}
    </VStack>
  )
}

function AttendanceListSidebar({
  logs,
  from,
  to,
  onFromChange,
  onToChange,
  loading,
  error,
}: Readonly<{
  logs: AttendanceLog[]
  from: string
  to: string
  onFromChange: (v: string) => void
  onToChange: (v: string) => void
  loading: boolean
  error: string | null
}>) {
  const { t, i18n } = useTranslation('member')
  const locale = i18n.language
  const METHOD_LABEL: Record<string, { label: string; tone: BadgeTone }> = {
    realtime: { label: t('attendance.methodLabel.realtime'), tone: 'info' },
    manual: { label: t('attendance.methodLabel.manual'), tone: 'warning' },
    qr: { label: t('attendance.methodLabel.qr'), tone: 'neutral' },
  }
  return (
    <aside className="space-y-5">
      <Card as="article" variant="compact" className="p-5">
        {/* Date range pickers */}
        <HStack gap={2} align="center" className="mb-4 px-1">
          <Box className="flex-1 min-w-0">
            <DatePickerInput
              value={from}
              onChange={onFromChange}
              placeholder={t('attendance.fromDate')}
              aria-label={t('attendance.fromDate')}
            />
          </Box>
          <Text size="xs" tone="muted" className="shrink-0 px-1">{t('attendance.dateSeparator')}</Text>
          <Box className="flex-1 min-w-0">
            <DatePickerInput
              value={to}
              onChange={onToChange}
              placeholder={t('attendance.toDate')}
              aria-label={t('attendance.toDate')}
            />
          </Box>
        </HStack>

        <Heading level={2} size="sm" className="mb-3">{t('attendance.sidebarTitle')}</Heading>

        <AttendanceListContent
          loading={loading}
          error={error}
          logs={logs}
          locale={locale}
          noDataTitle={t('attendance.noData')}
          methodLabels={METHOD_LABEL}
        />
      </Card>
    </aside>
  )
}

// ── Main page ──────────────────────────────────────────────────────────────────

interface CalendarSectionContentProps {
  loading: boolean
  error: string | null
  logs: AttendanceLog[]
  month: Date
  locale: string
  onPrevMonth: () => void
  onNextMonth: () => void
  onRetry: () => void
}

function CalendarSectionContent({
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

export default function AttendancePage() {
  const { t, i18n } = useTranslation('member')
  const memberId = useAuthStore((s) => s.user?.memberId) ?? ''

  const [calMonth, setCalMonth] = useState(() => {
    const d = new Date()
    d.setDate(1)
    d.setHours(0, 0, 0, 0)
    return d
  })
  const fromISO = toISODate(new Date(calMonth.getFullYear(), calMonth.getMonth(), 1))
  const toISO = toISODate(new Date(calMonth.getFullYear(), calMonth.getMonth() + 1, 0))

  const {
    data: calLogsData,
    isLoading: calLoading,
    error: calErrorObj,
    refetch: refetchCalLogs,
  } = useAttendanceLogsQuery({
    memberId,
    from: fromISO,
    to: toISO,
    pageSize: 100,
  })
  const calLogs = calLogsData?.data ?? []
  const calError = calErrorObj ? getApiError(calErrorObj, t('attendance.errorCalendar')) : null

  const [from, setFrom] = useState(() => {
    const d = new Date()
    d.setDate(1)
    return toISODate(d)
  })
  const [to, setTo] = useState(() => toISODate(new Date()))

  const {
    data: listLogsData,
    isLoading: listLoading,
    error: listErrorObj,
  } = useAttendanceLogsQuery({
    memberId,
    from,
    to,
    pageSize: 100,
  })
  const listLogs = useMemo(() => {
    const raw = listLogsData?.data ?? []
    return [...raw].sort(
      (a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime()
    )
  }, [listLogsData?.data])
  const listError = listErrorObj ? getApiError(listErrorObj, t('attendance.errorList')) : null

  function prevMonth() {
    setCalMonth((m) => new Date(m.getFullYear(), m.getMonth() - 1, 1))
  }
  function nextMonth() {
    setCalMonth((m) => new Date(m.getFullYear(), m.getMonth() + 1, 1))
  }

  const METHOD_LABEL_MOBILE: Record<string, { label: string; tone: BadgeTone }> = {
    realtime: { label: t('attendance.methodLabel.realtime'), tone: 'info' },
    manual: { label: t('attendance.methodLabel.manual'), tone: 'warning' },
    qr: { label: t('attendance.methodLabel.qr'), tone: 'neutral' },
  }

  return (
    <Page>
      <PageHeader
        eyebrow={t('attendance.eyebrow')}
        title={t('attendance.title')}
        description={t('attendance.description')}
      />

      {/* Desktop: calendar + sidebar nằm ngang */}
      <main className="hidden lg:grid gap-5 lg:grid-cols-[65fr_35fr]">
        <section aria-label="Calendar View">
          <CalendarSectionContent
            loading={calLoading}
            error={calError}
            logs={calLogs}
            month={calMonth}
            locale={i18n.language}
            onPrevMonth={prevMonth}
            onNextMonth={nextMonth}
            onRetry={() => refetchCalLogs()}
          />
        </section>
        <AttendanceListSidebar
          logs={listLogs}
          from={from}
          to={to}
          onFromChange={setFrom}
          onToChange={setTo}
          loading={listLoading}
          error={listError}
        />
      </main>

      {/* Mobile: calendar stack trên, card list stack dưới */}
      <main className="lg:hidden space-y-5">
        <section aria-label="Calendar View">
          <CalendarSectionContent
            loading={calLoading}
            error={calError}
            logs={calLogs}
            month={calMonth}
            locale={i18n.language}
            onPrevMonth={prevMonth}
            onNextMonth={nextMonth}
            onRetry={() => refetchCalLogs()}
          />
        </section>

        {/* Mobile: card list — cùng tháng với calendar, tự cập nhật khi navigate tháng */}
        {!calLoading && !calError && (
          <section aria-label="Attendance List">
            {calLogs.length === 0 ? (
              <PageEmptyState
                title={t('attendance.noData')}
              />
            ) : (
              <VStack gap={2}>
                {[...calLogs]
                  .sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime())
                  .map((log) => {
                    const method = METHOD_LABEL_MOBILE[log.method] ?? { label: log.method, tone: 'neutral' as BadgeTone }
                    return (
                      <Card
                        as="article"
                        key={log.attendanceId}
                        variant="compact"
                        className="rounded-xl px-4 py-3 border border-line-subtle/50 bg-surface-card"
                      >
                        <HStack justify="between" gap={3} className="w-full">
                          <HStack gap={3}>
                            <Clock size={14} className="text-action-accent shrink-0" />
                            <VStack gap={0}>
                              <Text size="sm" weight="semibold" tone="default">
                                {fmtDateShort(log.startTime, i18n.language)}
                              </Text>
                              <Text size="xs" tone="muted" className="mt-0.5">
                                {fmtTime(log.startTime, i18n.language)}
                                {log.endTime ? ` → ${fmtTime(log.endTime, i18n.language)}` : ''}
                              </Text>
                            </VStack>
                          </HStack>
                          <Badge tone={method.tone}>
                            {method.label}
                          </Badge>
                        </HStack>
                      </Card>
                    )
                  })}
              </VStack>
            )}
          </section>
        )}
      </main>
    </Page>
  )
}

