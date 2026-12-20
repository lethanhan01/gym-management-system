import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { getApiError } from '@/lib/api-error'
import { toast } from '@/lib/toast'
import { useAddNutritionMeal, useUpdateNutritionMeal } from '@/hooks/queries/useNutritionQueries'
import type {
  NutritionMealType,
  NutritionPlanMeal,
  NutritionScheduleMode,
} from '@/types/nutrition'
import { Button, SubmitButton } from '@/components/ui/actions'
import { Form, FormField, Input, Select, Textarea } from '@/components/ui/forms'
import { Flex, Grid } from '@/components/ui/layout'
import { MealFoodRowsEditor, type FoodRowDraft } from './MealFoodRowsEditor'
import {
  createEmptyMealRow,
  parseIntNullable,
  parseMealFoodRows,
  toInitialMealRows,
} from './meal-form-helpers'
import { NUTRITION_MEAL_TYPE_OPTIONS } from './nutrition-labels'

interface MealFormBodyProps {
  readonly planId: string
  readonly scheduleMode: NutritionScheduleMode
  readonly dayOfWeek: number | null
  readonly editingMeal: NutritionPlanMeal | null
  readonly onClose: () => void
}

export function MealFormBody({
  planId,
  scheduleMode,
  dayOfWeek,
  editingMeal,
  onClose,
}: MealFormBodyProps) {
  const { t } = useTranslation('trainer')
  const addMutation = useAddNutritionMeal(planId)
  const updateMutation = useUpdateNutritionMeal(planId)

  const [mealType, setMealType] = useState<NutritionMealType>(editingMeal?.mealType ?? 'breakfast')
  const [name, setName] = useState(editingMeal?.name ?? '')
  const [foodRows, setFoodRows] = useState<FoodRowDraft[]>(() => toInitialMealRows(editingMeal))
  const [calories, setCalories] = useState(
    editingMeal?.calories != null ? String(editingMeal.calories) : ''
  )
  const [proteinG, setProteinG] = useState(
    editingMeal?.proteinG != null ? String(editingMeal.proteinG) : ''
  )
  const [carbsG, setCarbsG] = useState(
    editingMeal?.carbsG != null ? String(editingMeal.carbsG) : ''
  )
  const [fatG, setFatG] = useState(editingMeal?.fatG != null ? String(editingMeal.fatG) : '')
  const [notes, setNotes] = useState(editingMeal?.notes ?? '')
  const [rowsError, setRowsError] = useState<string | undefined>()

  function handleChangeRow(id: string, patch: Partial<Omit<FoodRowDraft, 'id'>>) {
    setFoodRows((prev) => prev.map((row) => (row.id === id ? { ...row, ...patch } : row)))
    setRowsError(undefined)
  }

  function handleAddRow() {
    setFoodRows((prev) => [...prev, createEmptyMealRow()])
    setRowsError(undefined)
  }

  function handleRemoveRow(id: string) {
    setFoodRows((prev) => (prev.length > 1 ? prev.filter((row) => row.id !== id) : prev))
    setRowsError(undefined)
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const { items, error } = parseMealFoodRows(foodRows, t)
    if (error || !items) {
      setRowsError(error)
      return
    }

    const dto = {
      dayOfWeek: scheduleMode === 'weekly' ? dayOfWeek : null,
      mealType,
      name: name.trim(),
      calories: parseIntNullable(calories),
      proteinG: parseIntNullable(proteinG),
      carbsG: parseIntNullable(carbsG),
      fatG: parseIntNullable(fatG),
      notes: notes.trim() || null,
      items,
    }

    try {
      if (editingMeal) {
        await updateMutation.mutateAsync({ mealId: editingMeal.mealId, dto })
        toast.success(t('nutrition.toast.mealUpdated', 'Đã cập nhật bữa ăn'))
      } else {
        await addMutation.mutateAsync(dto)
        toast.success(t('nutrition.toast.mealAdded', 'Đã thêm bữa ăn'))
      }
      onClose()
    } catch (err) {
      toast.error(getApiError(err, t('nutrition.errors.mealSaveFailed', 'Không thể lưu bữa ăn')))
    }
  }

  return (
    <Form onSubmit={handleSubmit} noValidate className="space-y-4">
      <Grid cols={1} smCols={2} gap={3}>
        <FormField label={t('nutrition.fields.mealType', 'Loại bữa')} required>
          <Select
            aria-label={t('nutrition.fields.mealType', 'Loại bữa')}
            value={mealType}
            onValueChange={(v) => setMealType(v as NutritionMealType)}
            options={NUTRITION_MEAL_TYPE_OPTIONS.map((opt) => ({
              value: opt.value,
              label: t(opt.labelKey, opt.fallback),
            }))}
          />
        </FormField>

        <FormField label={t('nutrition.fields.mealNameOptional', 'Tên bữa ăn (tùy chọn)')}>
          <Input
            aria-label={t('nutrition.fields.mealNameOptional', 'Tên bữa ăn (tùy chọn)')}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t(
              'nutrition.fields.mealNameOptionalPlaceholder',
              'Để trống sẽ tự ghép từ tên thực phẩm'
            )}
          />
        </FormField>
      </Grid>

      <MealFoodRowsEditor
        rows={foodRows}
        error={rowsError}
        onChangeRow={handleChangeRow}
        onAddRow={handleAddRow}
        onRemoveRow={handleRemoveRow}
      />

      <Grid cols={2} smCols={4} gap={2}>
        <FormField label="Kcal">
          <Input
            aria-label="Kcal"
            type="number"
            min={0}
            max={5000}
            value={calories}
            onChange={(e) => setCalories(e.target.value)}
          />
        </FormField>
        <FormField label="Protein (g)">
          <Input
            aria-label="Protein (g)"
            type="number"
            min={0}
            max={500}
            value={proteinG}
            onChange={(e) => setProteinG(e.target.value)}
          />
        </FormField>
        <FormField label="Carbs (g)">
          <Input
            aria-label="Carbs (g)"
            type="number"
            min={0}
            max={1000}
            value={carbsG}
            onChange={(e) => setCarbsG(e.target.value)}
          />
        </FormField>
        <FormField label="Fat (g)">
          <Input
            aria-label="Fat (g)"
            type="number"
            min={0}
            max={300}
            value={fatG}
            onChange={(e) => setFatG(e.target.value)}
          />
        </FormField>
      </Grid>

      <FormField label={t('nutrition.fields.notes', 'Ghi chú')}>
        <Textarea
          aria-label={t('nutrition.fields.notes', 'Ghi chú')}
          rows={2}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder={t(
            'nutrition.fields.mealNotesPlaceholder',
            'Cách chế biến hoặc thời điểm ăn...'
          )}
        />
      </FormField>

      <Flex justify="end" gap={2} className="border-t border-line-subtle pt-2">
        <Button type="button" variant="outline-white" onClick={onClose}>
          {t('nutrition.actions.cancel', 'Hủy')}
        </Button>
        <SubmitButton loading={addMutation.isPending || updateMutation.isPending}>
          {t('nutrition.actions.save', 'Lưu bữa ăn')}
        </SubmitButton>
      </Flex>
    </Form>
  )
}
