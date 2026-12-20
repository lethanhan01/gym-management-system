import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import type {
  MacroBucketSummary,
  NutritionPlan,
  NutritionPlanMeal,
} from '@/types/nutrition'
import { Box, Flex } from '@/components/ui/layout'
import { TabsBar } from '@/components/ui/navigation'
import { NutritionDayCard } from './NutritionDayCard'
import { WEEKDAY_OPTIONS } from './nutrition-labels'

const EMPTY_TOTALS: MacroBucketSummary = {
  calories: 0,
  proteinG: 0,
  carbsG: 0,
  fatG: 0,
  mealCount: 0,
}

interface NutritionPlanMealsSectionProps {
  readonly plan: NutritionPlan
  readonly dayFilter: string
  readonly onChangeDayFilter: (value: string) => void
  readonly isReadOnly: boolean
  readonly isDeletingMeal: boolean
  readonly onAddMeal: (targetDay: number | null) => void
  readonly onEditMeal: (meal: NutritionPlanMeal) => void
  readonly onDeleteMeal: (mealId: string) => void
  readonly onOpenCopyDay: (day: number) => void
}

export function NutritionPlanMealsSection({
  plan,
  dayFilter,
  onChangeDayFilter,
  isReadOnly,
  isDeletingMeal,
  onAddMeal,
  onEditMeal,
  onDeleteMeal,
  onOpenCopyDay,
}: NutritionPlanMealsSectionProps) {
  const { t } = useTranslation('trainer')

  const visibleWeekdays = useMemo(() => {
    if (dayFilter === 'all') return WEEKDAY_OPTIONS
    const dayNum = Number(dayFilter)
    return WEEKDAY_OPTIONS.filter((opt) => opt.value === dayNum)
  }, [dayFilter])

  return (
    <Box className="space-y-4">
      <Flex align="center" justify="between" wrap="wrap" gap={3}>
        <h2 className="text-lg font-bold text-fg-primary">
          {t('nutrition.builder.mealsTitle', 'Thực đơn bữa ăn')}
        </h2>
        {plan.scheduleMode === 'weekly' ? (
          <TabsBar
            variant="pills"
            value={dayFilter}
            onChange={onChangeDayFilter}
            aria-label={t('nutrition.builder.weekdayTabs', 'Chọn ngày trong tuần')}
            items={[
              { value: 'all', label: t('nutrition.builder.allDays', 'Tất cả 7 ngày') },
              ...WEEKDAY_OPTIONS.map((d) => ({
                value: String(d.value),
                label: t(d.shortKey, d.shortFallback),
              })),
            ]}
          />
        ) : null}
      </Flex>

      {plan.scheduleMode === 'weekly' ? (
        <Box className="space-y-5">
          {visibleWeekdays.map((day) => (
            <NutritionDayCard
              key={day.value}
              planId={plan.planId}
              dayOfWeek={day.value}
              eyebrow={t('nutrition.builder.dayEyebrow', 'Ngày {{n}} / 7', { n: day.value })}
              title={t(day.fullKey, day.fullFallback)}
              meals={plan.meals.filter((meal) => meal.dayOfWeek === day.value)}
              totals={plan.mealsSummary.byDay[String(day.value)] ?? EMPTY_TOTALS}
              targetCalories={plan.targetCalories}
              isReadOnly={isReadOnly}
              canCopyDay
              isDeletingMeal={isDeletingMeal}
              onAddMeal={onAddMeal}
              onEditMeal={onEditMeal}
              onDeleteMeal={onDeleteMeal}
              onOpenCopyDay={onOpenCopyDay}
            />
          ))}
        </Box>
      ) : (
        <NutritionDayCard
          planId={plan.planId}
          dayOfWeek={null}
          title={t('nutrition.builder.dailyMenuTitle', 'Thực đơn áp dụng hằng ngày')}
          meals={plan.meals.filter((meal) => meal.dayOfWeek == null)}
          totals={plan.mealsSummary.byDay.daily ?? EMPTY_TOTALS}
          targetCalories={plan.targetCalories}
          isReadOnly={isReadOnly}
          canCopyDay={false}
          isDeletingMeal={isDeletingMeal}
          onAddMeal={onAddMeal}
          onEditMeal={onEditMeal}
          onDeleteMeal={onDeleteMeal}
        />
      )}
    </Box>
  )
}
