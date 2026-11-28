import { useEffect, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { z } from 'zod'
import { getApiError } from '@/lib/api-error'
import { toast } from '@/lib/toast'
import { useAddNutritionMeal, useUpdateNutritionMeal } from '@/hooks/queries/useNutritionQueries'
import type { NutritionMealType, NutritionPlanMeal, NutritionScheduleMode } from '@/types/nutrition'
import { Button, SubmitButton } from '@/components/ui/actions'
import { Form, FormField, Input, Select, Textarea } from '@/components/ui/forms'
import { Flex, Grid } from '@/components/ui/layout'
import { Modal } from '@/components/ui/overlay'
import { NUTRITION_MEAL_TYPE_OPTIONS } from './nutrition-labels'

export interface MealFormModalProps {
  open: boolean
  planId: string
  scheduleMode: NutritionScheduleMode
  dayOfWeek: number | null
  editingMeal: NutritionPlanMeal | null
  onClose: () => void
}

const mealSchema = z.object({
  name: z.string().trim().min(1).max(120),
})

function parseIntNullable(value: string): number | null {
  const trimmed = value.trim()
  if (!trimmed) return null
  const num = Number(trimmed)
  return Number.isFinite(num) && num >= 0 ? Math.round(num) : null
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
  const [portion, setPortion] = useState('')
  const [calories, setCalories] = useState('')
  const [proteinG, setProteinG] = useState('')
  const [carbsG, setCarbsG] = useState('')
  const [fatG, setFatG] = useState('')
  const [notes, setNotes] = useState('')
  const [nameError, setNameError] = useState<string | undefined>()

  useEffect(() => {
    if (!open) return
    if (editingMeal) {
      setMealType(editingMeal.mealType)
      setName(editingMeal.name)
      setPortion(editingMeal.portion ?? '')
      setCalories(editingMeal.calories != null ? String(editingMeal.calories) : '')
      setProteinG(editingMeal.proteinG != null ? String(editingMeal.proteinG) : '')
      setCarbsG(editingMeal.carbsG != null ? String(editingMeal.carbsG) : '')
      setFatG(editingMeal.fatG != null ? String(editingMeal.fatG) : '')
      setNotes(editingMeal.notes ?? '')
    } else {
      setMealType('breakfast')
      setName('')
      setPortion('')
      setCalories('')
      setProteinG('')
      setCarbsG('')
      setFatG('')
      setNotes('')
    }
    setNameError(undefined)
  }, [open, editingMeal])

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!mealSchema.safeParse({ name }).success) {
      setNameError(t('nutrition.errors.mealNameRequired', 'Vui lòng nhập tên món / bữa ăn'))
      return
    }

    const dto = {
      dayOfWeek: scheduleMode === 'weekly' ? dayOfWeek : null,
      mealType,
      name: name.trim(),
      portion: portion.trim() || null,
      calories: parseIntNullable(calories),
      proteinG: parseIntNullable(proteinG),
      carbsG: parseIntNullable(carbsG),
      fatG: parseIntNullable(fatG),
      notes: notes.trim() || null,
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
      size="md"
      title={
        editingMeal
          ? t('nutrition.mealModal.editTitle', 'Chỉnh sửa bữa ăn')
          : t('nutrition.mealModal.addTitle', 'Thêm bữa ăn mới')
      }
    >
      <Form onSubmit={handleSubmit} noValidate className="space-y-4">
        <FormField label={t('nutrition.fields.mealType', 'Loại bữa')} required>
          <Select
            value={mealType}
            onValueChange={(v) => setMealType(v as NutritionMealType)}
            options={NUTRITION_MEAL_TYPE_OPTIONS.map((opt) => ({
              value: opt.value,
              label: t(opt.labelKey, opt.fallback),
            }))}
          />
        </FormField>

        <FormField
          label={t('nutrition.fields.mealName', 'Tên món / thực đơn')}
          required
          error={nameError}
        >
          <Input
            value={name}
            onChange={(e) => {
              setName(e.target.value)
              setNameError(undefined)
            }}
            placeholder={t('nutrition.fields.mealNamePlaceholder', 'Ví dụ: Ức gà áp chảo + cơm gạo lứt')}
          />
        </FormField>

        <FormField label={t('nutrition.fields.portion', 'Khẩu phần')}>
          <Input
            value={portion}
            onChange={(e) => setPortion(e.target.value)}
            placeholder={t('nutrition.fields.portionPlaceholder', 'Ví dụ: 150g gà + 150g cơm')}
          />
        </FormField>

        <Grid cols={2} smCols={4} gap={2}>
          <FormField label="Kcal">
            <Input
              type="number"
              min={0}
              max={5000}
              value={calories}
              onChange={(e) => setCalories(e.target.value)}
            />
          </FormField>
          <FormField label="Protein (g)">
            <Input
              type="number"
              min={0}
              max={500}
              value={proteinG}
              onChange={(e) => setProteinG(e.target.value)}
            />
          </FormField>
          <FormField label="Carbs (g)">
            <Input
              type="number"
              min={0}
              max={1000}
              value={carbsG}
              onChange={(e) => setCarbsG(e.target.value)}
            />
          </FormField>
          <FormField label="Fat (g)">
            <Input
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
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={t('nutrition.fields.mealNotesPlaceholder', 'Cách chế biến hoặc thời điểm ăn...')}
          />
        </FormField>

        <Flex justify="end" gap={2} className="pt-2 border-t border-line-subtle">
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
