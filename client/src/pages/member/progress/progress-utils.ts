import type { TFunction } from 'i18next'

export function fmtDate(iso: string): string {
  return new Date(iso).toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}

export function fmtDateShort(iso: string): string {
  const d = new Date(iso)
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`
}

export function bmiLabel(bmi: number, t: TFunction<'member'>): string {
  if (bmi < 18.5) return t('progress.bmiLabel.underweight')
  if (bmi < 25) return t('progress.bmiLabel.normal')
  if (bmi < 30) return t('progress.bmiLabel.overweight')
  return t('progress.bmiLabel.obese')
}

export function bmiTone(bmi: number): 'warning' | 'success' | 'danger' {
  if (bmi < 18.5) return 'warning'
  if (bmi < 25) return 'success'
  if (bmi < 30) return 'warning'
  return 'danger'
}

export const BMI_TONE_CLASS: Record<'warning' | 'success' | 'danger', string> = {
  warning: 'text-status-warning-fg',
  success: 'text-status-success-fg',
  danger: 'text-status-danger-fg',
}

export function computeBmi(weightKg: number, heightCm: number): number {
  const hm = heightCm / 100
  return Math.round((weightKg / (hm * hm)) * 10) / 10
}
