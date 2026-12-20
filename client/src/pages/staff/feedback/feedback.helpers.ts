import type { TFunction } from 'i18next'
import type { Tone } from '@/lib/variants'

export interface SelectOption {
  value: string
  label: string
}

export function severityTone(severity: string): Tone {
  if (severity === 'high') return 'danger'
  if (severity === 'medium') return 'warning'
  return 'neutral'
}

export function feedbackTypeLabel(type: string, t: TFunction<'staff'>): string {
  if (type === 'staff') return t('feedback.staff', { defaultValue: 'Huấn luyện viên' })
  if (type === 'facility') return t('feedback.facility', { defaultValue: 'Cơ sở vật chất' })
  if (type === 'equipment') return t('feedback.equipment', { defaultValue: 'Thiết bị' })
  return t('feedback.service', { defaultValue: 'Dịch vụ' })
}

export function severityLabel(severity: string, t: TFunction<'staff'>): string {
  if (severity === 'high') return t('feedback.severityHigh')
  if (severity === 'medium') return t('feedback.severityMedium')
  return t('feedback.severityLow')
}

export function getFeedbackStatusOptions(t: TFunction<'staff'>): SelectOption[] {
  return [
    { value: '', label: t('feedback.statusAll') },
    { value: 'open', label: t('feedback.statusOpen') },
    { value: 'in_progress', label: t('feedback.statusInProgress') },
    { value: 'resolved', label: t('feedback.statusResolved') },
    { value: 'rejected', label: t('feedback.statusRejected') },
  ]
}

export function getFeedbackTypeOptions(t: TFunction<'staff'>): SelectOption[] {
  return [
    { value: '', label: t('feedback.typeAll') },
    { value: 'staff', label: t('feedback.staff') },
    { value: 'facility', label: t('feedback.facility', { defaultValue: 'Cơ sở vật chất' }) },
    { value: 'equipment', label: t('feedback.equipment') },
  ]
}

export function getRatingFilterOptions(t: TFunction<'staff'>): SelectOption[] {
  return [
    { value: '', label: t('feedback.ratingAll') },
    { value: '5', label: t('feedback.ratingOption', { stars: '⭐⭐⭐⭐⭐', count: 5 }) },
    { value: '4', label: t('feedback.ratingOption', { stars: '⭐⭐⭐⭐', count: 4 }) },
    { value: '3', label: t('feedback.ratingOption', { stars: '⭐⭐⭐', count: 3 }) },
    { value: '2', label: t('feedback.ratingOption', { stars: '⭐⭐', count: 2 }) },
    { value: '1', label: t('feedback.ratingOption', { stars: '⭐', count: 1 }) },
  ]
}

export function getNextStatusOptions(t: TFunction<'staff'>): Record<string, SelectOption[]> {
  return {
    open: [
      { value: 'in_progress', label: t('feedback.actionInProgress') },
      { value: 'rejected', label: t('feedback.actionReject') },
    ],
    in_progress: [
      { value: 'resolved', label: t('feedback.actionResolved') },
      { value: 'rejected', label: t('feedback.actionReject') },
    ],
    resolved: [{ value: 'resolved', label: t('feedback.actionSendResponse') }],
  }
}
