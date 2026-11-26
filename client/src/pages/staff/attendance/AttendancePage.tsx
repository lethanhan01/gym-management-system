import { memo, useCallback, useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { CalendarX, ChevronLeft, ChevronRight, Clock, LogIn, LogOut, Timer } from 'lucide-react'
import staffAttendanceService from '@/services/staffAttendance.service'
import type { StaffAttendanceLog } from '@/types/staff-attendance'
import {
  useStaffAttendanceToday,
  useStaffCheckIn,
  useStaffCheckOut,
} from '@/hooks/queries/useStaffAttendanceQueries'
import { Button } from '@/components/ui/actions'
import { Page, PageErrorState, PageHeader, PageSkeleton } from '@/components/ui/layout'
import { getApiError } from '@/lib/api-error'
import { cn } from '@/utils/cn'

// ── Helpers ────────────────────────────────────────────────────────────────────

function toISODate(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function fmtTime(iso: string) {
  return new Date(iso).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
}

function fmtMonthYear(d: Date) {
  return d.toLocaleDateString('vi-VN', { month: 'long', year: 'numeric' })
}

function dateKey(iso: string) {
  const d = new Date(iso)
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`
}

function todayKey() {
  const d = new Date()
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`
}

// ── Calendar tooltip ────────────────────────────────────────────────────────────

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
    <div
      className={cn(
        'pointer-events-none absolute top-full z-30 mt-1 min-w-[140px] rounded-xl border border-status-success-border bg-surface-elevated p-3 shadow-2xl opacity-0 invisible -translate-y-1 transition-all duration-150 group-hover:opacity-100 group-hover:visible group-hover:translate-y-0 group-focus-within:opacity-100 group-focus-within:visible group-focus-within:translate-y-0',
        align === 'right' ? 'right-0 left-auto' : 'left-0'
      )}
    >
      <div className="text-xs text-fg-secondary">
        <div className="flex items-center gap-1.5">
          <Clock size={11} className="text-action-accent" />
          <span className="text-fg-primary">
            {fmtTime(log.checkIn)}
            {log.checkOut ? ` → ${fmtTime(log.checkOut)}` : ''}
          </span>
        </div>
        {log.durationMinutes !== null && (
          <div className="mt-1 text-[10px] text-fg-muted">
            {fmtDuration(log.durationMinutes)}
          </div>
        )}
      </div>
    </div>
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
    <div className="group relative">
      <div
        className="cursor-default truncate rounded-md bg-surface-card text-fg-muted px-1.5 py-0.5 text-[10px] font-semibold leading-tight"
        data-status="completed"
      >
        {fmtTime(log.checkIn)}
      </div>
      <AttendanceTooltip log={log} align={align} />
    </div>
  )
})

// ── Calendar view ────────────────────────────────────────────────────────────────

const DOW_LABELS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN']

function AttendanceCalendarView({
  logs,
  month,
  onPrevMonth,
  onNextMonth,
  loading,
  error,
  onRetry,
}: Readonly<{
  logs: StaffAttendanceLog[]
  month: Date
  onPrevMonth: () => void
  onNextMonth: () => void
  loading: boolean
  error: string | null
  onRetry: () => void
}>) {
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
    <div className="rogym-card rogym-card--compact p-5">
      <div className="mb-4 flex items-center justify-between">
        <Button
          type="button"
          variant="icon"
          size="compact"
          onClick={onPrevMonth}
          className="h-8 w-8 rounded-full transition-colors hover:bg-surface-card-hover text-fg-muted"
          aria-label="Previous month"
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
          aria-label="Next month"
        >
          <ChevronRight size={16} />
        </Button>
      </div>

      {/* Wrapper scroll ngang cho mobile — calendar 7 cột cần tối thiểu ~350px */}
      <div className="overflow-x-auto -mx-1 px-1">
      <div className="mb-1 grid grid-cols-7 min-w-[320px]">
        {DOW_LABELS.map((d) => (
          <div
            key={d}
            className="py-1 text-center text-[11px] font-bold uppercase tracking-wider text-fg-dim"
          >
            {d}
          </div>
        ))}
      </div>

      {loading ? (
        <PageSkeleton rows={5} />
      ) : error ? (
        <PageErrorState message={error} onRetry={onRetry} />
      ) : (
        <div className="space-y-0.5 min-w-[320px]">
          {grid.map((row, ri) => (
            <div key={`cal-row-${fmtMonthYear(month)}-${ri}`} className="grid grid-cols-7">
              {row.map((cell, ci) => {
                const isToday = cell.key === today
                const cellLogs = cell.key ? (byDate.get(cell.key) ?? []) : []
                return (
                  <div
                    key={cell.key ? `cell-${cell.key}` : `empty-${ri}-${ci}`}
                    className={`relative min-h-[68px] rounded-[10px] border p-1 transition-all ${
                      isToday
                        ? 'border-line-accent-subtle bg-action-accent-soft'
                        : 'border-line-subtle bg-surface-sunken'
                    }`}
                  >
                    {cell.date && (
                      <>
                        <span
                          className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                            isToday
                              ? 'bg-action-accent text-status-success-on-solid'
                              : 'text-fg-secondary'
                          }`}
                        >
                          {cell.date.getDate()}
                        </span>
                        <div className="mt-0.5 space-y-0.5">
                          {cellLogs.map((log) => (
                            <AttendanceCalendarItem
                              key={log.logId}
                              log={log}
                              align={ci >= 4 ? 'right' : 'left'}
                            />
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                )
              })}
            </div>
          ))}
        </div>
      )}

      {!loading && !error && logs.length === 0 && (
        <div className="flex flex-col items-center gap-2 py-6">
          <CalendarX size={28} className="text-fg-dim" />
          <p className="text-sm text-fg-muted">{t('attendance.noLogsThisMonth')}</p>
        </div>
      )}
      </div>{/* end overflow-x-auto */}
    </div>
  )
}

// ── Check-in card ────────────────────────────────────────────────────────────────

function CheckInCard({
  openLog,
  loading,
  onCheckIn,
  onCheckOut,
}: Readonly<{
  openLog: StaffAttendanceLog | null
  loading: boolean
  onCheckIn: () => void
  onCheckOut: () => void
}>) {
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

  return (
    <section className="rogym-card rogym-card--compact p-6 space-y-5">
      <h2 className="text-base font-bold text-fg-primary">{t('attendance.title')}</h2>

      {openLog ? (
        <div className="space-y-4">
          <div className="rounded-xl bg-surface-sunken border border-line-subtle p-4 space-y-2">
            <div className="flex items-center gap-2 text-action-accent">
              <div className="h-2 w-2 rounded-full bg-status-success-solid animate-pulse" />
              <span className="text-sm font-semibold">{t('attendance.working')}</span>
            </div>
            <div className="flex items-center gap-2 text-fg-dim text-sm">
              <LogIn size={14} />
              <span>{t('attendance.checkedInAt', { time: fmtTime(openLog.checkIn) })}</span>
            </div>
            {elapsed && (
              <div className="flex items-center gap-2 text-sm text-fg-primary">
                <Timer size={14} className="text-action-accent" />
                <span className="font-mono font-semibold">{elapsed}</span>
              </div>
            )}
          </div>

          <Button
            type="button"
            variant="danger"
            onClick={onCheckOut}
            disabled={loading}
            loading={loading}
            leftIcon={<LogOut size={16} />}
            className="w-full flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {t('attendance.clockOut')}
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="rounded-xl bg-surface-sunken border border-line-subtle p-4">
            <div className="flex items-center gap-2 text-fg-dim">
              <div className="h-2 w-2 rounded-full bg-line-strong" />
              <span className="text-sm">{t('attendance.notCheckedIn')}</span>
            </div>
          </div>

          <Button
            type="button"
            variant="primary"
            onClick={onCheckIn}
            disabled={loading}
            loading={loading}
            leftIcon={<LogIn size={16} />}
            className="w-full flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {t('attendance.clockIn')}
          </Button>
        </div>
      )}
    </section>
  )
}

// ── Main page ────────────────────────────────────────────────────────────────────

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

      <div className="grid gap-5 lg:grid-cols-[320px_1fr]">
        <CheckInCard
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
      </div>
    </Page>
  )
}
