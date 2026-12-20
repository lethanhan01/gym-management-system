import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { z } from 'zod'
import { getApiError } from '@/lib/api-error'
import { toast } from '@/lib/toast'
import { useCreateNutritionPlan } from '@/hooks/queries/useNutritionQueries'
import type { NutritionGoalType, NutritionPlan, NutritionScheduleMode } from '@/types/nutrition'
import { Button, SubmitButton } from '@/components/ui/actions'
import { Form, FormField, Input, Select, Textarea } from '@/components/ui/forms'
import { Flex, Grid } from '@/components/ui/layout'
import { Modal } from '@/components/ui/overlay'
import { NUTRITION_GOAL_OPTIONS, NUTRITION_SCHEDULE_OPTIONS } from './nutrition-labels'

export interface CreateNutritionPlanModalProps {
  open: boolean
  onClose: () => void
  onCreated?: (plan: NutritionPlan) => void
}

const createSchema = z.object({
  name: z.string().trim().min(1).max(120),
})

function parseIntOpt(value: string): number | undefined {
  const trimmed = value.trim()
  if (!trimmed) return undefined
  const num = Number(trimmed)
  return Number.isFinite(num) && num >= 0 ? Math.round(num) : undefined
}

export function CreateNutritionPlanModal({
  open,
  onClose,
  onCreated,
}: Readonly<CreateNutritionPlanModalProps>) {
  const { t } = useTranslation('trainer')
  const createMutation = useCreateNutritionPlan()

  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [goalType, setGoalType] = useState<NutritionGoalType>('maintenance')
  const [scheduleMode, setScheduleMode] = useState<NutritionScheduleMode>('daily')
  const [targetCalories, setTargetCalories] = useState('')
  const [targetProteinG, setTargetProteinG] = useState('')
  const [targetCarbsG, setTargetCarbsG] = useState('')
  const [targetFatG, setTargetFatG] = useState('')
  const [targetWaterMl, setTargetWaterMl] = useState('')
  const [nameError, setNameError] = useState<string | undefined>()

  function resetAndClose() {
    setName('')
    setDescription('')
    setGoalType('maintenance')
    setScheduleMode('daily')
    setTargetCalories('')
    setTargetProteinG('')
    setTargetCarbsG('')
    setTargetFatG('')
    setTargetWaterMl('')
    setNameError(undefined)
    onClose()
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const parsed = createSchema.safeParse({ name })
    if (!parsed.success) {
      setNameError(t('nutrition.errors.nameRequired', 'Vui lòng nhập tên giáo án dinh dưỡng'))
      return
    }

    try {
      const created = await createMutation.mutateAsync({
        name: name.trim(),
        description: description.trim() || undefined,
        goalType,
        scheduleMode,
        targetCalories: parseIntOpt(targetCalories),
        targetProteinG: parseIntOpt(targetProteinG),
        targetCarbsG: parseIntOpt(targetCarbsG),
        targetFatG: parseIntOpt(targetFatG),
        targetWaterMl: parseIntOpt(targetWaterMl),
      })
      toast.success(t('nutrition.toast.created', 'Đã tạo giáo án dinh dưỡng mới'))
      resetAndClose()
      onCreated?.(created)
    } catch (err) {
      toast.error(getApiError(err, t('nutrition.errors.createFailed', 'Không thể tạo giáo án dinh dưỡng')))
    }
  }

  return (
    <Modal
      open={open}
      onClose={resetAndClose}
      size="lg"
      title={t('nutrition.createModal.title', 'Tạo giáo án dinh dưỡng mới')}
    >
      <Form onSubmit={handleSubmit} noValidate className="space-y-4">
        <FormField
          label={t('nutrition.fields.name', 'Tên giáo án')}
          htmlFor="create-nutrition-name"
          required
          error={nameError}
        >
          <Input
            id="create-nutrition-name"
            value={name}
            onChange={(e) => {
              setName(e.target.value)
              setNameError(undefined)
            }}
            placeholder={t('nutrition.fields.namePlaceholder', 'Ví dụ: Thực đơn giảm mỡ 1800 kcal')}
          />
        </FormField>

        <Grid cols={1} smCols={2} gap={3}>
          <FormField label={t('nutrition.fields.goalType', 'Mục tiêu')}>
            <Select
              aria-label={t('nutrition.fields.goalType', 'Mục tiêu')}
              value={goalType}
              onValueChange={(v) => setGoalType(v as NutritionGoalType)}
              options={NUTRITION_GOAL_OPTIONS.map((opt) => ({
                value: opt.value,
                label: t(opt.labelKey, opt.fallback),
              }))}
            />
          </FormField>
          <FormField label={t('nutrition.fields.scheduleMode', 'Chế độ lịch')}>
            <Select
              aria-label={t('nutrition.fields.scheduleMode', 'Chế độ lịch')}
              value={scheduleMode}
              onValueChange={(v) => setScheduleMode(v as NutritionScheduleMode)}
              options={NUTRITION_SCHEDULE_OPTIONS.map((opt) => ({
                value: opt.value,
                label: t(opt.labelKey, opt.fallback),
              }))}
            />
          </FormField>
        </Grid>

        <FormField
          label={t('nutrition.fields.description', 'Mô tả ngắn')}
          htmlFor="create-nutrition-description"
        >
          <Textarea
            id="create-nutrition-description"
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={t('nutrition.fields.descriptionPlaceholder', 'Ghi chú tổng quan về chế độ ăn...')}
          />
        </FormField>

        <Grid cols={2} smCols={5} gap={2}>
          <FormField label="Kcal" htmlFor="create-nutrition-kcal">
            <Input
              id="create-nutrition-kcal"
              type="number"
              min={0}
              max={10000}
              value={targetCalories}
              onChange={(e) => setTargetCalories(e.target.value)}
              placeholder="2000"
            />
          </FormField>
          <FormField label="Protein (g)" htmlFor="create-nutrition-protein">
            <Input
              id="create-nutrition-protein"
              type="number"
              min={0}
              max={1000}
              value={targetProteinG}
              onChange={(e) => setTargetProteinG(e.target.value)}
              placeholder="150"
            />
          </FormField>
          <FormField label="Carbs (g)" htmlFor="create-nutrition-carbs">
            <Input
              id="create-nutrition-carbs"
              type="number"
              min={0}
              max={2000}
              value={targetCarbsG}
              onChange={(e) => setTargetCarbsG(e.target.value)}
              placeholder="200"
            />
          </FormField>
          <FormField label="Fat (g)" htmlFor="create-nutrition-fat">
            <Input
              id="create-nutrition-fat"
              type="number"
              min={0}
              max={500}
              value={targetFatG}
              onChange={(e) => setTargetFatG(e.target.value)}
              placeholder="60"
            />
          </FormField>
          <FormField
            label={t('nutrition.fields.waterMl', 'Nước (ml)')}
            htmlFor="create-nutrition-water"
          >
            <Input
              id="create-nutrition-water"
              type="number"
              min={0}
              max={10000}
              value={targetWaterMl}
              onChange={(e) => setTargetWaterMl(e.target.value)}
              placeholder="2500"
            />
          </FormField>
        </Grid>

        <Flex justify="end" gap={2} className="pt-2 border-t border-line-subtle">
          <Button type="button" variant="outline-white" onClick={resetAndClose}>
            {t('nutrition.actions.cancel', 'Hủy')}
          </Button>
          <SubmitButton loading={createMutation.isPending}>
            {t('nutrition.actions.create', 'Tạo giáo án')}
          </SubmitButton>
        </Flex>
      </Form>
    </Modal>
  )
}
