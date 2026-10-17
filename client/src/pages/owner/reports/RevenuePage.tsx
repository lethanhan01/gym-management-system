import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  UserPlus,
  RefreshCw,
  Info,
} from 'lucide-react'
import type { TFunction } from 'i18next'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui'
import { cn } from '@/lib/utils'
import { getApiError } from '@/lib/api-error'
import { formatVnd, formatVndCompact } from '@/lib/currency'
import { todayInput } from '@/lib/date'
import {
  reportService,
  type RevenueBreakdown,
  type RenewalData,
  type TopPackageItem,
} from '@/services/report.service'
import {
  OwnerEmptyState,
  OwnerErrorState,
  OwnerPage,
  OwnerPageHeader,
  OwnerSkeleton,
  OwnerSelect,
  OwnerStatCard,
} from '@/components/OwnerUI'

type FilterMode = 'week' | 'month' | 'quarter' | 'custom'

const _now = new Date()
const CURRENT_YEAR = _now.getFullYear()
const CURRENT_MONTH = _now.getMonth() + 1
const CURRENT_QUARTER = Math.ceil(CURRENT_MONTH / 3)

function getCurrentISOWeek(d: Date): number {
  const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()))
  const day = date.getUTCDay() || 7
  date.setUTCDate(date.getUTCDate() + 4 - day)
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1))
  return Math.ceil(((date.getTime() - yearStart.getTime()) / 86400000 + 1) / 7)
}

const CURRENT_WEEK = getCurrentISOWeek(_now)
const YEARS = Array.from({ length: CURRENT_YEAR - 2019 }, (_, i) => 2020 + i)
const WEEKS = Array.from({ length: 53 }, (_, i) => i + 1)

const DOW_HEADERS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN']

function pad(n: number) {
  return String(n).padStart(2, '0')
}

// Capped at today (for API calls)
function getWeekRange(year: number, week: number): { from: string; to: string } {
  const jan4 = new Date(Date.UTC(year, 0, 4))
  const dow = jan4.getUTCDay() || 7
  const monday = new Date(jan4)
  monday.setUTCDate(jan4.getUTCDate() - (dow - 1))
  const weekStart = new Date(monday)
  weekStart.setUTCDate(monday.getUTCDate() + (week - 1) * 7)
  const weekEnd = new Date(weekStart)
  weekEnd.setUTCDate(weekStart.getUTCDate() + 6)
  const fmt = (d: Date) => d.toISOString().slice(0, 10)
  const today = fmt(new Date())
  return { from: fmt(weekStart), to: fmt(weekEnd) > today ? today : fmt(weekEnd) }
}

// Full Mon–Sun (for display – future days shown as empty)
function getFullWeekRange(year: number, week: number): { from: string; to: string } {
  const jan4 = new Date(Date.UTC(year, 0, 4))
  const dow = jan4.getUTCDay() || 7
  const monday = new Date(jan4)
  monday.setUTCDate(jan4.getUTCDate() - (dow - 1))
  const weekStart = new Date(monday)
  weekStart.setUTCDate(monday.getUTCDate() + (week - 1) * 7)
  const weekEnd = new Date(weekStart)
  weekEnd.setUTCDate(weekStart.getUTCDate() + 6)
  const fmt = (d: Date) => d.toISOString().slice(0, 10)
  return { from: fmt(weekStart), to: fmt(weekEnd) }
}

function getMonthRange(year: number, month: number): { from: string; to: string } {
  const lastDay = new Date(year, month, 0).getDate()
  return { from: `${year}-${pad(month)}-01`, to: `${year}-${pad(month)}-${pad(lastDay)}` }
}

function getQuarterRange(year: number, quarter: number): { from: string; to: string } {
  const startMonth = (quarter - 1) * 3 + 1
  const endMonth = quarter * 3
  const lastDay = new Date(year, endMonth, 0).getDate()
  return { from: `${year}-${pad(startMonth)}-01`, to: `${year}-${pad(endMonth)}-${pad(lastDay)}` }
}

function getPreviousRange(from: string, to: string): { from: string; to: string } {
  const start = new Date(from)
  const end = new Date(to)
  const diffMs = end.getTime() - start.getTime()
  const prevEnd = new Date(start.getTime() - 86400000)
  const prevStart = new Date(prevEnd.getTime() - diffMs)
  const fmt = (d: Date) => d.toISOString().slice(0, 10)
  return { from: fmt(prevStart), to: fmt(prevEnd) }
}

// Build all dates from `from` to `to` grouped into 7-col ISO weeks (Mon=col0)
function buildWeeks(from: string, to: string): (string | null)[][] {
  const dates: string[] = []
  const cur = new Date(from + 'T00:00:00')
  const end = new Date(to + 'T00:00:00')
  while (cur <= end) {
    dates.push(cur.toISOString().slice(0, 10))
    cur.setDate(cur.getDate() + 1)
  }
  const firstDow = (new Date(from + 'T00:00:00').getDay() + 6) % 7
  const padded: (string | null)[] = [...new Array(firstDow).fill(null), ...dates]
  const weeks: (string | null)[][] = []
  for (let i = 0; i < padded.length; i += 7) {
    const week = padded.slice(i, i + 7)
    while (week.length < 7) week.push(null)
    weeks.push(week)
  }
  return weeks
}

function getCellColor(amount: number, max: number): string {
  if (max === 0 || amount === 0) return 'color-mix(in srgb, var(--color-surface-card) 60%, transparent)'
  const r = amount / max
  if (r < 0.25) return 'color-mix(in srgb, var(--color-action-primary) 18%, transparent)'
  if (r < 0.5) return 'color-mix(in srgb, var(--color-action-primary) 38%, transparent)'
  if (r < 0.75) return 'color-mix(in srgb, var(--color-action-primary) 60%, transparent)'
  return 'color-mix(in srgb, var(--color-action-primary) 82%, transparent)'
}

function formatVndShort(amount: number): string {
  if (amount <= 0) return ''
  if (amount >= 1_000_000) {
    const v = amount / 1_000_000
    return `${v % 1 === 0 ? v.toFixed(0) : v.toFixed(1)}M`
  }
  if (amount >= 1_000) return `${Math.round(amount / 1_000)}K`
  return String(amount)
}

function getRevenueTabLabel(m: FilterMode, t: TFunction<'owner'>): string {
  if (m === 'week') return t('reports.revenue.tabs.week')
  if (m === 'month') return t('reports.revenue.tabs.month')
  if (m === 'quarter') return t('reports.revenue.tabs.quarter')
  return t('reports.revenue.tabs.custom')
}

function getWeekCellBackground(
  date: string | null,
  isFuture: boolean,
  amount: number,
  maxAmount: number
): string {
  if (!date) return 'transparent'
  if (isFuture) return 'color-mix(in srgb, var(--color-surface-card) 30%, transparent)'
  return getCellColor(amount, maxAmount)
}

function getMonthQuarterCellBackground(
  date: string | null,
  isFuture: boolean,
  amount: number,
  maxAmount: number
): string {
  if (!date) return 'transparent'
  if (isFuture) return 'color-mix(in srgb, var(--color-surface-card) 20%, transparent)'
  return getCellColor(amount, maxAmount)
}

function renderWeekCellAmount(
  isFuture: boolean,
  hasRevenue: boolean,
  amount: number,
  emptyLabel: string
) {
  if (isFuture) {
    return <span className="text-[10px] text-fg-dim">—</span>
  }
  if (hasRevenue) {
    return (
      <span className="text-xs font-semibold text-action-primary leading-tight text-center">
        {formatVndShort(amount)}
      </span>
    )
  }
  return <span className="text-[10px] text-fg-dim">{emptyLabel}</span>
}

function formatGrowthValue(growth: number | null): string {
  if (growth === null) return '—'
  const sign = growth >= 0 ? '+' : ''
  return `${sign}${growth.toFixed(1)}%`
}

// ─── Tooltip ──────────────────────────────────────────────────────────────────

function GridTooltip({
  x,
  y,
  date,
  amount,
}: Readonly<{
  x: number
  y: number
  date: string
  amount: number
}>) {
  return (
    <div
      className="fixed z-50 rounded-xl border border-line-accent-subtle bg-surface-elevated px-3 py-2 text-sm shadow-xl pointer-events-none"
      style={{ left: x + 14, top: y - 58 }}
    >
      <p className="text-xs text-fg-dim">
        {new Date(date + 'T00:00:00').toLocaleDateString('vi-VN', {
          day: 'numeric',
          month: 'numeric',
          year: 'numeric',
        })}
      </p>
      <p className="font-bold text-action-primary">{formatVnd(amount)}</p>
    </div>
  )
}

// ─── Revenue Day Grid ─────────────────────────────────────────────────────────

function RevenueDayGrid({
  data,
  displayFrom,
  displayTo,
  mode,
  todayStr,
}: Readonly<{
  data: RevenueBreakdown[]
  displayFrom: string
  displayTo: string
  mode: FilterMode
  todayStr: string
}>) {
  const { t } = useTranslation('owner')
  const [tip, setTip] = useState<{ x: number; y: number; date: string; amount: number } | null>(
    null
  )

  const amountMap = useMemo(() => {
    const m = new Map<string, number>()
    for (const r of data) m.set(r.date, Number(r.amount))
    return m
  }, [data])

  const maxAmount = useMemo(
    () => (data.length > 0 ? Math.max(...data.map((r) => Number(r.amount))) : 1),
    [data]
  )

  const weeks = useMemo(() => buildWeeks(displayFrom, displayTo), [displayFrom, displayTo])

  // ── Week: single row, tall cells, header baked in ──────────────────────────
  if (mode === 'week') {
    const days = weeks[0] ?? []
    /* Scroll ngang trên mobile — 7 cột cần tối thiểu ~350px */
    return (
      <div className="overflow-x-auto -mx-1 px-1">
        <div className="grid grid-cols-7 gap-2 min-w-[320px]" onMouseLeave={() => setTip(null)}>
          {days.map((date, di) => {
            const isFuture = date ? date > todayStr : false
            const amount = date ? (amountMap.get(date) ?? 0) : 0
            const d = date ? new Date(date + 'T00:00:00') : null
            const hasRevenue = !isFuture && amount > 0
            return (
              <div
                key={date ? `rev-day-${date}` : `empty-day-${di}`}
                className="rounded-xl flex flex-col items-center justify-center gap-1 min-h-[84px] px-1 py-3 transition-colors"
                style={{
                  backgroundColor: getWeekCellBackground(date, isFuture, amount, maxAmount),
                  border: '1px solid var(--color-line-subtle)',
                }}
                onMouseMove={
                  hasRevenue
                    ? (e) => setTip({ x: e.clientX, y: e.clientY, date: date!, amount })
                    : undefined
                }
              >
                {date && (
                  <>
                    <span className="text-[11px] text-fg-dim font-medium">{DOW_HEADERS[di]}</span>
                    <span className="text-sm font-bold text-fg-primary">
                      {d!.getDate()}/{d!.getMonth() + 1}
                    </span>
                    {renderWeekCellAmount(
                      isFuture,
                      hasRevenue,
                      amount,
                      t('reports.revenue.gridEmpty')
                    )}
                  </>
                )}
              </div>
            )
          })}
          {tip && <GridTooltip {...tip} />}
        </div>
      </div>
    )
  }

  // ── Month / Quarter / Custom: calendar grid ────────────────────────────────
  const isMonth = mode === 'month'
  const cellH = isMonth ? 'min-h-[56px]' : 'min-h-[40px]'
  const dateSize = isMonth ? 'text-xs' : 'text-[10px]'
  const amtSize = isMonth ? 'text-[11px]' : 'text-[10px]'
  const gap = isMonth ? 'gap-1.5' : 'gap-1'

  let prevMonth = -1

  return (
    <div onMouseLeave={() => setTip(null)}>
      {/* Scroll ngang trên mobile — calendar 7 cột cần tối thiểu ~350px */}
      <div className="overflow-x-auto -mx-1 px-1">
      {/* DOW header */}
      <div className={`grid grid-cols-7 ${gap} mb-1 min-w-[300px]`}>
        {DOW_HEADERS.map((h) => (
          <div key={h} className="text-center text-[10px] font-semibold text-fg-dim py-1">
            {h}
          </div>
        ))}
      </div>

      {/* Week rows */}
      <div className="space-y-1 min-w-[300px]">
        {weeks.map((week, wi) => {
          const firstReal = week.find((d) => d !== null)
          const firstRealMonth = firstReal ? new Date(firstReal + 'T00:00:00').getMonth() : -1
          const showMonthLabel = !isMonth && firstReal && firstRealMonth !== prevMonth
          if (showMonthLabel) prevMonth = firstRealMonth

          return (
            <div key={firstReal ? `rev-week-${firstReal}` : `week-${wi}`}>
              {showMonthLabel && firstReal && (
                <p className="text-[10px] font-semibold text-fg-dim pt-2 pb-0.5 pl-0.5">
                  {t('reports.revenue.monthLabel', {
                    month: new Date(firstReal + 'T00:00:00').getMonth() + 1,
                  })}
                </p>
              )}
              <div className={`grid grid-cols-7 ${gap}`}>
                {week.map((date, di) => {
                  const isFuture = date ? date > todayStr : false
                  const amount = date ? (amountMap.get(date) ?? 0) : 0
                  const d = date ? new Date(date + 'T00:00:00') : null
                  const hasRevenue = !isFuture && amount > 0
                  return (
                    <div
                      key={date ? `rev-cell-${date}` : `empty-cell-${wi}-${di}`}
                      className={`rounded-lg ${cellH} flex flex-col items-center justify-center gap-0.5 px-1`}
                      style={{
                        backgroundColor: getMonthQuarterCellBackground(
                          date,
                          isFuture,
                          amount,
                          maxAmount
                        ),
                      }}
                      onMouseMove={
                        hasRevenue
                          ? (e) => setTip({ x: e.clientX, y: e.clientY, date: date!, amount })
                          : undefined
                      }
                    >
                      {date && (
                        <>
                          <span
                            className={`${dateSize} font-medium leading-tight ${
                              isFuture ? 'text-fg-dim opacity-40' : 'text-fg-dim'
                            }`}
                          >
                            {d!.getDate()}
                          </span>
                          {hasRevenue && (
                            <span
                              className={`${amtSize} font-semibold text-fg-primary leading-tight text-center`}
                            >
                              {formatVndShort(amount)}
                            </span>
                          )}
                        </>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>

      </div>{/* end overflow-x-auto */}

      {/* Color legend */}
      <div className="flex items-center gap-1.5 mt-4">
        <span className="text-[10px] text-fg-dim">{t('reports.revenue.legend.less')}</span>
        {[0, 0.18, 0.38, 0.6, 0.82].map((op, i) => (
          <div
            key={i}
            className="w-3 h-3 rounded-[3px]"
            style={{
              backgroundColor:
                op === 0
                  ? 'var(--color-surface-sunken)'
                  : `color-mix(in srgb, var(--color-action-primary) ${Math.round(op * 100)}%, transparent)`,
            }}
          />
        ))}
        <span className="text-[10px] text-fg-dim">{t('reports.revenue.legend.more')}</span>
      </div>

      {tip && <GridTooltip {...tip} />}
    </div>
  )
}

// ─── Main page ────────────────────────────────────────────────────────────────

export default function RevenuePage() {
  const { t, i18n } = useTranslation('owner')

  const MONTH_OPTIONS = [
    { value: 1, label: t('reports.revenue.monthLabel', { month: 1 }) },
    { value: 2, label: t('reports.revenue.monthLabel', { month: 2 }) },
    { value: 3, label: t('reports.revenue.monthLabel', { month: 3 }) },
    { value: 4, label: t('reports.revenue.monthLabel', { month: 4 }) },
    { value: 5, label: t('reports.revenue.monthLabel', { month: 5 }) },
    { value: 6, label: t('reports.revenue.monthLabel', { month: 6 }) },
    { value: 7, label: t('reports.revenue.monthLabel', { month: 7 }) },
    { value: 8, label: t('reports.revenue.monthLabel', { month: 8 }) },
    { value: 9, label: t('reports.revenue.monthLabel', { month: 9 }) },
    { value: 10, label: t('reports.revenue.monthLabel', { month: 10 }) },
    { value: 11, label: t('reports.revenue.monthLabel', { month: 11 }) },
    { value: 12, label: t('reports.revenue.monthLabel', { month: 12 }) },
  ]

  const QUARTER_OPTIONS = [
    { value: 1, label: t('reports.revenue.quarters.q1') },
    { value: 2, label: t('reports.revenue.quarters.q2') },
    { value: 3, label: t('reports.revenue.quarters.q3') },
    { value: 4, label: t('reports.revenue.quarters.q4') },
  ]

  const PAYMENT_METHOD_OPTIONS = [
    { value: '', label: t('reports.revenue.paymentMethod.all') },
    { value: 'cash', label: t('reports.revenue.paymentMethod.cash') },
    { value: 'bank_card', label: t('reports.revenue.paymentMethod.transfer') },
    { value: 'ewallet', label: t('reports.revenue.paymentMethod.card') },
  ]

  const [mode, setMode] = useState<FilterMode>('month')
  const [year, setYear] = useState(CURRENT_YEAR)
  const [week, setWeek] = useState(CURRENT_WEEK)
  const [month, setMonth] = useState(CURRENT_MONTH)
  const [quarter, setQuarter] = useState(CURRENT_QUARTER)
  const [customFrom, setCustomFrom] = useState(
    () => `${_now.getFullYear()}-${pad(_now.getMonth() + 1)}-01`
  )
  const [customTo, setCustomTo] = useState(todayInput)
  const [paymentMethod, setPaymentMethod] = useState('')

  const [data, setData] = useState<RevenueBreakdown[]>([])
  const [prevTotal, setPrevTotal] = useState<string>('0')
  const [renewals, setRenewals] = useState<RenewalData | null>(null)
  const [newMembers, setNewMembers] = useState(0)
  const [topPackages, setTopPackages] = useState<TopPackageItem[]>([])
  const [showAllPackages, setShowAllPackages] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  // Display range: full period for the selected filter (uncapped for week mode)
  const [loadedDisplay, setLoadedDisplay] = useState<{ from: string; to: string } | null>(null)

  const total = useMemo(() => data.reduce((sum, r) => sum + Number(r.amount), 0), [data])
  const growth = useMemo(() => {
    const prev = Number(prevTotal)
    if (prev === 0) return null
    return ((total - prev) / prev) * 100
  }, [total, prevTotal])
  const uniqueDays = useMemo(() => new Set(data.map((r) => r.date)).size, [data])

  const todayStr = todayInput()
  const isPartial = loadedDisplay ? loadedDisplay.to > todayStr : false

  const load = useCallback(
    (from: string, to: string) => {
      // Backend rejects to > today (VN). Cap for API calls.
      const today = todayInput()
      const effectiveTo = to > today ? today : to
      setLoading(true)
      setError(null)
      const prevRange = getPreviousRange(from, effectiveTo)
      const method = paymentMethod || undefined
      Promise.all([
        reportService.getRevenue(from, effectiveTo, method),
        reportService.getRevenue(prevRange.from, prevRange.to, method),
        reportService.getRenewals(from, effectiveTo),
        reportService.getMembers(from, effectiveTo),
        reportService.getTopPackages(from, effectiveTo),
      ])
        .then(([current, prev, renewalResult, memberResult, topPkgResult]) => {
          setData(current.breakdown)
          setPrevTotal(prev.total)
          setRenewals(renewalResult)
          setNewMembers(memberResult.total)
          setTopPackages(topPkgResult)
          setShowAllPackages(false)
        })
        .catch((err) => setError(getApiError(err, t('reports.revenue.loadFailed'))))
        .finally(() => setLoading(false))
    },
    [paymentMethod, t]
  )

  const handleLoad = useCallback(() => {
    if (mode === 'week') {
      const api = getWeekRange(year, week) // capped at today for API
      const disp = getFullWeekRange(year, week) // full Mon–Sun for display
      setLoadedDisplay(disp)
      load(api.from, api.to)
    } else if (mode === 'month') {
      const r = getMonthRange(year, month)
      setLoadedDisplay(r)
      load(r.from, r.to)
    } else if (mode === 'quarter') {
      const r = getQuarterRange(year, quarter)
      setLoadedDisplay(r)
      load(r.from, r.to)
    } else {
      setLoadedDisplay({ from: customFrom, to: customTo })
      load(customFrom, customTo)
    }
  }, [mode, year, week, month, quarter, customFrom, customTo, load])

  useEffect(() => {
    if (mode !== 'custom') handleLoad()
  }, [mode, year, week, month, quarter, handleLoad])

  const isPositive = growth === null || growth >= 0

  function renderChartCard() {
    if (data.length === 0 && !loading) {
      return (
        <OwnerEmptyState
          title={t('reports.revenue.noData')}
          description={t('reports.revenue.tryOtherPeriod')}
        />
      )
    }
    if (!loadedDisplay) return null
    return (
      <div className="rogym-card rogym-card--compact p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h2 className="text-base font-bold text-fg-primary">
            {t('reports.revenue.chartTitle')}
          </h2>
          {isPartial && (
            <div className="flex items-center gap-1.5 rounded-xl bg-status-warning-bg border border-status-warning-border px-3 py-1.5">
              <Info size={13} className="text-status-warning-fg shrink-0" />
              <span className="text-xs text-status-warning-fg">
                {t('reports.revenue.partialNote', {
                  from: new Date(loadedDisplay.from + 'T00:00:00').toLocaleDateString(
                    'vi-VN',
                    { day: 'numeric', month: 'numeric' }
                  ),
                  to: new Date(todayStr + 'T00:00:00').toLocaleDateString('vi-VN', {
                    day: 'numeric',
                    month: 'numeric',
                    year: 'numeric',
                  }),
                })}
              </span>
            </div>
          )}
        </div>
        <RevenueDayGrid
          data={data}
          displayFrom={loadedDisplay.from}
          displayTo={loadedDisplay.to}
          mode={mode}
          todayStr={todayStr}
        />
      </div>
    )
  }

  function renderTopPackages() {
    if (topPackages.length === 0) return null
    return (
      <div className="rogym-card rogym-card--compact p-6 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-base font-bold text-fg-primary">
            {t('reports.revenue.topPackages')}
          </h2>
          {topPackages.length > 3 && (
            <Button
              type="button"
              variant="plain"
              className="text-xs text-fg-dim hover:text-fg-primary transition-colors p-0 h-auto"
              onClick={() => setShowAllPackages((prev) => !prev)}
            >
              {showAllPackages
                ? t('reports.revenue.collapse')
                : t('reports.revenue.showMore', { count: topPackages.length - 3 })}
            </Button>
          )}
        </div>
        <div className="space-y-3">
          {(showAllPackages ? topPackages : topPackages.slice(0, 3)).map((pkg, index) => {
            const maxCount = topPackages[0].count
            const barWidth = maxCount > 0 ? (pkg.count / maxCount) * 100 : 0
            return (
              <div key={pkg.packageId} className="flex items-center gap-4">
                <span className="w-5 shrink-0 text-center text-sm font-bold text-fg-dim">
                  {index + 1}
                </span>
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-semibold text-fg-primary">
                      {pkg.name}
                    </span>
                    <span className="shrink-0 text-xs text-fg-dim">
                      {t('reports.revenue.packageSalesCount', { count: pkg.count })}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex-1 h-1.5 rounded-full bg-surface-sunken overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500 bg-action-primary"
                        style={{
                          width: `${barWidth}%`,
                          opacity:
                            index === 0 ? 1 : 0.5 + 0.15 * (1 - index / topPackages.length),
                        }}
                      />
                    </div>
                    <span className="shrink-0 text-xs text-fg-secondary">
                      {t('reports.revenue.packageDurationPrice', {
                        days: pkg.durationDays,
                        price: formatVnd(Number(pkg.price)),
                      })}
                    </span>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  function renderKpiCards() {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 lg:grid-cols-4">
        <OwnerStatCard
          icon={<DollarSign size={18} />}
          label={t('reports.revenue.kpi.totalRevenue')}
          value={formatVndCompact(total, i18n.language)}
          hint={t('reports.revenue.transactionDays', { count: uniqueDays })}
          accent
        />
        <OwnerStatCard
          icon={<UserPlus size={18} />}
          label={t('reports.revenue.kpi.newMembers')}
          value={String(newMembers)}
          hint={t('reports.revenue.newSubscriptions')}
          accent={false}
        />
        <OwnerStatCard
          icon={<RefreshCw size={18} />}
          label={t('reports.revenue.kpi.renewalRate')}
          value={renewals?.renewalRate != null ? `${renewals.renewalRate.toFixed(1)}%` : '—'}
          hint={
            renewals
              ? t('reports.revenue.renewalHint', {
                  renewed: renewals.renewed,
                  churned: renewals.churned,
                })
              : t('reports.revenue.noDataYet')
          }
          accent={false}
        />
        <OwnerStatCard
          icon={
            <span className={!isPositive ? 'text-status-danger-fg' : ''}>
              {isPositive ? <TrendingUp size={18} /> : <TrendingDown size={18} />}
            </span>
          }
          label={t('reports.revenue.kpi.vsLastPeriod')}
          value={formatGrowthValue(growth)}
          hint={t('reports.revenue.prevPeriod', {
            amount: formatVndCompact(Number(prevTotal), i18n.language),
          })}
          accent={isPositive}
        />
      </div>
    )
  }

  function renderContent() {
    if (loading && data.length === 0) {
      return <OwnerSkeleton rows={4} />
    }
    if (error) {
      return <OwnerErrorState message={error} onRetry={handleLoad} />
    }
    return (
      <>
        {renderKpiCards()}
        {renderChartCard()}
        {renderTopPackages()}
      </>
    )
  }

  return (
    <OwnerPage>
      <OwnerPageHeader
        eyebrow={t('reports.revenue.eyebrow')}
        title={t('reports.revenue.title')}
        description={t('reports.revenue.subtitle')}
      />

      {/* Bộ lọc */}
      <div className="rogym-card rogym-card--compact space-y-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-1 rounded-xl bg-surface-sunken p-1">
            {(['week', 'month', 'quarter', 'custom'] as FilterMode[]).map((m) => (
              <Button
                key={m}
                variant="plain"
                type="button"
                onClick={() => {
                  if (m === 'custom') setData([])
                  setMode(m)
                }}
                aria-pressed={mode === m}
                className={cn(
                  'rounded-lg px-3 py-1.5 text-xs sm:px-4 sm:text-sm font-medium transition-colors whitespace-nowrap border',
                  mode === m
                    ? 'border-status-success-border bg-status-success-bg text-action-primary'
                    : 'border-line-subtle bg-transparent text-fg-secondary'
                )}
              >
                {getRevenueTabLabel(m, t)}
              </Button>
            ))}
          </div>
          <OwnerSelect
            value={paymentMethod}
            onValueChange={setPaymentMethod}
            ariaLabel={t('reports.revenue.filter.method')}
          >
            {PAYMENT_METHOD_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </OwnerSelect>
        </div>

        <div className="flex flex-wrap items-end gap-4">
          {(mode === 'week' || mode === 'month' || mode === 'quarter') && (
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-fg-dim">
                {t('reports.revenue.filter.year')}
              </label>
              <OwnerSelect
                value={String(year)}
                onValueChange={(v) => setYear(Number(v))}
                ariaLabel={t('reports.revenue.filter.year')}
              >
                {YEARS.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </OwnerSelect>
            </div>
          )}

          {mode === 'week' && (
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-fg-dim">
                {t('reports.revenue.filter.week')}
              </label>
              <OwnerSelect
                value={String(week)}
                onValueChange={(v) => setWeek(Number(v))}
                ariaLabel={t('reports.revenue.filter.week')}
              >
                {WEEKS.map((w) => (
                  <option key={w} value={w}>
                    {t('reports.revenue.filter.week')} {w}
                  </option>
                ))}
              </OwnerSelect>
            </div>
          )}

          {mode === 'month' && (
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-fg-dim">
                {t('reports.revenue.filter.month')}
              </label>
              <OwnerSelect
                value={String(month)}
                onValueChange={(v) => setMonth(Number(v))}
                ariaLabel={t('reports.revenue.filter.month')}
              >
                {MONTH_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </OwnerSelect>
            </div>
          )}

          {mode === 'quarter' && (
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-fg-dim">
                {t('reports.revenue.filter.quarter')}
              </label>
              <OwnerSelect
                value={String(quarter)}
                onValueChange={(v) => setQuarter(Number(v))}
                ariaLabel={t('reports.revenue.filter.quarter')}
              >
                {QUARTER_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </OwnerSelect>
            </div>
          )}

          {mode === 'custom' && (
            <>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-fg-dim">
                  {t('reports.revenue.filter.from')}
                </label>
                <input
                  type="date"
                  value={customFrom}
                  max={customTo}
                  onChange={(e) => setCustomFrom(e.target.value)}
                  className="rogym-input"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-fg-dim">
                  {t('reports.revenue.filter.to')}
                </label>
                <input
                  type="date"
                  value={customTo}
                  min={customFrom}
                  onChange={(e) => setCustomTo(e.target.value)}
                  className="rogym-input"
                />
              </div>
              <Button
                variant="primary"
                className="self-end"
                onClick={handleLoad}
                loading={loading}
              >
                {t('reports.revenue.viewReport')}
              </Button>
            </>
          )}
        </div>
      </div>

      {renderContent()}
    </OwnerPage>
  )
}
