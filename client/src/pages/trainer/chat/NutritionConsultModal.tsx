import { useEffect, useState, useMemo, type FormEvent } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { z } from 'zod'
import { UtensilsCrossed } from 'lucide-react'
import { getApiError } from '@/lib/api-error'
import { toast } from '@/lib/toast'
import { todayInput } from '@/utils/date'
import { memberService } from '@/services/member.service'
import { useChatStore } from '@/stores/chat.store'
import {
  useMemberNutritionAssignments,
  useNutritionPlans,
  useSendNutritionConsultation,
} from '@/hooks/queries/useNutritionQueries'
import {
  getMealTypeSortWeight,
  getTodayIsoWeekdayVN,
} from '@/pages/trainer/nutrition/nutrition-labels'
import { Button, SubmitButton } from '@/components/ui/actions'
import { Badge } from '@/components/ui/data-display'
import { Checkbox, Form, FormField, Input, Select, Textarea } from '@/components/ui/forms'
import { Box, Flex, Grid } from '@/components/ui/layout'
import { TabsBar } from '@/components/ui/navigation'
import { Modal } from '@/components/ui/overlay'
import { NutritionConsultMealTab } from './NutritionConsultMealTab'

export interface NutritionConsultModalProps {
  open: boolean
  memberId: string
  memberName: string
  onClose: () => void
}

const adviceSchema = z.object({
  topic: z.string().trim().min(1).max(120),
  advice: z.string().trim().min(1).max(1000),
})

const planShareSchema = z.object({
  planId: z.string().min(1),
})

function parseOptionalInt(value: string): number | undefined {
  const trimmed = value.trim()
  if (!trimmed) return undefined
  const num = Number(trimmed)
  return Number.isFinite(num) && num >= 0 ? Math.round(num) : undefined
}

export function NutritionConsultModal({
  open,
  memberId,
  memberName,
  onClose,
}: Readonly<NutritionConsultModalProps>) {
  const { t, i18n } = useTranslation('chat')
  const defaultLocale: 'vi' | 'ja' = i18n.language.startsWith('ja') ? 'ja' : 'vi'

  const [mode, setMode] = useState<'advice' | 'plan' | 'meal'>('advice')
  const [locale, setLocale] = useState<'vi' | 'ja'>(defaultLocale)
  const [topic, setTopic] = useState('')
  const [advice, setAdvice] = useState('')
  const [targetCalories, setTargetCalories] = useState('')
  const [targetProteinG, setTargetProteinG] = useState('')
  const [targetCarbsG, setTargetCarbsG] = useState('')
  const [targetFatG, setTargetFatG] = useState('')
  const [planId, setPlanId] = useState('')
  const [assignPlanToMember, setAssignPlanToMember] = useState(false)
  const [startDate, setStartDate] = useState(todayInput())
  const [notes, setNotes] = useState('')
  const [selectedDay, setSelectedDay] = useState<number>(() => getTodayIsoWeekdayVN())
  const [mealId, setMealId] = useState('')
  const [mealNotes, setMealNotes] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})

  const progressQuery = useQuery({
    queryKey: ['members', 'progress', memberId, 'latest'],
    queryFn: ({ signal }) => memberService.getProgress({ memberId, limit: 1, signal }),
    enabled: open && Boolean(memberId),
  })
  const assignmentsQuery = useMemberNutritionAssignments(open ? memberId : undefined)
  const plansQuery = useNutritionPlans(open)
  const sendMutation = useSendNutritionConsultation()

  const latestProgress = progressQuery.data?.[0]
  const activeAssignment = useMemo(
    () => assignmentsQuery.data?.find((item) => item.status === 'active') ?? null,
    [assignmentsQuery.data]
  )
  const activePlan = activeAssignment?.plan ?? null
  const activePlans = useMemo(
    () => (plansQuery.data ?? []).filter((plan) => plan.status === 'active'),
    [plansQuery.data]
  )

  const availableMeals = useMemo(() => {
    if (!activePlan) return []
    const filtered =
      activePlan.scheduleMode === 'weekly'
        ? activePlan.meals.filter((meal) => meal.dayOfWeek === selectedDay)
        : activePlan.meals.filter((meal) => meal.dayOfWeek == null)
    return [...filtered].sort(
      (a, b) =>
        getMealTypeSortWeight(a.mealType) - getMealTypeSortWeight(b.mealType) ||
        a.orderIndex - b.orderIndex
    )
  }, [activePlan, selectedDay])

  const selectedMeal = useMemo(
    () => availableMeals.find((meal) => meal.mealId === mealId) ?? null,
    [availableMeals, mealId]
  )

  useEffect(() => {
    if (availableMeals.length === 0) {
      if (mealId !== '') setMealId('')
      return
    }
    if (!availableMeals.some((meal) => meal.mealId === mealId)) {
      setMealId(availableMeals[0].mealId)
    }
  }, [availableMeals, mealId])

  useEffect(() => {
    setMealNotes(selectedMeal?.notes ?? '')
  }, [selectedMeal?.mealId, selectedMeal?.notes])

  function clearError(field: string) {
    setErrors((prev) => {
      if (!prev[field]) return prev
      const next = { ...prev }
      delete next[field]
      return next
    })
  }

  function resetAndClose() {
    setTopic('')
    setAdvice('')
    setTargetCalories('')
    setTargetProteinG('')
    setTargetCarbsG('')
    setTargetFatG('')
    setPlanId('')
    setAssignPlanToMember(false)
    setNotes('')
    setSelectedDay(getTodayIsoWeekdayVN())
    setMealId('')
    setMealNotes('')
    setErrors({})
    onClose()
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()

    if (mode === 'advice') {
      const parsed = adviceSchema.safeParse({ topic, advice })
      if (!parsed.success) {
        const nextErrors: Record<string, string> = {}
        for (const issue of parsed.error.issues) {
          const key = String(issue.path[0] ?? 'form')
          nextErrors[key] =
            key === 'topic'
              ? t('nutritionConsult.errors.topicRequired', 'Vui lòng nhập chủ đề tư vấn')
              : t('nutritionConsult.errors.adviceRequired', 'Vui lòng nhập nội dung lời khuyên')
        }
        setErrors(nextErrors)
        return
      }
    } else if (mode === 'plan') {
      const parsed = planShareSchema.safeParse({ planId })
      if (!parsed.success) {
        setErrors({
          planId: t('nutritionConsult.errors.planRequired', 'Vui lòng chọn giáo án dinh dưỡng'),
        })
        return
      }
    } else if (!mealId) {
      setErrors({
        mealId: t('nutritionConsult.errors.mealRequired', 'Vui lòng chọn bữa ăn cần gửi'),
      })
      return
    }

    try {
      const payload =
        mode === 'advice'
          ? {
              memberId,
              mode: 'advice' as const,
              locale,
              topic: topic.trim(),
              advice: advice.trim(),
              targetCalories: parseOptionalInt(targetCalories),
              targetProteinG: parseOptionalInt(targetProteinG),
              targetCarbsG: parseOptionalInt(targetCarbsG),
              targetFatG: parseOptionalInt(targetFatG),
            }
          : mode === 'plan'
            ? {
                memberId,
                mode: 'plan' as const,
                locale,
                planId,
                assignPlanToMember,
                startDate: assignPlanToMember ? startDate : undefined,
                notes: notes.trim() || undefined,
              }
            : {
                memberId,
                mode: 'meal' as const,
                locale,
                mealId,
                notes: mealNotes,
              }

      const res = await sendMutation.mutateAsync(payload)

      useChatStore.getState().handleIncomingMessage(res.message)

      if (res.lineDeliveryStatus === 'sent') {
        toast.success(
          t('nutritionConsult.toast.sentBoth', 'Đã gửi tư vấn dinh dưỡng vào Chat và LINE')
        )
      } else if (res.lineDeliveryStatus === 'not_linked') {
        toast.info(
          t(
            'nutritionConsult.toast.notLinked',
            'Đã gửi vào Chat (học viên chưa liên kết tài khoản LINE)'
          )
        )
      } else {
        toast.info(
          t(
            'nutritionConsult.toast.lineUnavailable',
            'Đã gửi vào Chat (không thể gửi qua LINE lúc này)'
          )
        )
      }

      resetAndClose()
    } catch (err) {
      toast.error(
        getApiError(
          err,
          t('nutritionConsult.errors.submitFailed', 'Không thể gửi tư vấn dinh dưỡng')
        )
      )
    }
  }

  return (
    <Modal
      open={open}
      onClose={resetAndClose}
      size="lg"
      title={t('nutritionConsult.title', 'Tư vấn dinh dưỡng cho {{name}}', { name: memberName })}
      description={t(
        'nutritionConsult.subtitle',
        'Thẻ Flex sẽ được gửi đồng bộ vào khung Chat và tài khoản LINE của học viên.'
      )}
    >
      <Form onSubmit={handleSubmit} noValidate className="space-y-4">
        <section className="rounded-xl border border-line-subtle bg-surface-sunken p-3 text-xs space-y-1.5">
          <Flex align="center" justify="between" wrap="wrap" gap={2}>
            <strong className="text-fg-primary flex items-center gap-1.5">
              <UtensilsCrossed size={14} aria-hidden="true" />
              {t('nutritionConsult.snapshotTitle', 'Chỉ số học viên mới nhất')}
            </strong>
            <Select
              aria-label={t('nutritionConsult.localeLabel', 'Ngôn ngữ thẻ')}
              value={locale}
              onValueChange={(v) => setLocale(v === 'ja' ? 'ja' : 'vi')}
              size="sm"
              options={[
                { value: 'vi', label: 'Tiếng Việt (VI)' },
                { value: 'ja', label: '日本語 (JA)' },
              ]}
            />
          </Flex>
          {latestProgress ? (
            <Flex wrap="wrap" gap={2}>
              {latestProgress.weight ? (
                <Badge tone="neutral" size="xs">
                  {t('nutritionConsult.weight', 'Cân nặng')}: {latestProgress.weight} kg
                </Badge>
              ) : null}
              {latestProgress.height ? (
                <Badge tone="neutral" size="xs">
                  {t('nutritionConsult.height', 'Chiều cao')}: {latestProgress.height} cm
                </Badge>
              ) : null}
              {latestProgress.bmi ? (
                <Badge tone="info" size="xs">
                  BMI: {latestProgress.bmi}
                </Badge>
              ) : null}
              {latestProgress.goal ? (
                <Badge tone="success" size="xs">
                  {t('nutritionConsult.goal', 'Mục tiêu')}: {latestProgress.goal}
                </Badge>
              ) : null}
            </Flex>
          ) : (
            <p className="text-fg-secondary">
              {t('nutritionConsult.noProgress', 'Chưa có dữ liệu cân nặng / BMI gần đây.')}
            </p>
          )}
          <p className="text-fg-secondary">
            {t('nutritionConsult.currentPlan', 'Giáo án dinh dưỡng hiện tại')}:{' '}
            <strong className="text-fg-primary">
              {activeAssignment?.plan?.name ?? t('nutritionConsult.noPlan', 'Chưa gán')}
            </strong>
          </p>
        </section>

        <TabsBar
          variant="pills"
          value={mode}
          onChange={(v) => {
            setMode(v === 'plan' ? 'plan' : v === 'meal' ? 'meal' : 'advice')
            setErrors({})
          }}
          aria-label={t('nutritionConsult.modeAria', 'Chế độ tư vấn dinh dưỡng')}
          items={[
            { value: 'advice', label: t('nutritionConsult.tabAdvice', 'Gửi lời khuyên') },
            { value: 'plan', label: t('nutritionConsult.tabPlan', 'Chia sẻ / Gán giáo án') },
            { value: 'meal', label: t('nutritionConsult.tabMeal', 'Gửi bữa ăn') },
          ]}
        />

        {mode === 'advice' ? (
          <Box className="space-y-3">
            <FormField
              label={t('nutritionConsult.topicLabel', 'Chủ đề tư vấn')}
              required
              error={errors.topic}
            >
              <Input
                value={topic}
                onChange={(e) => {
                  setTopic(e.target.value)
                  clearError('topic')
                }}
                placeholder={t(
                  'nutritionConsult.topicPlaceholder',
                  'Ví dụ: Bổ sung đạm sau buổi tập'
                )}
              />
            </FormField>

            <Grid cols={2} smCols={4} gap={2}>
              <FormField label="Kcal">
                <Input
                  type="number"
                  min={0}
                  max={10000}
                  value={targetCalories}
                  onChange={(e) => setTargetCalories(e.target.value)}
                  placeholder="2000"
                />
              </FormField>
              <FormField label="Protein (g)">
                <Input
                  type="number"
                  min={0}
                  max={1000}
                  value={targetProteinG}
                  onChange={(e) => setTargetProteinG(e.target.value)}
                  placeholder="150"
                />
              </FormField>
              <FormField label="Carbs (g)">
                <Input
                  type="number"
                  min={0}
                  max={2000}
                  value={targetCarbsG}
                  onChange={(e) => setTargetCarbsG(e.target.value)}
                  placeholder="200"
                />
              </FormField>
              <FormField label="Fat (g)">
                <Input
                  type="number"
                  min={0}
                  max={500}
                  value={targetFatG}
                  onChange={(e) => setTargetFatG(e.target.value)}
                  placeholder="60"
                />
              </FormField>
            </Grid>

            <FormField
              label={t('nutritionConsult.adviceLabel', 'Lời khuyên chi tiết')}
              required
              error={errors.advice}
            >
              <Textarea
                rows={4}
                value={advice}
                onChange={(e) => {
                  setAdvice(e.target.value)
                  clearError('advice')
                }}
                placeholder={t(
                  'nutritionConsult.advicePlaceholder',
                  'Nhập hướng dẫn dinh dưỡng, khẩu phần hoặc lưu ý cụ thể...'
                )}
              />
            </FormField>
          </Box>
        ) : null}

        {mode === 'plan' ? (
          <Box className="space-y-3">
            <FormField
              label={t('nutritionConsult.selectPlanLabel', 'Chọn giáo án dinh dưỡng (đang kích hoạt)')}
              required
              error={errors.planId}
            >
              <Select
                value={planId}
                onValueChange={(v) => {
                  setPlanId(v)
                  clearError('planId')
                }}
                placeholder={t('nutritionConsult.selectPlanPlaceholder', 'Chọn giáo án...')}
                options={activePlans.map((plan) => ({
                  value: plan.planId,
                  label: plan.targetCalories
                    ? `${plan.name} (${plan.targetCalories} kcal)`
                    : plan.name,
                }))}
              />
            </FormField>

            <Checkbox
              checked={assignPlanToMember}
              onCheckedChange={setAssignPlanToMember}
              label={t(
                'nutritionConsult.assignCheckbox',
                'Đồng thời gán giáo án này làm giáo án hiện tại của học viên'
              )}
              description={t(
                'nutritionConsult.assignCheckboxDesc',
                'Nếu bỏ chọn, hệ thống chỉ gửi thẻ gợi ý tóm tắt vào Chat và LINE.'
              )}
            />

            {assignPlanToMember ? (
              <FormField label={t('nutritionConsult.startDateLabel', 'Ngày bắt đầu áp dụng')}>
                <Input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </FormField>
            ) : null}

            <FormField label={t('nutritionConsult.notesLabel', 'Ghi chú kèm theo')}>
              <Textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={t('nutritionConsult.notesPlaceholder', 'Ghi chú cho học viên...')}
              />
            </FormField>
          </Box>
        ) : null}

        {mode === 'meal' ? (
          <NutritionConsultMealTab
            activePlan={activePlan}
            selectedDay={selectedDay}
            availableMeals={availableMeals}
            mealId={mealId}
            selectedMeal={selectedMeal}
            mealNotes={mealNotes}
            mealError={errors.mealId}
            onChangeDay={(day) => {
              setSelectedDay(day)
              clearError('mealId')
            }}
            onChangeMealId={(nextMealId) => {
              setMealId(nextMealId)
              clearError('mealId')
            }}
            onChangeMealNotes={setMealNotes}
            onGoToAssignPlan={() => {
              setMode('plan')
              setErrors({})
            }}
          />
        ) : null}

        <Flex justify="end" gap={2} className="pt-2 border-t border-line-subtle">
          <Button type="button" variant="outline-white" onClick={resetAndClose}>
            {t('nutritionConsult.cancel', 'Hủy')}
          </Button>
          <SubmitButton
            loading={sendMutation.isPending}
            disabled={mode === 'meal' && !selectedMeal}
          >
            {t('nutritionConsult.submit', 'Gửi thẻ tư vấn')}
          </SubmitButton>
        </Flex>
      </Form>
    </Modal>
  )
}
