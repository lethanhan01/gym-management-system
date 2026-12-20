import { useTranslation } from 'react-i18next'
import type { NutritionPlanMeal, NutritionScheduleMode } from '@/types/nutrition'
import { Badge } from '@/components/ui/data-display'
import { Flex, Grid } from '@/components/ui/layout'
import {
  NutritionWeekStrip,
  type NutritionDaySummary,
} from '@/components/nutrition/NutritionWeekStrip'
import {
  formatFoodQuantity,
  NUTRITION_MEAL_TYPE_OPTIONS,
  NUTRITION_MEAL_TYPE_TONES,
} from '@/pages/trainer/nutrition/nutrition-labels'

export interface MyNutritionMealsSectionProps {
  readonly scheduleMode: NutritionScheduleMode
  readonly selectedDay: number
  readonly todayDayOfWeek: number
  readonly onSelectDay: (day: number) => void
  readonly daySummaries: Readonly<Record<number, NutritionDaySummary>>
  readonly meals: NutritionPlanMeal[]
  readonly targetCalories?: number | null
}

interface MealCardProps {
  readonly meal: NutritionPlanMeal
  readonly mealTypeLabel: string
}

function MealCard({ meal, mealTypeLabel }: MealCardProps) {
  const mealItems = meal.items ?? []

  return (
    <li className="flex flex-col gap-2.5 rounded-xl border border-line-subtle bg-surface-sunken p-3.5">
      <header className="space-y-1">
        <Flex align="center" justify="between" gap={2}>
          <Badge tone={NUTRITION_MEAL_TYPE_TONES[meal.mealType]} size="xs">
            {mealTypeLabel}
          </Badge>
          <strong className="shrink-0 text-sm font-semibold tabular-nums text-fg-primary">
            {meal.calories ?? 0} kcal
          </strong>
        </Flex>
        <h3 className="text-sm font-semibold leading-snug text-fg-primary">{meal.name}</h3>
      </header>

      {mealItems.length > 0 ? (
        <ul className="divide-y divide-line-subtle border-y border-line-subtle py-0.5">
          {mealItems.map((item, idx) => (
            <li
              key={item.itemId}
              className="flex items-baseline justify-between gap-2 py-1 text-xs"
            >
              <p className="min-w-0 truncate text-fg-primary">
                <strong className="mr-1.5 font-semibold tabular-nums text-action-accent">
                  {idx + 1}.
                </strong>
                {item.foodName}
              </p>
              <strong className="shrink-0 font-medium tabular-nums text-fg-secondary">
                {formatFoodQuantity(item.quantity, item.unit)}
              </strong>
            </li>
          ))}
        </ul>
      ) : meal.portion ? (
        <p className="border-y border-line-subtle py-1.5 text-xs text-fg-secondary">
          {meal.portion}
        </p>
      ) : null}

      <footer className="mt-auto space-y-1 pt-0.5">
        <p className="text-xs font-medium tabular-nums text-fg-secondary">
          P {meal.proteinG ?? 0}g · C {meal.carbsG ?? 0}g · F {meal.fatG ?? 0}g
        </p>
        {meal.notes ? (
          <p className="text-xs leading-relaxed text-fg-muted md:line-clamp-2" title={meal.notes}>
            {meal.notes}
          </p>
        ) : null}
      </footer>
    </li>
  )
}

export function MyNutritionMealsSection({
  scheduleMode,
  selectedDay,
  todayDayOfWeek,
  onSelectDay,
  daySummaries,
  meals,
  targetCalories,
}: MyNutritionMealsSectionProps) {
  const { t } = useTranslation('member')

  function getMealTypeLabel(mealType: NutritionPlanMeal['mealType']): string {
    const found = NUTRITION_MEAL_TYPE_OPTIONS.find((item) => item.value === mealType)
    return found ? t(found.labelKey, found.fallback) : mealType
  }

  const dayTotals = meals.reduce(
    (acc, meal) => ({
      calories: acc.calories + (meal.calories ?? 0),
      proteinG: acc.proteinG + (meal.proteinG ?? 0),
      carbsG: acc.carbsG + (meal.carbsG ?? 0),
      fatG: acc.fatG + (meal.fatG ?? 0),
    }),
    { calories: 0, proteinG: 0, carbsG: 0, fatG: 0 }
  )

  const calorieSummary =
    targetCalories != null
      ? `${dayTotals.calories} / ${targetCalories} kcal`
      : `${dayTotals.calories} kcal`

  return (
    <section className="space-y-3.5 rounded-2xl border border-line-subtle bg-surface-card p-4">
      <h2 className="text-base font-bold text-fg-primary">
        {t('nutrition.mealsHeading', 'Thực đơn bữa ăn')}
      </h2>

      {scheduleMode === 'weekly' ? (
        <NutritionWeekStrip
          namespace="member"
          showCurrentWeekDates
          selectedDay={selectedDay}
          todayDayOfWeek={todayDayOfWeek}
          onSelectDay={onSelectDay}
          daySummaries={daySummaries}
          ariaLabel={t('nutrition.weekdayTabs', 'Chọn thứ trong tuần')}
        />
      ) : null}

      {meals.length > 0 ? (
        <Flex
          align="center"
          justify="between"
          wrap="wrap"
          gap={2}
          className="rounded-xl border border-line-subtle bg-surface-sunken px-3.5 py-2 text-xs"
        >
          <strong className="font-semibold tabular-nums text-fg-primary">
            {t('nutrition.daySummaryMeals', '{{count}} bữa', { count: meals.length })} ·{' '}
            {calorieSummary}
          </strong>
          <p className="font-medium tabular-nums text-fg-secondary">
            P {dayTotals.proteinG}g · C {dayTotals.carbsG}g · F {dayTotals.fatG}g
          </p>
        </Flex>
      ) : null}

      {meals.length === 0 ? (
        <p className="rounded-xl border border-line-subtle bg-surface-sunken p-6 text-center text-sm text-fg-secondary">
          {t('nutrition.noMealsForDay', 'Chưa có bữa ăn nào cho ngày này.')}
        </p>
      ) : (
        <Grid as="ul" cols={1} mdCols={2} xlCols={3} gap={3}>
          {meals.map((meal) => (
            <MealCard
              key={meal.mealId}
              meal={meal}
              mealTypeLabel={getMealTypeLabel(meal.mealType)}
            />
          ))}
        </Grid>
      )}
    </section>
  )
}
