import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Copy, Plus } from 'lucide-react'
import type { MacroBucketSummary, NutritionPlanMeal } from '@/types/nutrition'
import { Button } from '@/components/ui/actions'
import { Box, Flex } from '@/components/ui/layout'
import { getMealTypeSortWeight } from './nutrition-labels'
import { NutritionMealCard } from './NutritionMealCard'

export interface NutritionDayCardProps {
  planId: string
  dayOfWeek: number | null
  title: string
  eyebrow?: string
  meals: NutritionPlanMeal[]
  totals: MacroBucketSummary
  targetCalories: number | null
  isReadOnly: boolean
  canCopyDay: boolean
  isDeletingMeal: boolean
  onAddMeal: (dayOfWeek: number | null) => void
  onEditMeal: (meal: NutritionPlanMeal) => void
  onDeleteMeal: (mealId: string) => void
  onOpenCopyDay?: (dayOfWeek: number) => void
}

export function NutritionDayCard({
  planId,
  dayOfWeek,
  title,
  eyebrow,
  meals,
  totals,
  targetCalories,
  isReadOnly,
  canCopyDay,
  isDeletingMeal,
  onAddMeal,
  onEditMeal,
  onDeleteMeal,
  onOpenCopyDay,
}: Readonly<NutritionDayCardProps>) {
  const { t } = useTranslation('trainer')

  const sortedMeals = useMemo(
    () =>
      [...meals].sort(
        (a, b) =>
          getMealTypeSortWeight(a.mealType) - getMealTypeSortWeight(b.mealType) ||
          a.orderIndex - b.orderIndex
      ),
    [meals]
  )

  return (
    <section className="space-y-4 rounded-2xl border border-border-default bg-surface-card p-5">
      <Flex
        as="header"
        align="start"
        justify="between"
        wrap="wrap"
        gap={3}
        className="border-b border-line-subtle pb-4"
      >
        <Box className="space-y-1">
          {eyebrow ? (
            <p className="text-xs font-semibold uppercase tracking-wider text-action-accent">
              {eyebrow}
            </p>
          ) : null}
          <h3 className="text-base font-bold text-fg-primary">{title}</h3>
          <p className="text-xs text-fg-secondary">
            {t('nutrition.builder.actualVsTarget', 'Tổng thực tế')}:{' '}
            <strong className="text-fg-primary">
              {totals.calories} kcal · P {totals.proteinG}g · C {totals.carbsG}g · F {totals.fatG}g
            </strong>
            {targetCalories ? ` / ${targetCalories} kcal` : ''}
          </p>
        </Box>

        {!isReadOnly ? (
          <Flex align="center" wrap="wrap" gap={2}>
            {canCopyDay && dayOfWeek != null && sortedMeals.length > 0 && onOpenCopyDay ? (
              <Button
                type="button"
                variant="outline-white"
                size="sm"
                onClick={() => onOpenCopyDay(dayOfWeek)}
              >
                <Copy size={14} aria-hidden="true" />
                {t('nutrition.actions.copyDay', 'Sao chép sang ngày khác')}
              </Button>
            ) : null}
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={() => onAddMeal(dayOfWeek)}
            >
              <Plus size={15} aria-hidden="true" />
              {t('nutrition.actions.addMeal', 'Thêm bữa ăn')}
            </Button>
          </Flex>
        ) : null}
      </Flex>

      {sortedMeals.length === 0 ? (
        <Box className="rounded-xl border border-dashed border-line-subtle bg-surface-sunken p-5 text-center space-y-2">
          <p className="text-sm text-fg-secondary">
            {t('nutrition.builder.noMealsForDay', 'Chưa có bữa ăn nào cho ngày này.')}
          </p>
          {!isReadOnly ? (
            <Button
              type="button"
              variant="text-accent"
              size="sm"
              onClick={() => onAddMeal(dayOfWeek)}
            >
              <Plus size={14} aria-hidden="true" />
              {t('nutrition.actions.addFirstMeal', 'Thêm bữa ăn đầu tiên')}
            </Button>
          ) : null}
        </Box>
      ) : (
        <Box className="space-y-3">
          {sortedMeals.map((meal) => (
            <NutritionMealCard
              key={meal.mealId}
              planId={planId}
              meal={meal}
              isReadOnly={isReadOnly}
              isDeletingMeal={isDeletingMeal}
              onEditMeal={onEditMeal}
              onDeleteMeal={onDeleteMeal}
            />
          ))}
        </Box>
      )}
    </section>
  )
}
