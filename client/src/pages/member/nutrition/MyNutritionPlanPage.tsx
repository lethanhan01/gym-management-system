import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import {
  Beef,
  CreditCard,
  Droplets,
  Flame,
  GlassWater,
  MessageSquare,
  UserCheck,
  Wheat,
} from 'lucide-react'
import { getApiError } from '@/lib/api-error'
import { queryKeys } from '@/lib/query-keys'
import { formatDate } from '@/utils/date'
import { memberService } from '@/services/member.service'
import chatService from '@/services/chat.service'
import { useMemberNutritionAssignments } from '@/hooks/queries/useNutritionQueries'
import type { NutritionPlanMeal } from '@/types/nutrition'
import { ButtonLink } from '@/components/ui/actions'
import { Badge, StatCard } from '@/components/ui/data-display'
import {
  Box,
  Flex,
  Grid,
  Page,
  PageEmptyState,
  PageErrorState,
  PageHeader,
  PageSkeleton,
} from '@/components/ui/layout'
import { TabsBar } from '@/components/ui/navigation'
import {
  formatFoodQuantity,
  getMealTypeSortWeight,
  getTodayIsoWeekdayVN,
  NUTRITION_GOAL_OPTIONS,
  NUTRITION_GOAL_TONES,
  NUTRITION_MEAL_TYPE_OPTIONS,
  WEEKDAY_OPTIONS,
} from '@/pages/trainer/nutrition/nutrition-labels'

export default function MyNutritionPlanPage() {
  const { t } = useTranslation('member')
  const [selectedDay, setSelectedDay] = useState<number>(() => getTodayIsoWeekdayVN())

  const profileQuery = useQuery({
    queryKey: queryKeys.members.profile(),
    queryFn: ({ signal }) => memberService.getProfile({ signal }),
  })
  const memberId = profileQuery.data?.memberId

  const assignmentsQuery = useMemberNutritionAssignments(memberId)
  const chatEligibilityQuery = useQuery({
    queryKey: ['chat', 'eligibility', memberId ?? 'me'],
    queryFn: () => chatService.getActiveConversation(),
    enabled: Boolean(memberId),
  })

  const activeAssignment = useMemo(
    () => assignmentsQuery.data?.find((item) => item.status === 'active') ?? null,
    [assignmentsQuery.data]
  )
  const plan = activeAssignment?.plan ?? null

  const visibleMeals = useMemo(() => {
    if (!plan) return []
    const filtered =
      plan.scheduleMode === 'weekly'
        ? plan.meals.filter((meal) => meal.dayOfWeek === selectedDay)
        : plan.meals.filter((meal) => meal.dayOfWeek == null)
    return [...filtered].sort(
      (a, b) =>
        getMealTypeSortWeight(a.mealType) - getMealTypeSortWeight(b.mealType) ||
        a.orderIndex - b.orderIndex
    )
  }, [plan, selectedDay])

  function getGoalLabel(goalType: NonNullable<typeof plan>['goalType']): string {
    const found = NUTRITION_GOAL_OPTIONS.find((item) => item.value === goalType)
    return found ? t(found.labelKey, found.fallback) : goalType
  }

  function getMealTypeLabel(mealType: NutritionPlanMeal['mealType']): string {
    const found = NUTRITION_MEAL_TYPE_OPTIONS.find((item) => item.value === mealType)
    return found ? t(found.labelKey, found.fallback) : mealType
  }

  // Q7: CTA EmptyState điều hướng thông minh theo trạng thái gói PT & PT chính
  const emptyCta = useMemo(() => {
    const eligibility = chatEligibilityQuery.data?.eligibility
    if (eligibility === 'READY') {
      return {
        to: '/member/chat',
        label: t('nutrition.empty.ctaChat', 'Nhắn tin nhờ PT tư vấn'),
        icon: <MessageSquare size={16} aria-hidden="true" />,
      }
    }
    if (eligibility === 'PT_NOT_SELECTED') {
      return {
        to: '/member/choose-trainer',
        label: t('nutrition.empty.ctaChooseTrainer', 'Chọn huấn luyện viên PT'),
        icon: <UserCheck size={16} aria-hidden="true" />,
      }
    }
    return {
      to: '/member/subscription/current',
      label: t('nutrition.empty.ctaUpgradePt', 'Xem gói tập kèm PT'),
      icon: <CreditCard size={16} aria-hidden="true" />,
    }
  }, [chatEligibilityQuery.data?.eligibility, t])

  if (profileQuery.isLoading || assignmentsQuery.isLoading) {
    return (
      <Page>
        <PageHeader
          eyebrow={t('nutrition.eyebrow', 'Dinh dưỡng')}
          title={t('nutrition.title', 'Giáo án dinh dưỡng của tôi')}
        />
        <PageSkeleton rows={5} />
      </Page>
    )
  }

  const loadError = profileQuery.error ?? assignmentsQuery.error
  if (loadError) {
    return (
      <Page>
        <PageHeader
          eyebrow={t('nutrition.eyebrow', 'Dinh dưỡng')}
          title={t('nutrition.title', 'Giáo án dinh dưỡng của tôi')}
        />
        <PageErrorState
          message={getApiError(loadError, t('nutrition.errorLoad', 'Không thể tải giáo án dinh dưỡng'))}
          onRetry={() => {
            void profileQuery.refetch()
            void assignmentsQuery.refetch()
          }}
        />
      </Page>
    )
  }

  return (
    <Page>
      <PageHeader
        eyebrow={t('nutrition.eyebrow', 'Dinh dưỡng')}
        title={t('nutrition.title', 'Giáo án dinh dưỡng của tôi')}
        description={t(
          'nutrition.description',
          'Theo dõi chỉ tiêu Kcal, Macro hằng ngày và thực đơn chi tiết do PT thiết kế riêng cho bạn.'
        )}
      />

      {!activeAssignment || !plan ? (
        <PageEmptyState
          title={t('nutrition.empty.title', 'Bạn chưa được gán giáo án dinh dưỡng')}
          description={t(
            'nutrition.empty.description',
            'Hãy trao đổi với huấn luyện viên PT để nhận thực đơn phù hợp với thể trạng và mục tiêu tập luyện.'
          )}
          action={
            <ButtonLink to={emptyCta.to} variant="primary">
              {emptyCta.icon}
              {emptyCta.label}
            </ButtonLink>
          }
        />
      ) : (
        <Box className="space-y-6">
          <section className="rounded-2xl border border-line-subtle bg-surface-card p-5 space-y-3">
            <Flex align="start" justify="between" wrap="wrap" gap={3}>
              <Box className="space-y-1.5">
                <Flex align="center" gap={2} wrap="wrap">
                  <h2 className="text-lg font-bold text-fg-primary">{plan.name}</h2>
                  <Badge tone={NUTRITION_GOAL_TONES[plan.goalType]} size="xs">
                    {getGoalLabel(plan.goalType)}
                  </Badge>
                </Flex>
                <p className="text-xs text-fg-secondary">
                  {t('nutrition.startedOn', 'Bắt đầu từ {{date}}', {
                    date: formatDate(activeAssignment.startDate),
                  })}
                  {activeAssignment.assignedByTrainerName
                    ? ` · PT: ${activeAssignment.assignedByTrainerName}`
                    : ''}
                </p>
              </Box>
              <ButtonLink to="/member/chat" variant="outline-green" size="sm">
                <MessageSquare size={15} aria-hidden="true" />
                {t('nutrition.askTrainer', 'Hỏi PT')}
              </ButtonLink>
            </Flex>
            {activeAssignment.notes ? (
              <p className="rounded-xl border border-line-subtle bg-surface-sunken p-3 text-sm text-fg-secondary">
                {activeAssignment.notes}
              </p>
            ) : null}
          </section>

          <Grid cols={2} smCols={3} lgCols={5} gap={3}>
            <StatCard
              icon={<Flame size={18} aria-hidden="true" />}
              label="Calories"
              value={plan.targetCalories != null ? `${plan.targetCalories} kcal` : '—'}
            />
            <StatCard
              icon={<Beef size={18} aria-hidden="true" />}
              label="Protein"
              value={plan.targetProteinG != null ? `${plan.targetProteinG} g` : '—'}
            />
            <StatCard
              icon={<Wheat size={18} aria-hidden="true" />}
              label="Carbs"
              value={plan.targetCarbsG != null ? `${plan.targetCarbsG} g` : '—'}
            />
            <StatCard
              icon={<Droplets size={18} aria-hidden="true" />}
              label="Fat"
              value={plan.targetFatG != null ? `${plan.targetFatG} g` : '—'}
            />
            <StatCard
              icon={<GlassWater size={18} aria-hidden="true" />}
              label={t('nutrition.water', 'Nước uống')}
              value={plan.targetWaterMl != null ? `${plan.targetWaterMl} ml` : '—'}
            />
          </Grid>

          <section className="space-y-4 rounded-2xl border border-line-subtle bg-surface-card p-5">
            <Flex align="center" justify="between" wrap="wrap" gap={3}>
              <h2 className="text-base font-bold text-fg-primary">
                {t('nutrition.mealsHeading', 'Thực đơn bữa ăn')}
              </h2>
              {plan.scheduleMode === 'weekly' ? (
                <TabsBar
                  variant="pills"
                  value={String(selectedDay)}
                  onChange={(v) => setSelectedDay(Number(v))}
                  aria-label={t('nutrition.weekdayTabs', 'Chọn thứ trong tuần')}
                  items={WEEKDAY_OPTIONS.map((d) => ({
                    value: String(d.value),
                    label: t(d.shortKey, d.shortFallback),
                  }))}
                />
              ) : null}
            </Flex>

            {visibleMeals.length === 0 ? (
              <p className="rounded-xl border border-line-subtle bg-surface-sunken p-6 text-center text-sm text-fg-secondary">
                {t('nutrition.noMealsForDay', 'Chưa có bữa ăn nào cho ngày này.')}
              </p>
            ) : (
              <ul className="space-y-3">
                {visibleMeals.map((meal) => {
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
        </Box>
      )}
    </Page>
  )
}
