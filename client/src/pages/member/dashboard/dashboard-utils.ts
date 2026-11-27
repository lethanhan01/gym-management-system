import type { BadgeTone } from '@/components/ui/data-display'

export function todayYYYYMM() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

export function fmtDate(iso: string, locale: string) {
  return new Date(iso).toLocaleDateString(locale, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}

export function fmtDatetime(iso: string, locale: string) {
  return new Date(iso).toLocaleDateString(locale, {
    weekday: 'short',
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function todayFull(locale: string) {
  return new Date().toLocaleDateString(locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

export const SUB_STATUS_TONE: Record<string, BadgeTone> = {
  active: 'success',
  pending: 'warning',
  expired: 'danger',
  cancelled: 'neutral',
}

export const SESSION_STATUS_TONE: Record<string, BadgeTone> = {
  scheduled: 'info',
  in_progress: 'warning',
  completed: 'success',
  cancelled: 'danger',
}

export const FEEDBACK_TYPE_TONE: Record<string, BadgeTone> = {
  staff: 'accent',
  facility: 'warning',
  equipment: 'warning',
  service: 'info',
}

export const FEEDBACK_STATUS_TONE: Record<string, BadgeTone> = {
  resolved: 'success',
  rejected: 'neutral',
  in_progress: 'warning',
}

export function resolveFeedbackStatusTone(status: string): BadgeTone {
  return FEEDBACK_STATUS_TONE[status] ?? 'info'
}

export const STAT_SKELETON_KEYS = ['stat-0', 'stat-1', 'stat-2', 'stat-3'] as const
