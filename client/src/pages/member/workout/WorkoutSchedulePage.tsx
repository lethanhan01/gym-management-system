import { memo, useCallback, useEffect, useMemo, useState } from 'react'
import type { TFunction } from 'i18next'
import { useTranslation } from 'react-i18next'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  CalendarPlus,
  CalendarX,
  ChevronLeft,
  ChevronRight,
  Clock,
  Dumbbell,
  MapPin,
  User,
} from 'lucide-react'
import {
  trainingSessionService,
  type TrainingSession,
  type TrainingSessionDetail,
  type TrainingSessionPlanExercise,
} from '@/services/training-session.service'
import { BookPtSessionModal } from './BookPtSessionModal'
import { CancelPtBookingModal } from './CancelPtBookingModal'
import {
  Alert,
  Button,
  Card,
  Modal,
  Page,
  PageErrorState,
  PageHeader,
  PageSkeleton,
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  TableCaption,
} from '@/components/ui'



import { getApiError } from '@/lib/api-error'

// ── Format helpers ─────────────────────────────────────────────────────────────

function fmtTime(iso: string, locale: string) {
  return new Date(iso).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })
}

function fmtDatetime(iso: string, locale: string) {
  return new Date(iso).toLocaleDateString(locale, {
    weekday: 'long',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function fmtDateShort(iso: string, locale: string) {
  return new Date(iso).toLocaleDateString(locale, {
    weekday: 'short',
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function fmtMonthYear(d: Date, locale: string) {
  return d.toLocaleDateString(locale, { month: 'long', year: 'numeric' })
}

function fmtSelectedDate(d: Date, locale: string) {
  return d.toLocaleDateString(locale, {
    weekday: 'long',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}

function getDowLabels(locale: string): string[] {
  const lang = (locale || '').toLowerCase()
  if (lang.startsWith('vi')) {
    return ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN']
  }
  if (lang.startsWith('ja')) {
    return ['月', '火', '水', '木', '金', '土', '日']
  }
  const base = new Date(2024, 0, 1) // Monday 1 Jan 2024
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(base)
    d.setDate(base.getDate() + i)
    return d.toLocaleDateString(locale, { weekday: 'short' })
  })
}

function dateKey(isoOrDate: string | Date) {
  const d = typeof isoOrDate === 'string' ? new Date(isoOrDate) : isoOrDate
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`
}

function todayKey() {
  const d = new Date()
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`
}

function getDeepLinkSessionId(searchParams: URLSearchParams) {
  const value = searchParams.get('sessionId')
  return value && /^[1-9]\d*$/.test(value) ? value : null
}

function daysUntil(iso: string, t: TFunction<'member'>) {
  const s = new Date(iso)
  const now = new Date()
  now.setHours(0, 0, 0, 0)
  s.setHours(0, 0, 0, 0)
  const diff = Math.ceil((s.getTime() - now.getTime()) / 86400000)
  if (diff === 0) return t('workout.schedule.today')
  if (diff === 1) return t('workout.schedule.tomorrow')
  if (diff < 0) return t('workout.schedule.passed')
  return t('workout.schedule.daysLeft', { count: diff })
}

// ── Session tooltip bubble ─────────────────────────────────────────────────────

function getSessionStatusStyle(status: string) {
  if (status === 'completed') {
    return 'border-border-subtle bg-bg-surface text-fg-muted'
  }
  if (status === 'cancelled') {
    return 'border-status-warning-border bg-status-warning-subtle text-status-warning-fg'
  }
  return 'border-status-success-border bg-status-success-subtle text-status-success-fg'
}

function getCalendarSessionStyle(status: string) {
  if (status === 'completed') {
    return 'bg-bg-surface text-fg-muted'
  }
  if (status === 'cancelled') {
    return 'bg-status-warning-subtle text-status-warning-fg'
  }
  return 'bg-status-success-subtle text-status-success-fg'
}

function SessionTooltip({
  session,
  locale,
  align = 'left',
}: Readonly<{
  session: TrainingSession
  locale: string
  align?: 'left' | 'right'
}>) {
  const { t } = useTranslation('member')
  return (
    <div
      className={`invisible pointer-events-none absolute top-full z-20 mt-1 min-w-[200px] -translate-y-1 rounded-xl border border-border-subtle bg-bg-elevated p-3 opacity-0 shadow-2xl transition-all duration-150 group-hover/tooltip:visible group-hover/tooltip:translate-y-0 group-hover/tooltip:opacity-100 group-focus-within/tooltip:visible group-focus-within/tooltip:translate-y-0 group-focus-within/tooltip:opacity-100 ${
        align === 'right' ? 'right-0' : 'left-0'
      }`}
    >
      <div className="space-y-1.5 text-xs text-fg-secondary">
        <div className="flex items-center gap-1.5">
          <Clock size={11} className="text-action-accent" />
          <span>{fmtDatetime(session.startTime, locale)}</span>
        </div>
        {session.trainerName && (
          <div className="flex items-center gap-1.5">
            <User size={11} className="text-action-accent" />
            <span>{t('workout.schedule.trainerPrefix')} {session.trainerName}</span>
          </div>
        )}
        {session.roomName && (
          <div className="flex items-center gap-1.5">
            <MapPin size={11} className="text-action-accent" />
            <span>{session.roomName}</span>
          </div>
        )}
        <div
          className={`mt-1 inline-flex items-center rounded-md border px-2 py-0.5 text-[10px] font-semibold whitespace-nowrap ${getSessionStatusStyle(
            session.status,
          )}`}
        >
          {t(`workout.schedule.statusLabel.${session.status}`, { defaultValue: session.status })}
        </div>
      </div>
    </div>
  )
}

const CalendarSession = memo(function CalendarSession({
  session,
  locale,
  align,
  onSelect,
}: {
  session: TrainingSession
  locale: string
  align: 'left' | 'right'
  onSelect: (session: TrainingSession) => void
}) {
  return (
    <Button
      variant="plain"
      size="compact"
      type="button"
      className="group/tooltip relative block w-full p-0 text-left"
      onClick={(e) => {
        e.stopPropagation()
        onSelect(session)
      }}
    >
      <div
        className={`flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium transition-opacity hover:opacity-90 ${getCalendarSessionStyle(
          session.status,
        )}`}
      >
        <span className="shrink-0">{fmtTime(session.startTime, locale)}</span>
        <span className="truncate">{session.trainerName ? `· ${session.trainerName}` : ''}</span>
      </div>
      <SessionTooltip session={session} locale={locale} align={align} />
    </Button>
  )
})

function getSessionDotColorClass(status: string): string {
  if (status === 'completed') return 'bg-fg-muted'
  if (status === 'cancelled') return 'bg-status-warning-fg'
  return 'bg-action-accent'
}

const CalendarCell = memo(function CalendarCell({
  cell,
  sessions,
  today,
  selectedKey,
  locale,
  colIndex,
  onSelectDate,
  onSelectSession,
}: {
  cell: { date: Date | null; key: string | null }
  sessions: TrainingSession[]
  today: string
  selectedKey: string
  locale: string
  colIndex: number
  onSelectDate: (date: Date) => void
  onSelectSession: (session: TrainingSession) => void
}) {
  if (!cell.date || !cell.key) {
    return (
      <TableCell className="p-0.5 sm:p-1 align-top">
        <div className="aspect-square p-1 lg:aspect-auto lg:min-h-[76px] pointer-events-none" />
      </TableCell>
    )
  }

  const isToday = cell.key === today
  const isSelected = cell.key === selectedKey
  const dayNum = cell.date.getDate()
  const align = colIndex >= 5 ? 'right' : 'left'
  const dateObj = cell.date

  let cellState = 'border-border-subtle/50 bg-bg-surface/30 hover:border-action-accent/30 hover:bg-action-accent/5'
  if (isSelected) {
    cellState = 'border-action-accent bg-action-accent/10 shadow-[0_0_12px_rgba(6,195,132,0.25)]'
  } else if (isToday) {
    cellState = 'border-action-accent/40 bg-action-accent/5'
  }

  return (
    <TableCell className="p-0.5 sm:p-1 align-top">
      <div
        className={`flex flex-col justify-between aspect-square rounded-[10px] border p-1 transition-all outline-hidden cursor-pointer sm:p-1.5 lg:aspect-auto lg:min-h-[76px] ${cellState}`}
      >
        <Button
          variant="plain"
          size="compact"
          type="button"
          aria-pressed={isSelected}
          onClick={() => onSelectDate(dateObj)}
          className="flex w-full items-center justify-between text-left"
        >
          <span
            className={`flex h-5 w-5 sm:h-6 sm:w-6 items-center justify-center rounded-full text-[11px] sm:text-xs font-bold transition-colors ${
              isToday
                ? 'text-action-accent font-extrabold'
                : 'text-fg-primary'
            }`}
          >
            {dayNum}
          </span>
          {/* Desktop badge count if multiple sessions */}
          {sessions.length > 0 && (
            <span className="hidden text-[10px] font-semibold text-fg-muted lg:inline-block">
              {sessions.length}
            </span>
          )}
        </Button>

        {/* Mobile view: Event Dots */}
        {sessions.length > 0 && (
          <Button
            variant="plain"
            size="compact"
            type="button"
            onClick={() => onSelectDate(dateObj)}
            aria-label={`${sessions.length} sessions`}
            className="flex items-center justify-center gap-1 py-0.5 lg:hidden"
          >
            {sessions.slice(0, 3).map((s) => (
              <span
                key={s.sessionId}
                className={`inline-block h-1.5 w-1.5 rounded-full ${getSessionDotColorClass(s.status)}`}
              />
            ))}
            {sessions.length > 3 && (
              <span className="text-[9px] font-bold text-action-accent">+</span>
            )}
          </Button>
        )}

        {/* Desktop view: Session Badges with tooltips */}
        <div className="hidden space-y-1 mt-1 lg:block">
          {sessions.map((s) => (
            <CalendarSession
              key={s.sessionId}
              session={s}
              locale={locale}
              align={align}
              onSelect={onSelectSession}
            />
          ))}
        </div>
      </div>
    </TableCell>
  )
})

// ── Selected Date Section ──────────────────────────────────────────────────────

function StatusBadge({ status }: Readonly<{ status: string }>) {
  const { t } = useTranslation('member')
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-md border px-2 py-0.5 text-xs font-semibold whitespace-nowrap ${getSessionStatusStyle(
        status,
      )}`}
    >
      {t(`workout.schedule.statusLabel.${status}`, { defaultValue: status })}
    </span>
  )
}

function SelectedDateSection({
  date,
  sessions,
  locale,
  onSelectSession,
}: Readonly<{
  date: Date
  sessions: TrainingSession[]
  locale: string
  onSelectSession: (session: TrainingSession) => void
}>) {
  const { t } = useTranslation('member')

  return (
    <div className="mt-4 rounded-xl border border-border-subtle bg-bg-surface p-3.5 sm:p-4">
      <div className="flex items-center justify-between border-b border-border-subtle/50 pb-2.5">
        <p className="text-xs font-bold text-fg-primary capitalize sm:text-sm">
          {fmtSelectedDate(date, locale)}
        </p>
        <span className="rounded-full bg-bg-elevated px-2 py-0.5 text-[10px] font-semibold text-fg-secondary">
          {t('workout.schedule.sessionCount', { count: sessions.length })}
        </span>
      </div>

      <div className="mt-3 space-y-2">
        {sessions.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-1.5 py-4 text-center">
            <CalendarX size={20} className="text-fg-muted" />
            <p className="text-xs text-fg-muted">{t('workout.schedule.noSessionsForDay')}</p>
          </div>
        ) : (
          sessions.map((s) => (
            <Button
              variant="plain"
              size="compact"
              key={s.sessionId}
              type="button"
              onClick={() => onSelectSession(s)}
              className="group flex w-full items-center justify-between gap-3 rounded-xl border border-border-subtle/50 bg-bg-surface/50 p-3 text-left transition-all hover:border-action-accent/30 hover:bg-bg-elevated active:scale-[0.99]"
            >
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-fg-primary">
                    {fmtTime(s.startTime, locale)}
                  </span>
                  <StatusBadge status={s.status} />
                </div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-fg-secondary">
                  {s.trainerName && (
                    <span className="inline-flex items-center gap-1">
                      <User size={12} className="shrink-0 text-action-accent" />
                      <span>{t('workout.schedule.trainerPrefix')} {s.trainerName}</span>
                    </span>
                  )}
                  {s.roomName && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin size={12} className="shrink-0 text-action-accent" />
                      <span>{s.roomName}</span>
                    </span>
                  )}
                </div>
              </div>

              <div className="flex shrink-0 items-center text-fg-muted transition-transform group-hover:translate-x-0.5 group-hover:text-fg-primary">
                <ChevronRight size={18} />
              </div>
            </Button>
          ))
        )}
      </div>
    </div>
  )
}

// ── Calendar view ──────────────────────────────────────────────────────────────

function CalendarView({
  sessions,
  onSelect,
}: Readonly<{
  sessions: TrainingSession[]
  onSelect: (session: TrainingSession) => void
}>) {
  const { t, i18n } = useTranslation('member')
  const locale = i18n.language
  const [month, setMonth] = useState(() => new Date())
  const [selectedDate, setSelectedDate] = useState(() => new Date())
  const dowLabels = useMemo(() => getDowLabels(locale), [locale])

  // Map session list to a Date key dictionary
  const sessionMap = useMemo(() => {
    const map = new Map<string, TrainingSession[]>()
    for (const s of sessions) {
      const k = dateKey(s.startTime)
      const arr = map.get(k) ?? []
      arr.push(s)
      map.set(k, arr)
    }
    return map
  }, [sessions])

  // Build calendar grid (6 rows × 7 cols, Mon-first)
  const grid = useMemo(() => {
    const year = month.getFullYear()
    const mon = month.getMonth()
    const firstDay = new Date(year, mon, 1)
    // Mon=0 … Sun=6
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
  const selectedKey = dateKey(selectedDate)
  const selectedDaySessions = sessionMap.get(selectedKey) ?? []

  function prevMonth() {
    setMonth((m) => new Date(m.getFullYear(), m.getMonth() - 1, 1))
  }
  function nextMonth() {
    setMonth((m) => new Date(m.getFullYear(), m.getMonth() + 1, 1))
  }
  function goToToday() {
    const now = new Date()
    setMonth(now)
    setSelectedDate(now)
  }

  const handleSelectDate = useCallback((date: Date) => {
    setSelectedDate(date)
  }, [])

  return (
    <Card as="article" variant="compact" className="p-3.5 sm:p-5">
      {/* Legend & Header controls */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 text-xs text-fg-muted">
        <div className="flex flex-wrap items-center gap-3 sm:gap-4">
          {[
            { status: 'scheduled', label: t('workout.schedule.legendScheduled') },
            { status: 'completed', label: t('workout.schedule.legendCompleted') },
          ].map(({ status, label }) => (
            <span key={label} className="flex items-center gap-1.5">
              <span
                className={`inline-block h-2.5 w-2.5 rounded-full ${
                  status === 'completed' ? 'bg-fg-muted' : 'bg-action-accent'
                }`}
              />
              {label}
            </span>
          ))}
        </div>
      </div>

      {/* Month navigation & Today jump */}
      <div className="mb-4 flex items-center justify-between gap-2">
        <p className="text-sm font-bold text-fg-primary capitalize sm:text-base">
          {fmtMonthYear(month, locale)}
        </p>
        <div className="flex items-center gap-1.5">
          <Button
            variant="secondary"
            size="sm"
            onClick={goToToday}
            className="text-xs px-2.5 py-1"
          >
            {t('workout.schedule.btnToday')}
          </Button>
          <Button
            variant="icon"
            size="sm"
            onClick={prevMonth}
            aria-label="Previous month"
            leftIcon={<ChevronLeft size={16} />}
          />
          <Button
            variant="icon"
            size="sm"
            onClick={nextMonth}
            aria-label="Next month"
            leftIcon={<ChevronRight size={16} />}
          />
        </div>
      </div>

      {/* Calendar table */}
      <Table className="w-full border-collapse table-fixed">
        <TableCaption className="sr-only">{fmtMonthYear(month, locale)}</TableCaption>
        <TableHeader>
          <TableRow>
            {dowLabels.map((d) => (
              <TableHead
                key={d}
                scope="col"
                className="py-1 text-center text-[11px] sm:text-xs font-bold uppercase tracking-wider text-fg-dim"
              >
                {d}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {grid.map((row, rIdx) => {
            const rowKey = row.find((c) => c.key)?.key ?? `cal-row-${rIdx + 1}`
            return (
              <TableRow key={rowKey}>
                {row.map((cell, cIdx) => (
                  <CalendarCell
                    key={cell.key ?? `cal-pad-${rowKey}-${cIdx}`}
                    cell={cell}
                    sessions={cell.key ? sessionMap.get(cell.key) ?? [] : []}
                    today={today}
                    selectedKey={selectedKey}
                    locale={locale}
                    colIndex={cIdx}
                    onSelectDate={handleSelectDate}
                    onSelectSession={onSelect}
                  />
                ))}
              </TableRow>
            )
          })}
        </TableBody>
      </Table>

      {/* Selected Date Section */}
      <SelectedDateSection
        date={selectedDate}
        sessions={selectedDaySessions}
        locale={locale}
        onSelectSession={onSelect}
      />
    </Card>
  )
}

// ── Sidebar lists ──────────────────────────────────────────────────────────────

function UpcomingRow({
  session,
  onSelect,
}: Readonly<{
  session: TrainingSession
  onSelect: (session: TrainingSession) => void
}>) {
  const { t, i18n } = useTranslation('member')
  const countdown = daysUntil(session.startTime, t)

  return (
    <Button
      variant="plain"
      size="compact"
      type="button"
      className="flex w-full items-center justify-between rounded-xl border border-border-subtle/50 p-3 text-left transition-colors hover:bg-bg-elevated/40"
      onClick={() => onSelect(session)}
    >
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-fg-primary">{fmtDateShort(session.startTime, i18n.language)}</p>
        <div className="mt-0.5 flex flex-wrap gap-2 text-xs text-fg-muted">
          {session.trainerName && (
            <span>{t('workout.schedule.trainerPrefix')} {session.trainerName}</span>
          )}
          {session.roomName && <span>· {session.roomName}</span>}
        </div>
      </div>
      <span className="shrink-0 text-xs font-semibold text-action-accent">{countdown}</span>
    </Button>
  )
}

function PastRow({
  session,
  onSelect,
}: Readonly<{
  session: TrainingSession
  onSelect: (session: TrainingSession) => void
}>) {
  const { t, i18n } = useTranslation('member')

  return (
    <Button
      variant="plain"
      size="compact"
      type="button"
      className="flex w-full items-center justify-between rounded-xl border border-border-subtle/50 p-3 text-left opacity-70 transition-opacity hover:bg-bg-elevated/40 hover:opacity-100"
      onClick={() => onSelect(session)}
    >
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-fg-primary">{fmtDateShort(session.startTime, i18n.language)}</p>
        {session.trainerName && (
          <p className="text-xs text-fg-muted">
            {t('workout.schedule.trainerPrefix')} {session.trainerName}
          </p>
        )}
      </div>
      <StatusBadge status={session.status} />
    </Button>
  )
}

function SessionSidebar({
  upcoming,
  past,
  onSelect,
}: Readonly<{
  upcoming: TrainingSession[]
  past: TrainingSession[]
  onSelect: (session: TrainingSession) => void
}>) {
  const { t, i18n } = useTranslation('member')
  const nextSession = upcoming[0]
  const countdown = nextSession ? daysUntil(nextSession.startTime, t) : null
  const isToday = nextSession ? (() => {
    const s = new Date(nextSession.startTime)
    const now = new Date()
    now.setHours(0, 0, 0, 0)
    s.setHours(0, 0, 0, 0)
    return s.getTime() === now.getTime()
  })() : false
  const upcomingRest = upcoming.slice(1)

  return (
    <div className="space-y-5">
      {/* Next session hero */}
      {nextSession ? (
        <Button
          variant="plain"
          size="compact"
          type="button"
          className="block w-full cursor-pointer rounded-2xl border border-action-accent/25 bg-gradient-to-br from-action-accent/15 to-action-accent/5 p-5 text-left shadow-lg shadow-action-accent/5 transition-all hover:scale-[1.01]"
          onClick={() => onSelect(nextSession)}
        >
          <p className="mb-3 text-[11px] font-bold uppercase tracking-widest text-action-accent">
            {t('workout.schedule.nextSession')}
          </p>
          <div className="flex items-start gap-4">
            <div className="flex h-[72px] w-[72px] shrink-0 items-center justify-center rounded-[14px] border border-action-accent/20 bg-action-accent/10">
              <User size={24} className="text-action-accent" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-base font-bold text-fg-primary">{fmtDatetime(nextSession.startTime, i18n.language)}</p>
              <div className="mt-1.5 flex flex-wrap gap-2 text-xs text-fg-secondary">
                {nextSession.trainerName && (
                  <span className="flex items-center gap-1">
                    <User size={11} className="text-action-accent" />
                    {t('workout.schedule.trainerPrefix')} {nextSession.trainerName}
                  </span>
                )}
                {nextSession.roomName && (
                  <span className="flex items-center gap-1">
                    <MapPin size={11} className="text-action-accent" />
                    {nextSession.roomName}
                  </span>
                )}
              </div>
              <p
                className={`mt-2 text-lg font-bold ${
                  isToday ? 'text-status-success-fg' : 'text-action-accent'
                }`}
              >
                {countdown}
              </p>
            </div>
          </div>
        </Button>
      ) : (
        <Card as="article" variant="compact" className="flex flex-col items-center justify-center gap-3 p-6 text-center">
          <CalendarX size={32} className="text-fg-muted" />
          <p className="text-sm font-medium text-fg-primary">{t('workout.schedule.noUpcoming')}</p>
          <p className="text-xs text-fg-muted">{t('workout.schedule.noUpcomingHint')}</p>
        </Card>
      )}

      {/* Upcoming rest */}
      {upcomingRest.length > 0 && (
        <Card as="section" variant="compact" className="p-5">
          <h2 className="mb-3 text-sm font-bold text-fg-primary">{t('workout.schedule.sectionUpcoming')}</h2>
          <div className="space-y-2">
            {upcomingRest.map((s) => (
              <UpcomingRow key={s.sessionId} session={s} onSelect={onSelect} />
            ))}
          </div>
        </Card>
      )}

      {/* Past */}
      <Card as="section" variant="compact" className="p-5">
        <h2 className="mb-3 text-sm font-bold text-fg-primary">{t('workout.schedule.sectionCompleted')}</h2>
        {past.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-6">
            <CalendarX size={28} className="text-fg-muted" />
            <p className="text-sm text-fg-muted">{t('workout.schedule.noCompleted')}</p>
          </div>
        ) : (
          <div className="space-y-2">
            {past.map((s) => (
              <PastRow key={s.sessionId} session={s} onSelect={onSelect} />
            ))}
          </div>
        )}
      </Card>
    </div>
  )
}

function renderSessionDetailContent({
  loading,
  error,
  session,
  exercises,
  isWithin2Hours,
  t,
  locale,
}: {
  loading: boolean
  error: string | null
  session: TrainingSessionDetail | null
  exercises: TrainingSessionPlanExercise[]
  isWithin2Hours: boolean
  t: TFunction<'member'>
  locale: string
}) {
  if (loading) {
    return <PageSkeleton rows={4} />
  }

  if (error) {
    return <PageErrorState message={error} />
  }

  if (!session) {
    return null
  }

  return (
    <>
      <div className="grid gap-3 text-sm md:grid-cols-2">
        <div className="rounded-xl border border-border-subtle/50 bg-bg-surface/50 p-4">
          <p className="text-xs font-semibold uppercase text-fg-muted">{t('workout.schedule.fieldTime')}</p>
          <p className="mt-1 font-semibold text-fg-primary">{fmtDatetime(session.startTime, locale)}</p>
        </div>
        <div className="rounded-xl border border-border-subtle/50 bg-bg-surface/50 p-4">
          <p className="text-xs font-semibold uppercase text-fg-muted">{t('workout.schedule.fieldStatus')}</p>
          <div className="mt-2">
            <StatusBadge status={session.status} />
          </div>
        </div>
        <div className="rounded-xl border border-border-subtle/50 bg-bg-surface/50 p-4">
          <p className="text-xs font-semibold uppercase text-fg-muted">{t('workout.schedule.fieldTrainer')}</p>
          <p className="mt-1 font-semibold text-fg-primary">{session.trainerName ?? '—'}</p>
        </div>
        <div className="rounded-xl border border-border-subtle/50 bg-bg-surface/50 p-4">
          <p className="text-xs font-semibold uppercase text-fg-muted">{t('workout.schedule.fieldRoom')}</p>
          <p className="mt-1 font-semibold text-fg-primary">{session.roomName ?? '—'}</p>
        </div>
      </div>

      {session.workoutPlan && session.planDay ? (
        <section className="rounded-xl border border-action-accent/15 bg-bg-surface p-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-action-accent/10">
              <Dumbbell size={18} className="text-action-accent" />
            </div>
            <div>
              <p className="font-semibold text-fg-primary">{session.workoutPlan.name}</p>
              <p className="mt-1 text-xs text-fg-muted">
                {t('workout.schedule.dayWeek', { day: session.planDay.dayNumber, week: session.planDay.weekNumber })} ·{' '}
                {exercises.length} {t('workout.myPlan.unitExercises')}
              </p>
              {session.planDay.notes && (
                <p className="mt-2 text-xs text-fg-secondary">{session.planDay.notes}</p>
              )}
            </div>
          </div>
        </section>
      ) : (
        <p className="rounded-xl border border-border-subtle/50 bg-bg-surface/50 p-4 text-sm text-fg-muted">
          {t('workout.schedule.noWorkoutPlan')}
        </p>
      )}

      {exercises.length > 0 && (
        <section className="space-y-2">
          {exercises
            .slice()
            .sort((a, b) => a.orderIndex - b.orderIndex)
            .map((item, index) => {
              const isCardio = item.exercise?.bodyPart?.name.toLowerCase() === 'cardio'
              return (
                <div
                  key={item.planExerciseId}
                  className="flex items-center gap-3 rounded-xl border border-border-subtle/50 bg-bg-surface/50 px-4 py-3"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-action-accent/10 text-xs font-bold text-action-accent">
                    {index + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-fg-primary">
                      {item.exercise?.name ?? t('workout.session.defaultExerciseName')}
                    </p>
                    <p className="mt-0.5 text-xs text-fg-muted">
                      {item.targetSets} sets ·{' '}
                      {isCardio
                        ? `${item.targetDurationSec ?? 0} ${t('workout.schedule.unitSeconds')}`
                        : `${item.targetReps ?? 0} reps`}
                      {item.targetWeightKg ? ` · ${Number(item.targetWeightKg)} kg` : ''}
                    </p>
                  </div>
                </div>
              )
            })}
        </section>
      )}

      {isWithin2Hours && (
        <Alert
          tone="warning"
          description={t('workout.schedule.booking.lateCancelWarning')}
        />
      )}

      <div className="border-t border-border-subtle/50 pt-4">
        <p className="text-xs text-fg-muted">
          {t('workout.schedule.trainerManages')}
        </p>
      </div>
    </>
  )
}

function SessionDetailModal({
  session,
  loading,
  error,
  onClose,
  onStart,
  onCancel,
}: Readonly<{
  session: TrainingSessionDetail | null
  loading: boolean
  error: string | null
  onClose: () => void
  onStart: (sessionId: string) => void
  onCancel?: (session: TrainingSession) => void
}>) {
  const { t, i18n } = useTranslation('member')
  const exercises = session?.planDay?.exercises ?? []
  const isWithin2Hours =
    session?.status === 'scheduled' && session?.startTime
      ? new Date(session.startTime).getTime() - Date.now() < 2 * 60 * 60 * 1000
      : false

  return (
    <Modal
      open={!!session || loading || !!error}
      onClose={onClose}
      title={t('workout.schedule.modalTitle')}
      size="lg"
      footer={
        session ? (
          <>
            {session.status === 'scheduled' && onCancel && !isWithin2Hours && (
              <Button
                variant="danger"
                onClick={() => onCancel(session)}
              >
                {t('workout.schedule.booking.cancelBtn')}
              </Button>
            )}
            <Button
              variant="primary"
              onClick={() => onStart(session.sessionId)}
            >
              {t('workout.schedule.buttonStart')}
            </Button>
          </>
        ) : undefined
      }
    >
      <div className="space-y-4">
        {session?.planDay?.name && (
          <h3 className="text-base font-bold text-fg-primary -mt-1 mb-2">{session.planDay.name}</h3>
        )}
        {renderSessionDetailContent({
          loading,
          error,
          session,
          exercises,
          isWithin2Hours,
          t,
          locale: i18n.language,
        })}
      </div>
    </Modal>
  )
}

// ── Main page ──────────────────────────────────────────────────────────────────

export default function WorkoutSchedulePage() {
  const { t } = useTranslation('member')
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const deepLinkSessionId = getDeepLinkSessionId(searchParams)
  const [upcoming, setUpcoming] = useState<TrainingSession[]>([])
  const [past, setPast] = useState<TrainingSession[]>([])
  const [all, setAll] = useState<TrainingSession[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null)
  const [sessionDetail, setSessionDetail] = useState<TrainingSessionDetail | null>(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const [detailError, setDetailError] = useState<string | null>(null)

  const [bookModalOpen, setBookModalOpen] = useState(false)
  const [sessionToCancel, setSessionToCancel] = useState<TrainingSession | null>(null)

  const loadSessions = useCallback(() => {
    setLoading(true)
    setError(null)
    const now = new Date()
    Promise.all([
      trainingSessionService.getSessions({ status: 'scheduled', pageSize: 50, sort: 'start_time:asc' }),
      trainingSessionService.getSessions({ status: 'in_progress', pageSize: 20, sort: 'start_time:asc' }),
      trainingSessionService.getSessions({ status: 'completed', pageSize: 30, sort: 'start_time:desc' }),
    ])
      .then(([scheduledRes, inProgressRes, doneRes]) => {
        const activeSessions = [...inProgressRes.data, ...scheduledRes.data].sort(
          (a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
        )
        const upcomingSessions = activeSessions
          .filter((session) => new Date(session.startTime).getTime() > now.getTime())
          .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime())
        setUpcoming(upcomingSessions)
        setPast(doneRes.data)
        setAll([...activeSessions, ...doneRes.data])
      })
      .catch((err) => setError(getApiError(err, t('workout.schedule.errorLoad'))))
      .finally(() => setLoading(false))
  }, [t])

  useEffect(() => {
    loadSessions()
  }, [loadSessions])

  useEffect(() => {
    if (deepLinkSessionId && selectedSessionId !== deepLinkSessionId) {
      setSelectedSessionId(deepLinkSessionId)
    }
  }, [deepLinkSessionId, selectedSessionId])

  useEffect(() => {
    if (searchParams.get('book') === '1') {
      setBookModalOpen(true)
    }
  }, [searchParams])

  const handleCloseBookModal = useCallback(() => {
    setBookModalOpen(false)
    if (!searchParams.has('book')) return

    const next = new URLSearchParams(searchParams)
    next.delete('book')
    setSearchParams(next, { replace: true })
  }, [searchParams, setSearchParams])

  useEffect(() => {
    if (!selectedSessionId) {
      setSessionDetail(null)
      setDetailError(null)
      setDetailLoading(false)
      return
    }

    let active = true
    setDetailLoading(true)
    setDetailError(null)
    trainingSessionService
      .getSession(selectedSessionId)
      .then((session) => {
        if (active) setSessionDetail(session)
      })
      .catch((err) => {
        if (active) setDetailError(getApiError(err, t('workout.schedule.errorLoad')))
      })
      .finally(() => {
        if (active) setDetailLoading(false)
      })

    return () => {
      active = false
    }
  }, [selectedSessionId, t])

  const handleSelectSession = useCallback((session: TrainingSession) => {
    setSelectedSessionId(session.sessionId)
  }, [])

  const handleCloseSession = useCallback(() => {
    setSelectedSessionId(null)
    if (!searchParams.has('sessionId')) return

    const next = new URLSearchParams(searchParams)
    next.delete('sessionId')
    setSearchParams(next, { replace: true })
  }, [searchParams, setSearchParams])

  const handleStartSession = useCallback(
    (sessionId: string) => {
      navigate(`/member/workout/create-session?sessionId=${sessionId}`)
    },
    [navigate],
  )

  if (loading)
    return (
      <Page>
        <PageHeader eyebrow={t('workout.schedule.eyebrow')} title={t('workout.schedule.pageTitle')} />
        <PageSkeleton rows={5} />
      </Page>
    )

  if (error)
    return (
      <Page>
        <PageHeader eyebrow={t('workout.schedule.eyebrow')} title={t('workout.schedule.pageTitle')} />
        <PageErrorState message={error} onRetry={loadSessions} />
      </Page>
    )

  return (
    <Page>
      <PageHeader
        eyebrow={t('workout.schedule.eyebrow')}
        title={t('workout.schedule.pageTitle')}
        description={t('workout.schedule.description')}
        actions={
          <Button
            variant="primary"
            onClick={() => setBookModalOpen(true)}
            className="flex items-center gap-2"
          >
            <CalendarPlus size={16} />
            <span>{t('workout.schedule.booking.btnBook')}</span>
          </Button>
        }
      />
      <main className="grid gap-5 lg:grid-cols-[65fr_35fr]">
        <CalendarView sessions={all} onSelect={handleSelectSession} />
        <SessionSidebar upcoming={upcoming} past={past} onSelect={handleSelectSession} />
      </main>
      {selectedSessionId && (
        <SessionDetailModal
          session={sessionDetail}
          loading={detailLoading}
          error={detailError}
          onClose={handleCloseSession}
          onStart={handleStartSession}
          onCancel={(session) => setSessionToCancel(session)}
        />
      )}
      <BookPtSessionModal
        open={bookModalOpen}
        onClose={handleCloseBookModal}
        onSuccess={() => {
          handleCloseBookModal()
          loadSessions()
        }}
        scheduledCount={upcoming.length}
      />
      <CancelPtBookingModal
        open={!!sessionToCancel}
        session={sessionToCancel}
        onClose={() => setSessionToCancel(null)}
        onSuccess={() => {
          setSelectedSessionId(null)
          loadSessions()
        }}
      />
    </Page>
  )
}

