import { useTranslation } from 'react-i18next'
import { MessageSquare, UtensilsCrossed } from 'lucide-react'
import { formatDate } from '@/utils/date'
import type { MemberNutritionAssignment } from '@/types/nutrition'
import { Button, ButtonLink } from '@/components/ui/actions'
import { Badge, StatusBadge } from '@/components/ui/data-display'
import { Box, Flex, Grid, PageEmptyState } from '@/components/ui/layout'
import {
  NUTRITION_GOAL_OPTIONS,
  NUTRITION_GOAL_TONES,
} from '../../nutrition/nutrition-labels'

export interface StudentNutritionTabProps {
  studentId: string
  activeAssignment: MemberNutritionAssignment | null
  historyAssignments: MemberNutritionAssignment[]
  onOpenAssign: () => void
  onOpenUnassign: () => void
}

export function StudentNutritionTab({
  studentId,
  activeAssignment,
  historyAssignments,
  onOpenAssign,
  onOpenUnassign,
}: Readonly<StudentNutritionTabProps>) {
  const { t } = useTranslation('trainer')
  const plan = activeAssignment?.plan ?? null

  function getGoalLabel(goalType: NonNullable<typeof plan>['goalType']): string {
    const found = NUTRITION_GOAL_OPTIONS.find((item) => item.value === goalType)
    return found ? t(found.labelKey, found.fallback) : goalType
  }

  return (
    <Box className="space-y-5">
      <Flex justify="end" wrap="wrap" gap={2}>
        <ButtonLink variant="outline-green" to={`/trainer/chat?memberId=${studentId}`}>
          <MessageSquare size={16} aria-hidden="true" />
          {t('nutrition.studentTab.consultInChat', 'Tư vấn qua tin nhắn')}
        </ButtonLink>
        <Button type="button" variant="primary" onClick={onOpenAssign}>
          <UtensilsCrossed size={16} aria-hidden="true" />
          {t('nutrition.studentTab.assignNew', 'Gán giáo án dinh dưỡng')}
        </Button>
      </Flex>

      {!activeAssignment || !plan ? (
        <PageEmptyState
          title={t('nutrition.studentTab.noActiveTitle', 'Chưa gán giáo án dinh dưỡng')}
          description={t(
            'nutrition.studentTab.noActiveDesc',
            'Gán một giáo án dinh dưỡng đang hoạt động hoặc nhắn tin tư vấn trực tiếp cho học viên.'
          )}
        />
      ) : (
        <section className="rounded-2xl border border-border-default bg-surface-card p-6 space-y-5">
          <Flex as="header" wrap="wrap" align="start" justify="between" gap={4}>
            <Box className="space-y-2">
              <Flex align="center" gap={2} wrap="wrap">
                <h2 className="text-xl font-bold text-fg-primary">{plan.name}</h2>
                <Badge tone={NUTRITION_GOAL_TONES[plan.goalType]} size="xs">
                  {getGoalLabel(plan.goalType)}
                </Badge>
                <Badge tone="neutral" size="xs">
                  {plan.scheduleMode === 'weekly'
                    ? t('nutrition.scheduleModes.weeklyShort', 'Theo thứ (T2–CN)')
                    : t('nutrition.scheduleModes.dailyShort', 'Hằng ngày')}
                </Badge>
              </Flex>
              <p className="text-xs text-fg-secondary">
                {t('nutrition.studentTab.startedOn', 'Bắt đầu từ {{date}}', {
                  date: formatDate(activeAssignment.startDate),
                })}{' '}
                ·{' '}
                {t('nutrition.list.mealsCount', '{{count}} bữa', {
                  count: plan.mealsSummary.totalMeals,
                })}
              </p>
              {activeAssignment.notes ? (
                <p className="text-sm text-fg-secondary">{activeAssignment.notes}</p>
              ) : null}
            </Box>

            <Flex align="center" gap={2}>
              <ButtonLink
                to={`/trainer/nutrition-plans/${plan.planId}/builder`}
                variant="outline-white"
                size="sm"
              >
                {t('nutrition.actions.viewBuilder', 'Xem thực đơn')}
              </ButtonLink>
              <Button type="button" variant="danger" size="sm" onClick={onOpenUnassign}>
                {t('nutrition.studentTab.unassign', 'Gỡ gán')}
              </Button>
            </Flex>
          </Flex>

          <Grid cols={2} smCols={5} gap={3}>
            <Box className="rounded-xl border border-line-subtle bg-surface-sunken p-3 text-center">
              <p className="text-xs text-fg-dim">Kcal</p>
              <p className="mt-1 text-base font-bold text-fg-primary">
                {plan.targetCalories ?? '—'}
              </p>
            </Box>
            <Box className="rounded-xl border border-line-subtle bg-surface-sunken p-3 text-center">
              <p className="text-xs text-fg-dim">Protein</p>
              <p className="mt-1 text-base font-bold text-fg-primary">
                {plan.targetProteinG != null ? `${plan.targetProteinG}g` : '—'}
              </p>
            </Box>
            <Box className="rounded-xl border border-line-subtle bg-surface-sunken p-3 text-center">
              <p className="text-xs text-fg-dim">Carbs</p>
              <p className="mt-1 text-base font-bold text-fg-primary">
                {plan.targetCarbsG != null ? `${plan.targetCarbsG}g` : '—'}
              </p>
            </Box>
            <Box className="rounded-xl border border-line-subtle bg-surface-sunken p-3 text-center">
              <p className="text-xs text-fg-dim">Fat</p>
              <p className="mt-1 text-base font-bold text-fg-primary">
                {plan.targetFatG != null ? `${plan.targetFatG}g` : '—'}
              </p>
            </Box>
            <Box className="rounded-xl border border-line-subtle bg-surface-sunken p-3 text-center">
              <p className="text-xs text-fg-dim">{t('nutrition.fields.waterMl', 'Nước (ml)')}</p>
              <p className="mt-1 text-base font-bold text-fg-primary">
                {plan.targetWaterMl != null ? `${plan.targetWaterMl}ml` : '—'}
              </p>
            </Box>
          </Grid>
        </section>
      )}

      {historyAssignments.length > 0 ? (
        <section className="rounded-2xl border border-border-default bg-surface-card p-6">
          <h2 className="mb-4 text-lg font-bold text-fg-primary">
            {t('nutrition.studentTab.historyTitle', 'Lịch sử giáo án dinh dưỡng')}
          </h2>
          <ul className="space-y-3">
            {historyAssignments.map((item) => (
              <li
                key={item.assignmentId}
                className="flex items-center justify-between gap-4 rounded-xl border border-line-subtle p-3"
              >
                <Box>
                  <p className="text-sm font-medium text-fg-primary">
                    {item.plan?.name ?? t('nutrition.studentTab.planDeleted', 'Giáo án đã xóa')}
                  </p>
                  <p className="text-xs text-fg-dim">
                    {t('nutrition.studentTab.startedOn', 'Bắt đầu từ {{date}}', {
                      date: formatDate(item.startDate),
                    })}
                  </p>
                </Box>
                <StatusBadge status={item.status} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </Box>
  )
}
