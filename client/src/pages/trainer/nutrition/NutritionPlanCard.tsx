import { useTranslation } from 'react-i18next'
import { Copy, Pencil, Trash2, UserPlus } from 'lucide-react'
import type { NutritionPlan } from '@/types/nutrition'
import { Button, ButtonLink } from '@/components/ui/actions'
import { Badge, StatusBadge } from '@/components/ui/data-display'
import { Box, Flex } from '@/components/ui/layout'
import { NUTRITION_GOAL_OPTIONS, NUTRITION_GOAL_TONES } from './nutrition-labels'

interface NutritionPlanCardProps {
  readonly plan: NutritionPlan
  readonly isDuplicating: boolean
  readonly onDuplicate: (plan: NutritionPlan) => void
  readonly onAssign: (plan: NutritionPlan) => void
  readonly onDelete: (plan: NutritionPlan) => void
}

export function NutritionPlanCard({
  plan,
  isDuplicating,
  onDuplicate,
  onAssign,
  onDelete,
}: NutritionPlanCardProps) {
  const { t } = useTranslation('trainer')
  const goalOption = NUTRITION_GOAL_OPTIONS.find((item) => item.value === plan.goalType)
  const goalLabel = goalOption ? t(goalOption.labelKey, goalOption.fallback) : plan.goalType

  return (
    <article className="flex flex-col justify-between gap-4 rounded-2xl border border-border-default bg-surface-card p-5">
      <Box className="space-y-3">
        <Flex align="start" justify="between" gap={3}>
          <Box className="min-w-0">
            <h2 className="text-base font-bold text-fg-primary truncate">{plan.name}</h2>
            {plan.description ? (
              <p className="mt-1 text-xs text-fg-secondary line-clamp-2">{plan.description}</p>
            ) : null}
          </Box>
          <StatusBadge status={plan.status} />
        </Flex>

        <Flex wrap="wrap" gap={2}>
          <Badge tone={NUTRITION_GOAL_TONES[plan.goalType]} size="xs">
            {goalLabel}
          </Badge>
          <Badge tone="neutral" size="xs">
            {plan.scheduleMode === 'weekly'
              ? t('nutrition.scheduleModes.weeklyShort', 'Theo thứ (T2–CN)')
              : t('nutrition.scheduleModes.dailyShort', 'Hằng ngày')}
          </Badge>
          <Badge tone="neutral" size="xs">
            {t('nutrition.list.mealsCount', '{{count}} bữa', {
              count: plan.mealsSummary.totalMeals,
            })}
          </Badge>
          <Badge tone="info" size="xs">
            {t('nutrition.list.assignedCount', '{{count}} học viên', {
              count: plan.activeAssignmentsCount ?? 0,
            })}
          </Badge>
        </Flex>

        <p className="text-xs text-fg-secondary">
          {t('nutrition.list.targetSummary', 'Mục tiêu ngày')}:{' '}
          <strong className="text-fg-primary">
            {plan.targetCalories ?? '—'} kcal · P {plan.targetProteinG ?? '—'}g · C{' '}
            {plan.targetCarbsG ?? '—'}g · F {plan.targetFatG ?? '—'}g
          </strong>
        </p>
      </Box>

      <Flex wrap="wrap" gap={2} className="pt-3 border-t border-line-subtle">
        <ButtonLink
          to={`/trainer/nutrition-plans/${plan.planId}/builder`}
          variant="outline-green"
          size="sm"
        >
          <Pencil size={14} aria-hidden="true" />
          {plan.status === 'draft'
            ? t('nutrition.actions.editBuilder', 'Chỉnh sửa')
            : t('nutrition.actions.viewBuilder', 'Xem thực đơn')}
        </ButtonLink>

        <Button
          type="button"
          variant="outline-white"
          size="sm"
          onClick={() => onDuplicate(plan)}
          disabled={isDuplicating}
        >
          <Copy size={14} aria-hidden="true" />
          {t('nutrition.actions.duplicate', 'Nhân bản')}
        </Button>

        {plan.status === 'active' ? (
          <Button type="button" variant="primary" size="sm" onClick={() => onAssign(plan)}>
            <UserPlus size={14} aria-hidden="true" />
            {t('nutrition.actions.assign', 'Gán học viên')}
          </Button>
        ) : null}

        <Button type="button" variant="danger" size="sm" onClick={() => onDelete(plan)}>
          <Trash2 size={14} aria-hidden="true" />
          {t('nutrition.actions.delete', 'Xóa')}
        </Button>
      </Flex>
    </article>
  )
}
