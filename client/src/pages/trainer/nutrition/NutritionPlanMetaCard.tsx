import { useEffect, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { getApiError } from '@/lib/api-error'
import { toast } from '@/lib/toast'
import { useUpdateNutritionPlan } from '@/hooks/queries/useNutritionQueries'
import type { NutritionGoalType, NutritionPlan } from '@/types/nutrition'
import { SubmitButton } from '@/components/ui/actions'
import { Form, FormField, Input, Select, Textarea } from '@/components/ui/forms'
import { Flex, Grid } from '@/components/ui/layout'
import { NUTRITION_GOAL_OPTIONS } from './nutrition-labels'

export interface NutritionPlanMetaCardProps {
  plan: NutritionPlan
  isReadOnly: boolean
}

function parseIntNullable(value: string): number | null {
  const trimmed = value.trim()
  if (!trimmed) return null
  const num = Number(trimmed)
  return Number.isFinite(num) && num >= 0 ? Math.round(num) : null
}

export function NutritionPlanMetaCard({
  plan,
  isReadOnly,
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

  useEffect(() => {
    setName(plan.name)
    setDescription(plan.description ?? '')
    setGoalType(plan.goalType)
    setTargetCalories(plan.targetCalories != null ? String(plan.targetCalories) : '')
    setTargetProteinG(plan.targetProteinG != null ? String(plan.targetProteinG) : '')
    setTargetCarbsG(plan.targetCarbsG != null ? String(plan.targetCarbsG) : '')
    setTargetFatG(plan.targetFatG != null ? String(plan.targetFatG) : '')
    setTargetWaterMl(plan.targetWaterMl != null ? String(plan.targetWaterMl) : '')
  }, [plan])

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
    } catch (err) {
      toast.error(getApiError(err, t('nutrition.errors.updateFailed', 'Không thể cập nhật giáo án')))
    }
  }

  return (
    <section className="rounded-2xl border border-border-default bg-surface-card p-5">
      <h2 className="mb-4 text-base font-bold text-fg-primary">
        {t('nutrition.builder.metaTitle', 'Thông tin & chỉ tiêu dinh dưỡng hằng ngày')}
      </h2>
      <Form onSubmit={handleSave} noValidate className="space-y-4">
        <Grid cols={1} mdCols={2} gap={3}>
          <FormField label={t('nutrition.fields.name', 'Tên giáo án')} required>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={isReadOnly}
            />
          </FormField>
          <FormField label={t('nutrition.fields.goalType', 'Mục tiêu')}>
            <Select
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

        <FormField label={t('nutrition.fields.description', 'Mô tả ngắn')}>
          <Textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            disabled={isReadOnly}
          />
        </FormField>

        <Grid cols={2} smCols={5} gap={2}>
          <FormField label="Kcal">
            <Input
              type="number"
              min={0}
              max={10000}
              value={targetCalories}
              onChange={(e) => setTargetCalories(e.target.value)}
              disabled={isReadOnly}
            />
          </FormField>
          <FormField label="Protein (g)">
            <Input
              type="number"
              min={0}
              max={1000}
              value={targetProteinG}
              onChange={(e) => setTargetProteinG(e.target.value)}
              disabled={isReadOnly}
            />
          </FormField>
          <FormField label="Carbs (g)">
            <Input
              type="number"
              min={0}
              max={2000}
              value={targetCarbsG}
              onChange={(e) => setTargetCarbsG(e.target.value)}
              disabled={isReadOnly}
            />
          </FormField>
          <FormField label="Fat (g)">
            <Input
              type="number"
              min={0}
              max={500}
              value={targetFatG}
              onChange={(e) => setTargetFatG(e.target.value)}
              disabled={isReadOnly}
            />
          </FormField>
          <FormField label={t('nutrition.fields.waterMl', 'Nước (ml)')}>
            <Input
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
          <Flex justify="end">
            <SubmitButton loading={updateMutation.isPending}>
              {t('nutrition.actions.saveMeta', 'Lưu thông tin')}
            </SubmitButton>
          </Flex>
        ) : null}
      </Form>
    </section>
  )
}
