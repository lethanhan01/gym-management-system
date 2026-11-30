import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowLeft, CheckCircle2, Copy } from 'lucide-react'
import { getApiError } from '@/lib/api-error'
import { toast } from '@/lib/toast'
import {
  useDeleteNutritionMeal,
  useDuplicateNutritionPlan,
  useNutritionPlanDetail,
  useUpdateNutritionPlan,
} from '@/hooks/queries/useNutritionQueries'
import type { MacroBucketSummary, NutritionPlanMeal } from '@/types/nutrition'
import { Button, ButtonLink } from '@/components/ui/actions'
import { StatusBadge } from '@/components/ui/data-display'
import { Box, Flex, Page, PageErrorState, PageHeader, PageSkeleton } from '@/components/ui/layout'
import { TabsBar } from '@/components/ui/navigation'
import { CopyNutritionDayModal } from './CopyNutritionDayModal'
import { MealFormModal } from './MealFormModal'
import { NutritionDayCard } from './NutritionDayCard'
import { NutritionPlanMetaCard } from './NutritionPlanMetaCard'
import { WEEKDAY_OPTIONS } from './nutrition-labels'

const EMPTY_TOTALS: MacroBucketSummary = {
  calories: 0,
  proteinG: 0,
  carbsG: 0,
  fatG: 0,
  mealCount: 0,
}

export default function NutritionPlanBuilderPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const { t } = useTranslation('trainer')

  const planQuery = useNutritionPlanDetail(id)
  const updateMutation = useUpdateNutritionPlan(id)
  const duplicateMutation = useDuplicateNutritionPlan()
  const deleteMealMutation = useDeleteNutritionMeal(id)

  const [dayFilter, setDayFilter] = useState<string>('all')
  const [mealModalOpen, setMealModalOpen] = useState(false)
  const [mealModalDay, setMealModalDay] = useState<number | null>(null)
  const [editingMeal, setEditingMeal] = useState<NutritionPlanMeal | null>(null)
  const [copySourceDay, setCopySourceDay] = useState<number | null>(null)

  const plan = planQuery.data
  const isReadOnly = plan ? plan.status !== 'draft' : true

  const visibleWeekdays = useMemo(() => {
    if (dayFilter === 'all') return WEEKDAY_OPTIONS
    const dayNum = Number(dayFilter)
    return WEEKDAY_OPTIONS.filter((opt) => opt.value === dayNum)
  }, [dayFilter])

  async function handleActivate() {
    try {
      await updateMutation.mutateAsync({ status: 'active' })
      toast.success(t('nutrition.toast.activated', 'Đã kích hoạt giáo án dinh dưỡng'))
    } catch (err) {
      toast.error(
        getApiError(err, t('nutrition.errors.activateFailed', 'Không thể kích hoạt giáo án'))
      )
    }
  }

  async function handleDuplicate() {
    if (!plan) return
    try {
      const cloned = await duplicateMutation.mutateAsync(plan.planId)
      toast.success(t('nutrition.toast.duplicated', 'Đã nhân bản sang bản nháp mới'))
      navigate(`/trainer/nutrition-plans/${cloned.planId}/builder`)
    } catch (err) {
      toast.error(
        getApiError(err, t('nutrition.errors.duplicateFailed', 'Không thể nhân bản giáo án'))
      )
    }
  }

  async function handleDeleteMeal(mealId: string) {
    try {
      await deleteMealMutation.mutateAsync(mealId)
      toast.success(t('nutrition.toast.mealDeleted', 'Đã xóa bữa ăn'))
    } catch (err) {
      toast.error(getApiError(err, t('nutrition.errors.mealDeleteFailed', 'Không thể xóa bữa ăn')))
    }
  }

  function handleOpenAddMeal(targetDay: number | null) {
    setEditingMeal(null)
    setMealModalDay(targetDay)
    setMealModalOpen(true)
  }

  function handleOpenEditMeal(meal: NutritionPlanMeal) {
    setEditingMeal(meal)
    setMealModalDay(meal.dayOfWeek)
    setMealModalOpen(true)
  }

  if (planQuery.isLoading)
    return (
      <Page>
        <PageSkeleton rows={6} />
      </Page>
    )

  if (planQuery.error || !plan) {
    return (
      <Page>
        <PageErrorState
          message={getApiError(
            planQuery.error,
            t('nutrition.errors.loadDetailFailed', 'Không thể tải giáo án dinh dưỡng')
          )}
          onRetry={() => void planQuery.refetch()}
        />
      </Page>
    )
  }

  return (
    <Page>
      <ButtonLink
        variant="text"
        to="/trainer/nutrition-plans"
        className="mb-1 inline-flex items-center gap-1.5 text-xs text-fg-dim hover:text-fg-secondary"
      >
        <ArrowLeft size={13} aria-hidden="true" />
        {t('nutrition.builder.backToList', 'Quay lại danh sách giáo án dinh dưỡng')}
      </ButtonLink>

      <PageHeader
        eyebrow={
          plan.scheduleMode === 'weekly'
            ? t('nutrition.scheduleModes.weeklyShort', 'Theo thứ (T2–CN)')
            : t('nutrition.scheduleModes.dailyShort', 'Hằng ngày')
        }
        title={plan.name}
        actions={
          <Flex align="center" gap={2}>
            <StatusBadge status={plan.status} />
            {plan.status === 'draft' ? (
              <Button
                type="button"
                variant="primary"
                onClick={() => void handleActivate()}
                disabled={updateMutation.isPending}
              >
                <CheckCircle2 size={16} aria-hidden="true" />
                {t('nutrition.actions.activate', 'Kích hoạt giáo án')}
              </Button>
            ) : (
              <Button
                type="button"
                variant="outline-green"
                onClick={() => void handleDuplicate()}
                disabled={duplicateMutation.isPending}
              >
                <Copy size={16} aria-hidden="true" />
                {t('nutrition.actions.duplicateToEdit', 'Nhân bản để chỉnh sửa')}
              </Button>
            )}
          </Flex>
        }
      />

      {isReadOnly ? (
        <aside className="rounded-xl border border-status-info-border bg-status-info-bg p-4 text-sm text-status-info-fg">
          {t(
            'nutrition.builder.readOnlyNotice',
            'Giáo án đã kích hoạt hoặc lưu trữ ở chế độ chỉ đọc để tránh ảnh hưởng học viên đang áp dụng. Bấm "Nhân bản để chỉnh sửa" để tạo bản nháp mới.'
          )}
        </aside>
      ) : null}

      <NutritionPlanMetaCard plan={plan} isReadOnly={isReadOnly} />

      <Box className="space-y-4">
        <Flex align="center" justify="between" wrap="wrap" gap={3}>
          <h2 className="text-lg font-bold text-fg-primary">
            {t('nutrition.builder.mealsTitle', 'Thực đơn bữa ăn')}
          </h2>
          {plan.scheduleMode === 'weekly' ? (
            <TabsBar
              variant="pills"
              value={dayFilter}
              onChange={setDayFilter}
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
                isDeletingMeal={deleteMealMutation.isPending}
                onAddMeal={handleOpenAddMeal}
                onEditMeal={handleOpenEditMeal}
                onDeleteMeal={(mealId) => void handleDeleteMeal(mealId)}
                onOpenCopyDay={setCopySourceDay}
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
            isDeletingMeal={deleteMealMutation.isPending}
            onAddMeal={handleOpenAddMeal}
            onEditMeal={handleOpenEditMeal}
            onDeleteMeal={(mealId) => void handleDeleteMeal(mealId)}
          />
        )}
      </Box>

      <MealFormModal
        open={mealModalOpen}
        planId={plan.planId}
        scheduleMode={plan.scheduleMode}
        dayOfWeek={plan.scheduleMode === 'weekly' ? mealModalDay : null}
        editingMeal={editingMeal}
        onClose={() => {
          setMealModalOpen(false)
          setEditingMeal(null)
        }}
      />

      <CopyNutritionDayModal
        open={copySourceDay != null}
        planId={plan.planId}
        sourceDay={copySourceDay}
        mealsSummary={plan.mealsSummary}
        onClose={() => setCopySourceDay(null)}
      />
    </Page>
  )
}
