import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { getApiError } from '@/lib/api-error'
import { toast } from '@/lib/toast'
import { todayInput } from '@/utils/date'
import { useChatStore } from '@/stores/chat.store'
import { useSendNutritionConsultation } from '@/hooks/queries/useNutritionQueries'
import { getTodayIsoWeekdayVN } from '@/pages/trainer/nutrition/nutrition-labels'
import { Button, SubmitButton } from '@/components/ui/actions'
import { Form } from '@/components/ui/forms'
import { Flex } from '@/components/ui/layout'
import { TabsBar } from '@/components/ui/navigation'
import { Modal } from '@/components/ui/overlay'
import {
  buildConsultPayload,
  notifyConsultDelivery,
  validateConsultForm,
} from './nutrition-consult-helpers'
import { NutritionConsultAdviceTab } from './NutritionConsultAdviceTab'
import { NutritionConsultMealTab } from './NutritionConsultMealTab'
import { NutritionConsultPlanTab } from './NutritionConsultPlanTab'
import { NutritionConsultSnapshot } from './NutritionConsultSnapshot'
import { useNutritionConsultData } from './useNutritionConsultData'

export interface NutritionConsultModalProps {
  open: boolean
  memberId: string
  memberName: string
  onClose: () => void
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
  const [mealNotesDraft, setMealNotesDraft] = useState<{ mealId: string; value: string } | null>(
    null
  )
  const [errors, setErrors] = useState<Record<string, string>>({})

  const sendMutation = useSendNutritionConsultation()
  const {
    latestProgress,
    activeAssignment,
    activePlan,
    activePlans,
    availableMeals,
    effectiveMealId,
    selectedMeal,
  } = useNutritionConsultData(open, memberId, selectedDay, mealId)

  const mealNotes =
    mealNotesDraft && mealNotesDraft.mealId === effectiveMealId
      ? mealNotesDraft.value
      : (selectedMeal?.notes ?? '')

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
    setMealNotesDraft(null)
    setErrors({})
    onClose()
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const snapshot = {
      mode,
      memberId,
      locale,
      topic,
      advice,
      targetCalories,
      targetProteinG,
      targetCarbsG,
      targetFatG,
      planId,
      assignPlanToMember,
      startDate,
      notes,
      effectiveMealId,
      mealNotes,
    }
    const validationErrors = validateConsultForm(snapshot, t)
    if (validationErrors) {
      setErrors(validationErrors)
      return
    }

    try {
      const res = await sendMutation.mutateAsync(buildConsultPayload(snapshot))
      useChatStore.getState().handleIncomingMessage(res.message)
      notifyConsultDelivery(res.lineDeliveryStatus, t)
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
        <NutritionConsultSnapshot
          locale={locale}
          onChangeLocale={setLocale}
          latestProgress={latestProgress}
          currentPlanName={activeAssignment?.plan?.name}
        />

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
          <NutritionConsultAdviceTab
            topic={topic}
            advice={advice}
            targetCalories={targetCalories}
            targetProteinG={targetProteinG}
            targetCarbsG={targetCarbsG}
            targetFatG={targetFatG}
            topicError={errors.topic}
            adviceError={errors.advice}
            onChangeTopic={(v) => { setTopic(v); clearError('topic') }}
            onChangeAdvice={(v) => { setAdvice(v); clearError('advice') }}
            onChangeCalories={setTargetCalories}
            onChangeProtein={setTargetProteinG}
            onChangeCarbs={setTargetCarbsG}
            onChangeFat={setTargetFatG}
          />
        ) : null}

        {mode === 'plan' ? (
          <NutritionConsultPlanTab
            activePlans={activePlans}
            planId={planId}
            planError={errors.planId}
            assignPlanToMember={assignPlanToMember}
            startDate={startDate}
            startDateError={errors.startDate}
            notes={notes}
            onChangePlanId={(v) => { setPlanId(v); clearError('planId') }}
            onChangeAssignPlan={(checked) => { setAssignPlanToMember(checked); if (!checked) clearError('startDate') }}
            onChangeStartDate={(v) => { setStartDate(v); clearError('startDate') }}
            onChangeNotes={setNotes}
          />
        ) : null}

        {mode === 'meal' ? (
          <NutritionConsultMealTab
            activePlan={activePlan}
            selectedDay={selectedDay}
            availableMeals={availableMeals}
            mealId={effectiveMealId}
            selectedMeal={selectedMeal}
            mealNotes={mealNotes}
            mealError={errors.mealId}
            onChangeDay={(day) => { setSelectedDay(day); clearError('mealId') }}
            onChangeMealId={(nextMealId) => { setMealId(nextMealId); clearError('mealId') }}
            onChangeMealNotes={(value) => setMealNotesDraft({ mealId: effectiveMealId, value })}
            onGoToAssignPlan={() => { setMode('plan'); setErrors({}) }}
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
