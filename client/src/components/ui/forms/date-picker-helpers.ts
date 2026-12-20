import { parse, isValid, startOfDay } from 'date-fns'
import { cn } from '@/utils/cn'

export const DEFAULT_FROM_YEAR = 1900
export const DEFAULT_FUTURE_YEARS = 20
export const YEAR_GRID_SIZE = 12

export const PARSE_FORMATS = [
  'yyyy-MM-dd',
  'yyyy/MM/dd',
  'dd/MM/yyyy',
  'd/M/yyyy',
  'dd-MM-yyyy',
  'd-M-yyyy',
  'dd.MM.yyyy',
  'ddMMyyyy',
  'yyyyMMdd',
  'dd/MM/yy',
]

export function tryParseUserInput(text: string): Date | null {
  const trimmed = text.trim()
  if (!trimmed) return null
  for (const fmt of PARSE_FORMATS) {
    const d = parse(trimmed, fmt, new Date())
    if (isValid(d) && d.getFullYear() >= 1900 && d.getFullYear() <= 2100) {
      return d
    }
  }
  return null
}

export function resolveCalendarFromDate(fromDate?: Date, fromYear?: number): Date {
  if (fromDate) return fromDate
  return new Date(fromYear ?? DEFAULT_FROM_YEAR, 0, 1)
}

export function resolveCalendarToDate(
  toDate?: Date,
  toYear?: number,
  fromDate?: Date,
  currentYear = new Date().getFullYear()
): Date {
  if (toDate) return toDate
  if (toYear) return new Date(toYear, 11, 31)
  const baseYear = fromDate
    ? Math.max(currentYear + DEFAULT_FUTURE_YEARS, fromDate.getFullYear() + DEFAULT_FUTURE_YEARS)
    : currentYear + DEFAULT_FUTURE_YEARS
  return new Date(baseYear, 11, 31)
}

export function resolveInitialMonth(
  validSelected?: Date,
  defaultMonth?: Date,
  toDate?: Date
): Date | undefined {
  if (validSelected) return validSelected
  if (defaultMonth) return defaultMonth
  if (toDate && toDate.getTime() < Date.now()) return toDate
  return undefined
}

export function pad(n: number): string {
  return String(n).padStart(2, '0')
}

export function inRange(value: number, min: number, max: number, fallback: number): number {
  return Number.isInteger(value) && value >= min && value <= max ? value : fallback
}

export function getYearPageStart(year: number): number {
  return Math.floor(year / YEAR_GRID_SIZE) * YEAR_GRID_SIZE
}

export function isYearDisabled(year: number, fromDate: Date, toDate: Date): boolean {
  return year < fromDate.getFullYear() || year > toDate.getFullYear()
}

export function isMonthDisabled(
  year: number,
  monthIndex: number,
  fromDate: Date,
  toDate: Date
): boolean {
  const fromY = fromDate.getFullYear()
  const toY = toDate.getFullYear()
  if (year < fromY || year > toY) return true
  if (year === fromY && monthIndex < fromDate.getMonth()) return true
  if (year === toY && monthIndex > toDate.getMonth()) return true
  return false
}

export function clampMonthToRange(
  year: number,
  monthIndex: number,
  fromDate: Date,
  toDate: Date
): Date {
  const clampedYear = Math.min(Math.max(year, fromDate.getFullYear()), toDate.getFullYear())
  let clampedMonth = monthIndex
  if (clampedYear === fromDate.getFullYear() && clampedMonth < fromDate.getMonth()) {
    clampedMonth = fromDate.getMonth()
  }
  if (clampedYear === toDate.getFullYear() && clampedMonth > toDate.getMonth()) {
    clampedMonth = toDate.getMonth()
  }
  return new Date(clampedYear, clampedMonth, 1)
}

export function isDateInRange(date: Date, fromDate: Date, toDate: Date): boolean {
  const target = startOfDay(date).getTime()
  return target >= startOfDay(fromDate).getTime() && target <= startOfDay(toDate).getTime()
}

export const dayPickerClassNames = {
  root: 'rogym-date-picker w-full select-none',
  months: 'flex flex-col',
  month: 'w-full',
  table: 'w-full border-collapse',
  head_row: 'grid grid-cols-7 mb-1',
  head_cell: 'text-fg-muted h-8 flex items-center justify-center text-xs font-medium',
  tbody: 'flex flex-col gap-0.5',
  row: 'grid grid-cols-7',
  cell: 'flex items-center justify-center p-0 text-sm',
  day: cn(
    'inline-flex h-9 w-9 items-center justify-center rounded-lg text-sm font-normal',
    'text-fg-secondary transition-colors cursor-pointer',
    'hover:bg-action-accent-soft hover:text-fg-primary',
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action-accent'
  ),
  day_selected: cn(
    'bg-action-primary text-action-primary-fg font-semibold',
    'hover:bg-action-primary-hover hover:text-action-primary-fg'
  ),
  day_today: 'border border-action-accent text-action-accent font-semibold',
  day_outside: 'text-fg-disabled opacity-40',
  day_disabled: 'text-fg-disabled opacity-35 cursor-not-allowed hover:bg-transparent hover:text-fg-disabled',
  day_hidden: 'invisible',
} as const
