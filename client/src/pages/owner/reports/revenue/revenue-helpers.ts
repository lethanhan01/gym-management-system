import type { TFunction } from 'i18next'

export type FilterMode = 'week' | 'month' | 'quarter' | 'custom'

const _now = new Date()
export const CURRENT_YEAR = _now.getFullYear()
export const CURRENT_MONTH = _now.getMonth() + 1
export const CURRENT_QUARTER = Math.ceil(CURRENT_MONTH / 3)

export function getCurrentISOWeek(d: Date): number {
  const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()))
  const day = date.getUTCDay() || 7
  date.setUTCDate(date.getUTCDate() + 4 - day)
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1))
  return Math.ceil(((date.getTime() - yearStart.getTime()) / 86400000 + 1) / 7)
}

export const CURRENT_WEEK = getCurrentISOWeek(_now)
export const YEARS = Array.from({ length: CURRENT_YEAR - 2019 }, (_, i) => 2020 + i)
export const WEEKS = Array.from({ length: 53 }, (_, i) => i + 1)
export const DOW_HEADERS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN']

export const LEGEND_SWATCH_CLASSES = [
  'bg-surface-sunken',
  'bg-action-primary/20',
  'bg-action-primary/40',
  'bg-action-primary/60',
  'bg-action-primary',
] as const

export function pad(n: number) {
  return String(n).padStart(2, '0')
}

export function getDefaultCustomFrom(): string {
  return `${_now.getFullYear()}-${pad(_now.getMonth() + 1)}-01`
}

// Capped at today (for API calls)
export function getWeekRange(year: number, week: number): { from: string; to: string } {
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
export function getFullWeekRange(year: number, week: number): { from: string; to: string } {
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

export function getMonthRange(year: number, month: number): { from: string; to: string } {
  const lastDay = new Date(year, month, 0).getDate()
  return { from: `${year}-${pad(month)}-01`, to: `${year}-${pad(month)}-${pad(lastDay)}` }
}

export function getQuarterRange(year: number, quarter: number): { from: string; to: string } {
  const startMonth = (quarter - 1) * 3 + 1
  const endMonth = quarter * 3
  const lastDay = new Date(year, endMonth, 0).getDate()
  return { from: `${year}-${pad(startMonth)}-01`, to: `${year}-${pad(endMonth)}-${pad(lastDay)}` }
}

export function getPreviousRange(from: string, to: string): { from: string; to: string } {
  const start = new Date(from)
  const end = new Date(to)
  const diffMs = end.getTime() - start.getTime()
  const prevEnd = new Date(start.getTime() - 86400000)
  const prevStart = new Date(prevEnd.getTime() - diffMs)
  const fmt = (d: Date) => d.toISOString().slice(0, 10)
  return { from: fmt(prevStart), to: fmt(prevEnd) }
}

// Build all dates from `from` to `to` grouped into 7-col ISO weeks (Mon=col0)
export function buildWeeks(from: string, to: string): (string | null)[][] {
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

export function getCellBgClass(amount: number, max: number): string {
  if (max === 0 || amount === 0) return 'bg-surface-card/60'
  const r = amount / max
  if (r < 0.25) return 'bg-action-primary/20'
  if (r < 0.5) return 'bg-action-primary/40'
  if (r < 0.75) return 'bg-action-primary/60'
  return 'bg-action-primary'
}

export function formatVndShort(amount: number): string {
  if (amount <= 0) return ''
  if (amount >= 1_000_000) {
    const v = amount / 1_000_000
    return `${v % 1 === 0 ? v.toFixed(0) : v.toFixed(1)}M`
  }
  if (amount >= 1_000) return `${Math.round(amount / 1_000)}K`
  return String(amount)
}

export function getRevenueTabLabel(m: FilterMode, t: TFunction<'owner'>): string {
  if (m === 'week') return t('reports.revenue.tabs.week')
  if (m === 'month') return t('reports.revenue.tabs.month')
  if (m === 'quarter') return t('reports.revenue.tabs.quarter')
  return t('reports.revenue.tabs.custom')
}

export function getWeekCellBackgroundClass(
  date: string | null,
  isFuture: boolean,
  amount: number,
  maxAmount: number
): string {
  if (!date) return 'bg-transparent'
  if (isFuture) return 'bg-surface-card/30'
  return getCellBgClass(amount, maxAmount)
}

export function getMonthQuarterCellBackgroundClass(
  date: string | null,
  isFuture: boolean,
  amount: number,
  maxAmount: number
): string {
  if (!date) return 'bg-transparent'
  if (isFuture) return 'bg-surface-card/20'
  return getCellBgClass(amount, maxAmount)
}

export function formatGrowthValue(growth: number | null): string {
  if (growth === null) return '—'
  const sign = growth >= 0 ? '+' : ''
  return `${sign}${growth.toFixed(1)}%`
}

export function formatRenewalRate(rate: number | null | undefined): string {
  if (rate == null || Number.isNaN(rate)) return '—'
  const pct = rate <= 1 ? rate * 100 : rate
  return `${pct.toFixed(1)}%`
}

export function getRevenueCellTextClasses(
  hasRevenue: boolean,
  isFuture: boolean,
  isHighIntensity: boolean
): { label: string; value: string } {
  if (isHighIntensity) {
    return { label: 'text-action-primary-fg', value: 'text-action-primary-fg-strong' }
  }
  if (hasRevenue) {
    return { label: 'text-fg-primary', value: 'text-fg-primary' }
  }
  return {
    label: isFuture ? 'text-fg-muted opacity-80' : 'text-fg-muted',
    value: 'text-fg-primary',
  }
}
