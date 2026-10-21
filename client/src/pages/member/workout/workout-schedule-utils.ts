import type { TFunction } from 'i18next'

export function fmtTime(iso: string, locale: string): string {
  return new Date(iso).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })
}

export function fmtDatetime(iso: string, locale: string): string {
  return new Date(iso).toLocaleDateString(locale, {
    weekday: 'long',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function fmtDateShort(iso: string, locale: string): string {
  return new Date(iso).toLocaleDateString(locale, {
    weekday: 'short',
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function fmtMonthYear(d: Date, locale: string): string {
  return d.toLocaleDateString(locale, { month: 'long', year: 'numeric' })
}

export function fmtSelectedDate(d: Date, locale: string): string {
  return d.toLocaleDateString(locale, {
    weekday: 'long',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}

export function getDowLabels(locale: string): string[] {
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

export function dateKey(isoOrDate: string | Date): string {
  const d = typeof isoOrDate === 'string' ? new Date(isoOrDate) : isoOrDate
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`
}

export function todayKey(): string {
  const d = new Date()
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`
}

export function getDeepLinkSessionId(searchParams: URLSearchParams): string | null {
  const value = searchParams.get('sessionId')
  return value && /^[1-9]\d*$/.test(value) ? value : null
}

export function daysUntil(iso: string, t: TFunction<'member'>): string {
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

export function getCalendarSessionStyle(status: string): string {
  if (status === 'completed') {
    return 'bg-bg-surface text-fg-muted'
  }
  if (status === 'cancelled') {
    return 'bg-status-warning-subtle text-status-warning-fg'
  }
  return 'bg-status-success-subtle text-status-success-fg'
}

export function getSessionDotColorClass(status: string): string {
  if (status === 'completed') return 'bg-fg-muted'
  if (status === 'cancelled') return 'bg-status-warning-fg'
  return 'bg-action-accent'
}
