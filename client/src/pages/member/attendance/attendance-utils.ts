import type { TFunction } from 'i18next'
import type { AttendanceLog } from '@/services/attendance.service'
import type { BadgeTone } from '@/components/ui/data-display'

export function toISODate(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function fmtTime(iso: string, locale: string): string {
  return new Date(iso).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })
}

export function fmtDateShort(iso: string, locale: string): string {
  return new Date(iso).toLocaleDateString(locale, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function fmtMonthYear(d: Date, locale: string): string {
  return d.toLocaleDateString(locale, { month: 'long', year: 'numeric' })
}

export function getDowLabels(locale: string): string[] {
  const base = new Date(2024, 0, 1) // Monday 1 Jan 2024
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(base)
    d.setDate(base.getDate() + i)
    return d.toLocaleDateString(locale, { weekday: 'short' })
  })
}

export function dateKey(iso: string): string {
  const d = new Date(iso)
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`
}

export function todayKey(): string {
  const d = new Date()
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`
}

export interface CalendarCell {
  date: Date | null
  key: string | null
}

export function buildCalendarGrid(month: Date): CalendarCell[][] {
  const year = month.getFullYear()
  const mon = month.getMonth()
  const firstDay = new Date(year, mon, 1)
  const startOffset = (firstDay.getDay() + 6) % 7
  const daysInMonth = new Date(year, mon + 1, 0).getDate()
  const cells: CalendarCell[] = []

  for (let i = 0; i < startOffset; i++) {
    cells.push({ date: null, key: null })
  }

  for (let d = 1; d <= daysInMonth; d++) {
    const date = new Date(year, mon, d)
    const key = `${year}-${mon}-${d}`
    cells.push({ date, key })
  }

  while (cells.length % 7 !== 0) {
    cells.push({ date: null, key: null })
  }

  const rows: CalendarCell[][] = []
  for (let i = 0; i < cells.length; i += 7) {
    rows.push(cells.slice(i, i + 7))
  }
  return rows
}

export function groupLogsByDate(logs: AttendanceLog[]): Map<string, AttendanceLog[]> {
  const map = new Map<string, AttendanceLog[]>()
  for (const log of logs) {
    const k = dateKey(log.startTime)
    const arr = map.get(k) ?? []
    arr.push(log)
    map.set(k, arr)
  }
  return map
}

export function getMethodBadgeConfig(t: TFunction<'member'>): Record<string, { label: string; tone: BadgeTone }> {
  return {
    realtime: { label: t('attendance.methodLabel.realtime'), tone: 'info' },
    manual: { label: t('attendance.methodLabel.manual'), tone: 'warning' },
    qr: { label: t('attendance.methodLabel.qr'), tone: 'neutral' },
  }
}
