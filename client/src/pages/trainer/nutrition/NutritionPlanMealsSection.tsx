import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Copy, Plus } from 'lucide-react'
import type { NutritionPlan, NutritionPlanMeal } from '@/types/nutrition'
import { Button } from '@/components/ui/actions'
import { Box, Flex, Grid } from '@/components/ui/layout'
import {
  NutritionWeekStrip,
  type NutritionDaySummary,
} from '@/components/nutrition/NutritionWeekStrip'
import { getMealTypeSortWeight, WEEKDAY_OPTIONS } from './nutrition-labels'
import { NutritionMealCard } from './NutritionMealCard'

export interface NutritionPlanMealsSectionProps {
  readonly plan: NutritionPlan
  readonly selectedDay: number
  readonly onSelectDay: (day: number) => void
  readonly isReadOnly: boolean
  readonly isDeletingMeal: boolean
  readonly onAddMeal: (targetDay: number | null) => void
  readonly onEditMeal: (meal: NutritionPlanMeal) => void
  readonly onDeleteMeal: (mealId: string) => void
  readonly onOpenCopyDay: (day: number) => void
}

export function NutritionPlanMealsSection({
  plan,
  selectedDay,
  onSelectDay,
  isReadOnly,
  isDeletingMeal,
  onAddMeal,
  onEditMeal,
  onDeleteMeal,
  onOpenCopyDay,
}: NutritionPlanMealsSectionProps) {
  const { t } = useTranslation('trainer')
  const isWeekly = plan.scheduleMode === 'weekly'

  const daySummaries = useMemo(() => {
    const map: Record<number, NutritionDaySummary> = {}
    for (const day of WEEKDAY_OPTIONS) {
      const fromSummary = plan.mealsSummary.byDay[String(day.value)]
      if (fromSummary) {
        map[day.value] = {
          mealCount: fromSummary.mealCount,
          calories: fromSummary.calories,
        }
        continue
      }
      const dayMeals = plan.meals.filter((meal) => meal.dayOfWeek === day.value)
      map[day.value] = {
        mealCount: dayMeals.length,
        calories: dayMeals.reduce((sum, meal) => sum + (meal.calories ?? 0), 0),
      }
    }
    return map as Readonly<Record<number, NutritionDaySummary>>
  }, [plan.meals, plan.mealsSummary.byDay])

  const visibleMeals = useMemo(() => {
    const filtered = isWeekly
      ? plan.meals.filter((meal) => meal.dayOfWeek === selectedDay)
      : plan.meals.filter((meal) => meal.dayOfWeek == null)
    return [...filtered].sort(
      (a, b) =>
        getMealTypeSortWeight(a.mealType) - getMealTypeSortWeight(b.mealType) ||
        a.orderIndex - b.orderIndex
    )
  }, [isWeekly, plan.meals, selectedDay])

  const dayTotals = visibleMeals.reduce(
    (acc, meal) => ({
      calories: acc.calories + (meal.calories ?? 0),
      proteinG: acc.proteinG + (meal.proteinG ?? 0),
      carbsG: acc.carbsG + (meal.carbsG ?? 0),
      fatG: acc.fatG + (meal.fatG ?? 0),
    }),
    { calories: 0, proteinG: 0, carbsG: 0, fatG: 0 }
  )

  const calorieSummary =
    plan.targetCalories != null
      ? `${dayTotals.calories} / ${plan.targetCalories} kcal`
      : `${dayTotals.calories} kcal`

  const targetDayForAdd = isWeekly ? selectedDay : null

  return (
    <section className="space-y-3.5 rounded-2xl border border-line-subtle bg-surface-card p-4">
      <Flex align="center" justify="between" wrap="wrap" gap={3}>
        <h2 className="text-base font-bold text-fg-primary">
          {t('nutrition.builder.mealsTitle', 'Thực đơn bữa ăn')}
        </h2>
        {!isReadOnly ? (
          <Flex align="center" wrap="wrap" gap={2}>
            {isWeekly && visibleMeals.length > 0 ? (
              <Button
                type="button"
                variant="outline-white"
                size="sm"
                onClick={() => onOpenCopyDay(selectedDay)}
              >
                <Copy size={14} aria-hidden="true" />
                {t('nutrition.actions.copyDay', 'Sao chép sang ngày khác')}
              </Button>
            ) : null}
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={() => onAddMeal(targetDayForAdd)}
            >
              <Plus size={15} aria-hidden="true" />
              {t('nutrition.actions.addMeal', 'Thêm bữa ăn')}
            </Button>
          </Flex>
        ) : null}
      </Flex>

      {isWeekly ? (
        <NutritionWeekStrip
          namespace="trainer"
          showCurrentWeekDates={false}
          selectedDay={selectedDay}
          onSelectDay={onSelectDay}
          daySummaries={daySummaries}
          ariaLabel={t('nutrition.builder.weekdayTabs', 'Chọn ngày trong tuần')}
        />
      ) : null}

      {visibleMeals.length > 0 ? (
        <Flex
          align="center"
          justify="between"
          wrap="wrap"
          gap={2}
          className="rounded-xl border border-line-subtle bg-surface-sunken px-3.5 py-2 text-xs"
        >
          <strong className="font-semibold tabular-nums text-fg-primary">
            {t('nutrition.builder.daySummaryMeals', '{{count}} bữa', { count: visibleMeals.length })}{' '}
            · {calorieSummary}
          </strong>
          <p className="font-medium tabular-nums text-fg-secondary">
            P {dayTotals.proteinG}g · C {dayTotals.carbsG}g · F {dayTotals.fatG}g
          </p>
        </Flex>
      ) : null}

      {visibleMeals.length === 0 ? (
        <Box className="space-y-2 rounded-xl border border-dashed border-line-subtle bg-surface-sunken p-6 text-center">
          <p className="text-sm text-fg-secondary">
            {t('nutrition.builder.noMealsForDay', 'Chưa có bữa ăn nào cho ngày này.')}
          </p>
          {!isReadOnly ? (
            <Button
              type="button"
              variant="text-accent"
              size="sm"
              onClick={() => onAddMeal(targetDayForAdd)}
            >
              <Plus size={14} aria-hidden="true" />
              {t('nutrition.actions.addFirstMeal', 'Thêm bữa ăn đầu tiên')}
            </Button>
          ) : null}
        </Box>
      ) : (
        <Grid as="ul" cols={1} mdCols={2} xlCols={3} gap={3}>
          {visibleMeals.map((meal) => (
            <NutritionMealCard
              key={meal.mealId}
              planId={plan.planId}
              meal={meal}
              isReadOnly={isReadOnly}
              isDeletingMeal={isDeletingMeal}
              onEditMeal={onEditMeal}
              onDeleteMeal={onDeleteMeal}
            />
          ))}
        </Grid>
      )}
    </section>
  )
}
