import { useEffect, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { getApiError } from '@/lib/api-error'
import { toast } from '@/lib/toast'
import { useAddNutritionMeal, useUpdateNutritionMeal } from '@/hooks/queries/useNutritionQueries'
import type {
  NutritionMealItemInput,
  NutritionMealType,
  NutritionPlanMeal,
  NutritionScheduleMode,
} from '@/types/nutrition'
import { Button, SubmitButton } from '@/components/ui/actions'
import { Form, FormField, Input, Select, Textarea } from '@/components/ui/forms'
import { Flex, Grid } from '@/components/ui/layout'
import { Modal } from '@/components/ui/overlay'
import { MealFoodRowsEditor, type FoodRowDraft } from './MealFoodRowsEditor'
import { NUTRITION_MEAL_TYPE_OPTIONS } from './nutrition-labels'

export interface MealFormModalProps {
  open: boolean
  planId: string
  scheduleMode: NutritionScheduleMode
  dayOfWeek: number | null
  editingMeal: NutritionPlanMeal | null
  onClose: () => void
}

function createEmptyRow(seed?: Partial<Omit<FoodRowDraft, 'id'>>): FoodRowDraft {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    foodName: seed?.foodName ?? '',
    quantity: seed?.quantity ?? '100',
    unit: seed?.unit ?? 'g',
  }
}

function parseIntNullable(value: string): number | null {
  const trimmed = value.trim()
  if (!trimmed) return null
  const num = Number(trimmed)
  return Number.isFinite(num) && num >= 0 ? Math.round(num) : null
}

function toInitialRows(editingMeal: NutritionPlanMeal | null): FoodRowDraft[] {
  if (!editingMeal) return [createEmptyRow()]
  const existing = editingMeal.items ?? []
  if (existing.length > 0) {
    return existing.map((item) =>
      createEmptyRow({ foodName: item.foodName, quantity: String(item.quantity), unit: item.unit })
    )
  }
  return [createEmptyRow({ foodName: editingMeal.name, quantity: '', unit: 'g' })]
}

export function MealFormModal({
  open,
  planId,
  scheduleMode,
  dayOfWeek,
  editingMeal,
  onClose,
}: Readonly<MealFormModalProps>) {
  const { t } = useTranslation('trainer')
  const addMutation = useAddNutritionMeal(planId)
  const updateMutation = useUpdateNutritionMeal(planId)

  const [mealType, setMealType] = useState<NutritionMealType>('breakfast')
  const [name, setName] = useState('')
  const [foodRows, setFoodRows] = useState<FoodRowDraft[]>([createEmptyRow()])
  const [calories, setCalories] = useState('')
  const [proteinG, setProteinG] = useState('')
  const [carbsG, setCarbsG] = useState('')
  const [fatG, setFatG] = useState('')
  const [notes, setNotes] = useState('')
  const [rowsError, setRowsError] = useState<string | undefined>()

  useEffect(() => {
    if (!open) return
    setMealType(editingMeal?.mealType ?? 'breakfast')
    setName(editingMeal?.name ?? '')
    setFoodRows(toInitialRows(editingMeal))
    setCalories(editingMeal?.calories != null ? String(editingMeal.calories) : '')
    setProteinG(editingMeal?.proteinG != null ? String(editingMeal.proteinG) : '')
    setCarbsG(editingMeal?.carbsG != null ? String(editingMeal.carbsG) : '')
    setFatG(editingMeal?.fatG != null ? String(editingMeal.fatG) : '')
    setNotes(editingMeal?.notes ?? '')
    setRowsError(undefined)
  }, [open, editingMeal])

  function handleChangeRow(id: string, patch: Partial<Omit<FoodRowDraft, 'id'>>) {
    setFoodRows((prev) => prev.map((row) => (row.id === id ? { ...row, ...patch } : row)))
    setRowsError(undefined)
  }

  function handleAddRow() {
    setFoodRows((prev) => [...prev, createEmptyRow()])
    setRowsError(undefined)
  }

  function handleRemoveRow(id: string) {
    setFoodRows((prev) => (prev.length > 1 ? prev.filter((row) => row.id !== id) : prev))
    setRowsError(undefined)
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()

    const parsedItems: NutritionMealItemInput[] = []
    for (let idx = 0; idx < foodRows.length; idx += 1) {
      const row = foodRows[idx]
      const cleanName = row.foodName.trim()
      const parsedQty = Number(row.quantity)
      if (!cleanName && !row.quantity.trim()) continue
      if (!cleanName || !Number.isFinite(parsedQty) || parsedQty <= 0) {
        setRowsError(
          t(
            'nutrition.errors.foodRowInvalidAt',
            'Dòng thực phẩm số {{n}} cần có tên thực phẩm và khối lượng lớn hơn 0',
            { n: idx + 1 }
          )
        )
        return
      }
      parsedItems.push({
        orderIndex: parsedItems.length + 1,
        foodName: cleanName,
        quantity: parsedQty,
        unit: row.unit.trim() || 'g',
      })
    }

    if (parsedItems.length === 0) {
      setRowsError(
        t('nutrition.errors.foodItemsRequired', 'Vui lòng nhập ít nhất 1 dòng thực phẩm')
      )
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
      items: parsedItems,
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
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title={
        editingMeal
          ? t('nutrition.mealModal.editTitle', 'Chỉnh sửa bữa ăn')
          : t('nutrition.mealModal.addTitle', 'Thêm bữa ăn mới')
      }
    >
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
    </Modal>
  )
}
