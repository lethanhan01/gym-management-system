import { useTranslation } from 'react-i18next'
import type { NutritionPlan, NutritionPlanMeal } from '@/types/nutrition'
import { Button } from '@/components/ui/actions'
import { Badge } from '@/components/ui/data-display'
import { FormField, Select, Textarea } from '@/components/ui/forms'
import { Box, Flex } from '@/components/ui/layout'
import { TabsBar } from '@/components/ui/navigation'
import {
  formatFoodQuantity,
  NUTRITION_MEAL_TYPE_OPTIONS,
  WEEKDAY_OPTIONS,
} from '@/pages/trainer/nutrition/nutrition-labels'

export interface NutritionConsultMealTabProps {
  activePlan: NutritionPlan | null
  selectedDay: number
  availableMeals: NutritionPlanMeal[]
  mealId: string
  selectedMeal: NutritionPlanMeal | null
  mealNotes: string
  mealError?: string
  onChangeDay: (day: number) => void
  onChangeMealId: (mealId: string) => void
  onChangeMealNotes: (notes: string) => void
  onGoToAssignPlan: () => void
}

function formatMealMacroLine(meal: NutritionPlanMeal): string | null {
  const parts: string[] = []
  if (meal.calories != null) parts.push(`${meal.calories} kcal`)
  if (meal.proteinG != null) parts.push(`P ${meal.proteinG}g`)
  if (meal.carbsG != null) parts.push(`C ${meal.carbsG}g`)
  if (meal.fatG != null) parts.push(`F ${meal.fatG}g`)
  return parts.length > 0 ? parts.join(' · ') : null
}

export function NutritionConsultMealTab({
  activePlan,
  selectedDay,
  availableMeals,
  mealId,
  selectedMeal,
  mealNotes,
  mealError,
  onChangeDay,
  onChangeMealId,
  onChangeMealNotes,
  onGoToAssignPlan,
}: Readonly<NutritionConsultMealTabProps>) {
  const { t } = useTranslation('chat')
  const { t: tTrainer } = useTranslation('trainer')

  if (!activePlan) {
    return (
      <section className="rounded-xl border border-line-subtle bg-surface-sunken p-4 text-sm space-y-3">
        <p className="text-fg-secondary">
          {t(
            'nutritionConsult.noActivePlanForMeal',
            'Học viên chưa được gán giáo án dinh dưỡng đang hoạt động.'
          )}
        </p>
        <Button type="button" variant="outline-green" size="sm" onClick={onGoToAssignPlan}>
          {t('nutritionConsult.goToAssignPlan', 'Chuyển sang gán giáo án')}
        </Button>
      </section>
    )
  }

  function getMealTypeLabel(mealType: NutritionPlanMeal['mealType']): string {
    const found = NUTRITION_MEAL_TYPE_OPTIONS.find((item) => item.value === mealType)
    return found ? tTrainer(found.labelKey, found.fallback) : mealType
  }

  const macroLine = selectedMeal ? formatMealMacroLine(selectedMeal) : null
  const previewItems = selectedMeal?.items ?? []

  return (
    <Box className="space-y-3">
      {activePlan.scheduleMode === 'weekly' ? (
        <TabsBar
          variant="pills"
          value={String(selectedDay)}
          onChange={(v) => onChangeDay(Number(v))}
          aria-label={t('nutritionConsult.mealDayAria', 'Chọn ngày trong tuần')}
          items={WEEKDAY_OPTIONS.map((d) => ({
            value: String(d.value),
            label: tTrainer(d.shortKey, d.shortFallback),
          }))}
        />
      ) : null}

      {availableMeals.length === 0 ? (
        <p className="rounded-xl border border-line-subtle bg-surface-sunken p-4 text-sm text-fg-secondary">
          {t('nutritionConsult.noMealsForDay', 'Không có bữa ăn nào cho ngày đã chọn.')}
        </p>
      ) : (
        <>
          <FormField
            label={t('nutritionConsult.selectMealLabel', 'Chọn bữa ăn trong giáo án hiện tại')}
            required
            error={mealError}
          >
            <Select
              aria-label={t(
                'nutritionConsult.selectMealLabel',
                'Chọn bữa ăn trong giáo án hiện tại'
              )}
              value={mealId}
              onValueChange={onChangeMealId}
              placeholder={t('nutritionConsult.selectMealPlaceholder', 'Chọn bữa ăn...')}
              options={availableMeals.map((meal) => ({
                value: meal.mealId,
                label:
                  meal.calories != null
                    ? `[${getMealTypeLabel(meal.mealType)}] ${meal.name} (${meal.calories} kcal)`
                    : `[${getMealTypeLabel(meal.mealType)}] ${meal.name}`,
              }))}
            />
          </FormField>

          {selectedMeal ? (
            <section className="rounded-xl border border-line-subtle bg-surface-sunken p-3 text-xs space-y-2">
              <Flex align="center" justify="between" wrap="wrap" gap={2}>
                <strong className="text-fg-primary">
                  {t('nutritionConsult.mealPreviewTitle', 'Chi tiết bữa ăn sẽ gửi')}
                </strong>
                {macroLine ? (
                  <Badge tone="info" size="xs">
                    {macroLine}
                  </Badge>
                ) : null}
              </Flex>

              {previewItems.length > 0 ? (
                <ul className="space-y-1 text-fg-primary">
                  {previewItems.map((item, idx) => (
                    <li key={item.itemId} className="flex items-center justify-between gap-2">
                      <p className="truncate">
                        {idx + 1}. {item.foodName}
                      </p>
                      <Badge tone="neutral" size="xs">
                        {formatFoodQuantity(item.quantity, item.unit)}
                      </Badge>
                    </li>
                  ))}
                </ul>
              ) : selectedMeal.portion ? (
                <p className="text-fg-secondary">{selectedMeal.portion}</p>
              ) : null}
            </section>
          ) : null}

          <FormField
            label={t(
              'nutritionConsult.mealNotesLabel',
              'Ghi chú chế biến / nhắn thêm cho học viên'
            )}
          >
            <Textarea
              aria-label={t(
                'nutritionConsult.mealNotesLabel',
                'Ghi chú chế biến / nhắn thêm cho học viên'
              )}
              rows={3}
              value={mealNotes}
              onChange={(e) => onChangeMealNotes(e.target.value)}
              placeholder={t(
                'nutritionConsult.mealNotesPlaceholder',
                'Chỉnh sửa hướng dẫn chế biến hoặc để trống...'
              )}
            />
          </FormField>
        </>
      )}
    </Box>
  )
}
