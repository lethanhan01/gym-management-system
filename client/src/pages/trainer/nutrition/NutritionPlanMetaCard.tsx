import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { getApiError } from '@/lib/api-error'
import { toast } from '@/lib/toast'
import { useUpdateNutritionPlan } from '@/hooks/queries/useNutritionQueries'
import type { NutritionGoalType, NutritionPlan } from '@/types/nutrition'
import { Button, SubmitButton } from '@/components/ui/actions'
import { Form, FormField, Input, Select, Textarea } from '@/components/ui/forms'
import { Flex, Grid } from '@/components/ui/layout'
import { NUTRITION_GOAL_OPTIONS } from './nutrition-labels'

export interface NutritionPlanMetaCardProps {
  plan: NutritionPlan
  isReadOnly: boolean
  onCancel?: () => void
  onSaved?: () => void
}

function parseIntNullable(value: string): number | null {
  const trimmed = value.trim()
  if (!trimmed) return null
  const num = Number(trimmed)
  return Number.isFinite(num) && num >= 0 ? Math.round(num) : null
}

function NutritionPlanMetaForm({
  plan,
  isReadOnly,
  onCancel,
  onSaved,
}: Readonly<NutritionPlanMetaCardProps>) {
  const { t } = useTranslation('trainer')
  const updateMutation = useUpdateNutritionPlan(plan.planId)

  const [name, setName] = useState(plan.name)
  const [description, setDescription] = useState(plan.description ?? '')
  const [goalType, setGoalType] = useState<NutritionGoalType>(plan.goalType)
  const [targetCalories, setTargetCalories] = useState(
    plan.targetCalories != null ? String(plan.targetCalories) : ''
  )
  const [targetProteinG, setTargetProteinG] = useState(
    plan.targetProteinG != null ? String(plan.targetProteinG) : ''
  )
  const [targetCarbsG, setTargetCarbsG] = useState(
    plan.targetCarbsG != null ? String(plan.targetCarbsG) : ''
  )
  const [targetFatG, setTargetFatG] = useState(
    plan.targetFatG != null ? String(plan.targetFatG) : ''
  )
  const [targetWaterMl, setTargetWaterMl] = useState(
    plan.targetWaterMl != null ? String(plan.targetWaterMl) : ''
  )

  async function handleSave(event: FormEvent) {
    event.preventDefault()
    if (isReadOnly || !name.trim()) return

    try {
      await updateMutation.mutateAsync({
        name: name.trim(),
        description: description.trim() || null,
        goalType,
        targetCalories: parseIntNullable(targetCalories),
        targetProteinG: parseIntNullable(targetProteinG),
        targetCarbsG: parseIntNullable(targetCarbsG),
        targetFatG: parseIntNullable(targetFatG),
        targetWaterMl: parseIntNullable(targetWaterMl),
      })
      toast.success(t('nutrition.toast.updated', 'Đã lưu thông tin giáo án dinh dưỡng'))
      onSaved?.()
    } catch (err) {
      toast.error(getApiError(err, t('nutrition.errors.updateFailed', 'Không thể cập nhật giáo án')))
    }
  }

  return (
    <Form onSubmit={handleSave} noValidate className="space-y-4">
      <Grid cols={1} mdCols={2} gap={3}>
        <FormField
          label={t('nutrition.fields.name', 'Tên giáo án')}
          htmlFor="nutrition-meta-name"
          required
        >
          <Input
            id="nutrition-meta-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={isReadOnly}
          />
        </FormField>
        <FormField label={t('nutrition.fields.goalType', 'Mục tiêu')}>
          <Select
            aria-label={t('nutrition.fields.goalType', 'Mục tiêu')}
            value={goalType}
            onValueChange={(v) => setGoalType(v as NutritionGoalType)}
            disabled={isReadOnly}
            options={NUTRITION_GOAL_OPTIONS.map((opt) => ({
              value: opt.value,
              label: t(opt.labelKey, opt.fallback),
            }))}
          />
        </FormField>
      </Grid>

      <FormField
        label={t('nutrition.fields.description', 'Mô tả ngắn')}
        htmlFor="nutrition-meta-description"
      >
        <Textarea
          id="nutrition-meta-description"
          rows={2}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          disabled={isReadOnly}
        />
      </FormField>

      <Grid cols={2} smCols={5} gap={2}>
        <FormField label="Kcal" htmlFor="nutrition-meta-kcal">
          <Input
            id="nutrition-meta-kcal"
            type="number"
            min={0}
            max={10000}
            value={targetCalories}
            onChange={(e) => setTargetCalories(e.target.value)}
            disabled={isReadOnly}
          />
        </FormField>
        <FormField label="Protein (g)" htmlFor="nutrition-meta-protein">
          <Input
            id="nutrition-meta-protein"
            type="number"
            min={0}
            max={1000}
            value={targetProteinG}
            onChange={(e) => setTargetProteinG(e.target.value)}
            disabled={isReadOnly}
          />
        </FormField>
        <FormField label="Carbs (g)" htmlFor="nutrition-meta-carbs">
          <Input
            id="nutrition-meta-carbs"
            type="number"
            min={0}
            max={2000}
            value={targetCarbsG}
            onChange={(e) => setTargetCarbsG(e.target.value)}
            disabled={isReadOnly}
          />
        </FormField>
        <FormField label="Fat (g)" htmlFor="nutrition-meta-fat">
          <Input
            id="nutrition-meta-fat"
            type="number"
            min={0}
            max={500}
            value={targetFatG}
            onChange={(e) => setTargetFatG(e.target.value)}
            disabled={isReadOnly}
          />
        </FormField>
        <FormField
          label={t('nutrition.fields.waterMl', 'Nước (ml)')}
          htmlFor="nutrition-meta-water"
        >
          <Input
            id="nutrition-meta-water"
            type="number"
            min={0}
            max={10000}
            value={targetWaterMl}
            onChange={(e) => setTargetWaterMl(e.target.value)}
            disabled={isReadOnly}
          />
        </FormField>
      </Grid>

      {!isReadOnly ? (
        <Flex justify="end" gap={2}>
          {onCancel ? (
            <Button type="button" variant="outline-white" onClick={onCancel}>
              {t('nutrition.actions.cancel', 'Hủy')}
            </Button>
          ) : null}
          <SubmitButton loading={updateMutation.isPending}>
            {t('nutrition.actions.saveMeta', 'Lưu thông tin')}
          </SubmitButton>
        </Flex>
      ) : null}
    </Form>
  )
}

export function NutritionPlanMetaCard({
  plan,
  isReadOnly,
  onCancel,
  onSaved,
}: Readonly<NutritionPlanMetaCardProps>) {
  const { t } = useTranslation('trainer')
  const formResetKey = [
    plan.planId,
    plan.name,
    plan.description ?? '',
    plan.goalType,
    plan.targetCalories ?? '',
    plan.targetProteinG ?? '',
    plan.targetCarbsG ?? '',
    plan.targetFatG ?? '',
    plan.targetWaterMl ?? '',
  ].join('|')

  return (
    <section className="rounded-2xl border border-line-subtle bg-surface-card p-4">
      <h2 className="mb-4 text-base font-bold text-fg-primary">
        {t('nutrition.builder.metaTitle', 'Thông tin & chỉ tiêu dinh dưỡng hằng ngày')}
      </h2>
      <NutritionPlanMetaForm
        key={formResetKey}
        plan={plan}
        isReadOnly={isReadOnly}
        onCancel={onCancel}
        onSaved={onSaved}
      />
    </section>
  )
}
