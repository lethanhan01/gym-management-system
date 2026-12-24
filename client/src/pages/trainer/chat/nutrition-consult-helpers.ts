import type { TFunction } from 'i18next'
import { z } from 'zod'
import { toast } from '@/lib/toast'
import type { SendNutritionConsultationDto } from '@/types/nutrition'

const adviceSchema = z.object({
  topic: z.string().trim().min(1).max(120),
  advice: z.string().trim().min(1).max(1000),
})

const planShareSchema = z.object({
  planId: z.string().min(1),
})

export function parseOptionalInt(value: string): number | undefined {
  const trimmed = value.trim()
  if (!trimmed) return undefined
  const num = Number(trimmed)
  return Number.isFinite(num) && num >= 0 ? Math.round(num) : undefined
}

export interface ConsultFormSnapshot {
  readonly mode: 'advice' | 'plan' | 'meal'
  readonly memberId: string
  readonly locale: 'vi' | 'ja'
  readonly topic: string
  readonly advice: string
  readonly targetCalories: string
  readonly targetProteinG: string
  readonly targetCarbsG: string
  readonly targetFatG: string
  readonly planId: string
  readonly assignPlanToMember: boolean
  readonly startDate: string
  readonly notes: string
  readonly effectiveMealId: string
  readonly mealNotes: string
}

export function validateConsultForm(
  form: ConsultFormSnapshot,
  t: TFunction<'chat'>
): Record<string, string> | null {
  if (form.mode === 'advice') {
    const parsed = adviceSchema.safeParse({ topic: form.topic, advice: form.advice })
    if (!parsed.success) {
      const nextErrors: Record<string, string> = {}
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? 'form')
        nextErrors[key] =
          key === 'topic'
            ? t('nutritionConsult.errors.topicRequired', 'Vui lòng nhập chủ đề tư vấn')
            : t('nutritionConsult.errors.adviceRequired', 'Vui lòng nhập nội dung lời khuyên')
      }
      return nextErrors
    }
    return null
  }

  if (form.mode === 'plan') {
    const nextErrors: Record<string, string> = {}
    const parsed = planShareSchema.safeParse({ planId: form.planId })
    if (!parsed.success) {
      nextErrors.planId = t(
        'nutritionConsult.errors.planRequired',
        'Vui lòng chọn giáo án dinh dưỡng'
      )
    }
    if (form.assignPlanToMember && !form.startDate) {
      nextErrors.startDate = t(
        'nutritionConsult.errors.startDateRequired',
        'Vui lòng chọn ngày bắt đầu áp dụng'
      )
    }
    return Object.keys(nextErrors).length > 0 ? nextErrors : null
  }

  if (!form.effectiveMealId) {
    return {
      mealId: t('nutritionConsult.errors.mealRequired', 'Vui lòng chọn bữa ăn cần gửi'),
    }
  }
  return null
}

export function buildConsultPayload(form: ConsultFormSnapshot): SendNutritionConsultationDto {
  if (form.mode === 'advice') {
    return {
      memberId: form.memberId,
      mode: 'advice',
      locale: form.locale,
      topic: form.topic.trim(),
      advice: form.advice.trim(),
      targetCalories: parseOptionalInt(form.targetCalories),
      targetProteinG: parseOptionalInt(form.targetProteinG),
      targetCarbsG: parseOptionalInt(form.targetCarbsG),
      targetFatG: parseOptionalInt(form.targetFatG),
    }
  }

  if (form.mode === 'plan') {
    return {
      memberId: form.memberId,
      mode: 'plan',
      locale: form.locale,
      planId: form.planId,
      assignPlanToMember: form.assignPlanToMember,
      startDate: form.assignPlanToMember ? form.startDate : undefined,
      notes: form.notes.trim() || undefined,
    }
  }

  return {
    memberId: form.memberId,
    mode: 'meal',
    locale: form.locale,
    mealId: form.effectiveMealId,
    notes: form.mealNotes,
  }
}

export function notifyConsultDelivery(
  lineDeliveryStatus: string | undefined,
  t: TFunction<'chat'>
): void {
  if (lineDeliveryStatus === 'sent') {
    toast.success(
      t('nutritionConsult.toast.sentBoth', 'Đã gửi tư vấn dinh dưỡng vào Chat và LINE')
    )
    return
  }
  if (lineDeliveryStatus === 'not_linked') {
    toast.info(
      t(
        'nutritionConsult.toast.notLinked',
        'Đã gửi vào Chat (học viên chưa liên kết tài khoản LINE)'
      )
    )
    return
  }
  toast.info(
    t(
      'nutritionConsult.toast.lineUnavailable',
      'Đã gửi vào Chat (không thể gửi qua LINE lúc này)'
    )
  )
}
