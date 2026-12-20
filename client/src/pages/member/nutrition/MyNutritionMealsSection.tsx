import { useTranslation } from 'react-i18next'
import type { NutritionPlanMeal, NutritionScheduleMode } from '@/types/nutrition'
import { Badge } from '@/components/ui/data-display'
import { Flex } from '@/components/ui/layout'
import { TabsBar } from '@/components/ui/navigation'
import {
  formatFoodQuantity,
  NUTRITION_MEAL_TYPE_OPTIONS,
  WEEKDAY_OPTIONS,
} from '@/pages/trainer/nutrition/nutrition-labels'

interface MyNutritionMealsSectionProps {
  readonly scheduleMode: NutritionScheduleMode
  readonly selectedDay: number
  readonly onSelectDay: (day: number) => void
  readonly meals: NutritionPlanMeal[]
}

export function MyNutritionMealsSection({
  scheduleMode,
  selectedDay,
  onSelectDay,
  meals,
}: MyNutritionMealsSectionProps) {
  const { t } = useTranslation('member')

  function getMealTypeLabel(mealType: NutritionPlanMeal['mealType']): string {
    const found = NUTRITION_MEAL_TYPE_OPTIONS.find((item) => item.value === mealType)
    return found ? t(found.labelKey, found.fallback) : mealType
  }

  return (
    <section className="space-y-4 rounded-2xl border border-line-subtle bg-surface-card p-5">
      <Flex align="center" justify="between" wrap="wrap" gap={3}>
        <h2 className="text-base font-bold text-fg-primary">
          {t('nutrition.mealsHeading', 'Thực đơn bữa ăn')}
        </h2>
        {scheduleMode === 'weekly' ? (
          <TabsBar
            variant="pills"
            value={String(selectedDay)}
            onChange={(v) => onSelectDay(Number(v))}
            aria-label={t('nutrition.weekdayTabs', 'Chọn thứ trong tuần')}
            items={WEEKDAY_OPTIONS.map((d) => ({
              value: String(d.value),
              label: t(d.shortKey, d.shortFallback),
            }))}
          />
        ) : null}
      </Flex>

      {meals.length === 0 ? (
        <p className="rounded-xl border border-line-subtle bg-surface-sunken p-6 text-center text-sm text-fg-secondary">
          {t('nutrition.noMealsForDay', 'Chưa có bữa ăn nào cho ngày này.')}
        </p>
      ) : (
        <ul className="space-y-3">
          {meals.map((meal) => {
            const mealItems = meal.items ?? []
            return (
              <li
                key={meal.mealId}
                className="rounded-xl border border-line-subtle bg-surface-sunken p-4 space-y-2.5"
              >
                <Flex align="center" justify="between" wrap="wrap" gap={2}>
                  <Flex align="center" gap={2} wrap="wrap">
                    <Badge tone="info" size="xs">
                      {getMealTypeLabel(meal.mealType)}
                    </Badge>
                    <strong className="text-sm text-fg-primary">{meal.name}</strong>
                  </Flex>
                  {mealItems.length === 0 && meal.portion ? (
                    <Badge tone="neutral" size="xs">
                      {meal.portion}
                    </Badge>
                  ) : null}
                </Flex>
                <p className="text-xs text-fg-secondary">
                  {meal.calories ?? 0} kcal · P {meal.proteinG ?? 0}g · C {meal.carbsG ?? 0}g · F{' '}
                  {meal.fatG ?? 0}g
                </p>
                {mealItems.length > 0 ? (
                  <ul className="space-y-1.5">
                    {mealItems.map((item, idx) => (
                      <li
                        key={item.itemId}
                        className="flex items-center justify-between gap-2 rounded-lg border border-line-subtle bg-surface-card px-3 py-1.5 text-xs"
                      >
                        <Flex align="center" gap={2} className="min-w-0">
                          <strong className="text-action-accent">{idx + 1}.</strong>
                          <p className="truncate text-fg-primary">{item.foodName}</p>
                        </Flex>
                        <Badge tone="neutral" size="xs">
                          {formatFoodQuantity(item.quantity, item.unit)}
                        </Badge>
                      </li>
                    ))}
                  </ul>
                ) : null}
                {meal.notes ? <p className="text-xs text-fg-muted">{meal.notes}</p> : null}
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
