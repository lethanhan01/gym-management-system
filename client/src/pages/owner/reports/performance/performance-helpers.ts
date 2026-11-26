import type { TFunction } from 'i18next'

export type FilterMode = 'month' | 'quarter' | 'custom'
export type MonthPeriod = { year: number; month: number }
export type QuarterPeriod = { year: number; quarter: number }

export function pad(n: number) {
  return String(n).padStart(2, '0')
}

export function getPreviousMonthPeriod(reference: Date): MonthPeriod {
  const currentMonth = reference.getMonth() + 1
  if (currentMonth === 1) return { year: reference.getFullYear() - 1, month: 12 }
  return { year: reference.getFullYear(), month: currentMonth - 1 }
}

export function getPreviousQuarterPeriod(reference: Date): QuarterPeriod {
  const currentQuarter = Math.ceil((reference.getMonth() + 1) / 3)
  if (currentQuarter === 1) return { year: reference.getFullYear() - 1, quarter: 4 }
  return { year: reference.getFullYear(), quarter: currentQuarter - 1 }
}

const _now = new Date()
const CURRENT_YEAR = _now.getFullYear()
export const PREVIOUS_MONTH_PERIOD = getPreviousMonthPeriod(_now)
export const PREVIOUS_QUARTER_PERIOD = getPreviousQuarterPeriod(_now)
const FIRST_REPORT_YEAR = Math.min(2020, PREVIOUS_MONTH_PERIOD.year, PREVIOUS_QUARTER_PERIOD.year)
const LAST_REPORT_YEAR = Math.max(
  CURRENT_YEAR,
  PREVIOUS_MONTH_PERIOD.year,
  PREVIOUS_QUARTER_PERIOD.year
)
export const YEARS = Array.from(
  { length: LAST_REPORT_YEAR - FIRST_REPORT_YEAR + 1 },
  (_, i) => FIRST_REPORT_YEAR + i
)

export function getDefaultCustomFrom(): string {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-01`
}

export function getMonthRange(year: number, month: number): { from: string; to: string } {
  const lastDay = new Date(year, month, 0).getDate()
  return { from: `${year}-${pad(month)}-01`, to: `${year}-${pad(month)}-${pad(lastDay)}` }
}

export function getQuarterRange(year: number, quarter: number): { from: string; to: string } {
  const startMonth = (quarter - 1) * 3 + 1
  const endMonth = quarter * 3
  const lastDay = new Date(year, endMonth, 0).getDate()
  return {
    from: `${year}-${pad(startMonth)}-01`,
    to: `${year}-${pad(endMonth)}-${pad(lastDay)}`,
  }
}

export function minutesToHours(minutes: number): string {
  return (minutes / 60).toFixed(1)
}

export function getPerformanceTabLabel(m: FilterMode, t: TFunction<'owner'>): string {
  if (m === 'month') return t('reports.performance.tabs.month')
  if (m === 'quarter') return t('reports.performance.tabs.quarter')
  return t('reports.performance.tabs.custom')
}
