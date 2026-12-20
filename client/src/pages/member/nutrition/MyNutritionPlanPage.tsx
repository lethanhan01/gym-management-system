import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import {
  CreditCard,
  MessageSquare,
  UserCheck,
} from 'lucide-react'
import { getApiError } from '@/lib/api-error'
import { queryKeys } from '@/lib/query-keys'
import { formatDate } from '@/utils/date'
import { memberService } from '@/services/member.service'
import chatService from '@/services/chat.service'
import { useMemberNutritionAssignments } from '@/hooks/queries/useNutritionQueries'
import { ButtonLink } from '@/components/ui/actions'
import { Badge } from '@/components/ui/data-display'
import {
  Box,
  Flex,
  Page,
  PageEmptyState,
  PageErrorState,
  PageHeader,
  PageSkeleton,
} from '@/components/ui/layout'
import { NutritionMacroStatGrid } from '@/components/nutrition/NutritionMacroStatGrid'
import type { NutritionDaySummary } from '@/components/nutrition/NutritionWeekStrip'
import {
  getMealTypeSortWeight,
  getTodayIsoWeekdayVN,
  NUTRITION_GOAL_OPTIONS,
  NUTRITION_GOAL_TONES,
} from '@/pages/trainer/nutrition/nutrition-labels'
import { MyNutritionMealsSection } from './MyNutritionMealsSection'

export default function MyNutritionPlanPage() {
  const { t } = useTranslation('member')
  const todayDayOfWeek = useMemo(() => getTodayIsoWeekdayVN(), [])
  const [selectedDay, setSelectedDay] = useState<number>(todayDayOfWeek)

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

  const daySummaries = useMemo(() => {
    const map: Record<number, { mealCount: number; calories: number }> = {}
    if (!plan) return map
    for (const meal of plan.meals) {
      if (meal.dayOfWeek == null) continue
      const current = map[meal.dayOfWeek] ?? { mealCount: 0, calories: 0 }
      map[meal.dayOfWeek] = {
        mealCount: current.mealCount + 1,
        calories: current.calories + (meal.calories ?? 0),
      }
    }
    return map as Readonly<Record<number, NutritionDaySummary>>
  }, [plan])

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
        <Box className="space-y-4">
          <section className="rounded-2xl border border-line-subtle bg-surface-card p-4 space-y-2.5">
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

          <NutritionMacroStatGrid
            targetCalories={plan.targetCalories}
            targetProteinG={plan.targetProteinG}
            targetCarbsG={plan.targetCarbsG}
            targetFatG={plan.targetFatG}
            targetWaterMl={plan.targetWaterMl}
            waterLabel={t('nutrition.water', 'Nước uống')}
          />

          <MyNutritionMealsSection
            scheduleMode={plan.scheduleMode}
            selectedDay={selectedDay}
            todayDayOfWeek={todayDayOfWeek}
            onSelectDay={setSelectedDay}
            daySummaries={daySummaries}
            meals={visibleMeals}
            targetCalories={plan.targetCalories}
          />
        </Box>
      )}
    </Page>
  )
}
