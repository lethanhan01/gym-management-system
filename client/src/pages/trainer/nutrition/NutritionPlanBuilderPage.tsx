import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowLeft, CheckCircle2, Copy, Pencil, Plus, Trash2 } from 'lucide-react'
import { getApiError } from '@/lib/api-error'
import { toast } from '@/lib/toast'
import {
  useDeleteNutritionMeal,
  useDuplicateNutritionPlan,
  useNutritionPlanDetail,
  useUpdateNutritionPlan,
} from '@/hooks/queries/useNutritionQueries'
import type { NutritionPlanMeal } from '@/types/nutrition'
import { Button, ButtonLink } from '@/components/ui/actions'
import { Badge, StatusBadge } from '@/components/ui/data-display'
import {
  Box,
  Flex,
  Page,
  PageEmptyState,
  PageErrorState,
  PageHeader,
  PageSkeleton,
} from '@/components/ui/layout'
import { TabsBar } from '@/components/ui/navigation'
import { MealFormModal } from './MealFormModal'
import { NutritionPlanMetaCard } from './NutritionPlanMetaCard'
import {
  getMealTypeSortWeight,
  NUTRITION_MEAL_TYPE_OPTIONS,
  WEEKDAY_OPTIONS,
} from './nutrition-labels'

export default function NutritionPlanBuilderPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const { t } = useTranslation('trainer')

  const planQuery = useNutritionPlanDetail(id)
  const updateMutation = useUpdateNutritionPlan(id)
  const duplicateMutation = useDuplicateNutritionPlan()
  const deleteMealMutation = useDeleteNutritionMeal(id)

  const [selectedDay, setSelectedDay] = useState<number>(1)
  const [mealModalOpen, setMealModalOpen] = useState(false)
  const [editingMeal, setEditingMeal] = useState<NutritionPlanMeal | null>(null)

  const plan = planQuery.data
  const isReadOnly = plan ? plan.status !== 'draft' : true

  const visibleMeals = useMemo(() => {
    if (!plan) return []
    const filtered =
      plan.scheduleMode === 'weekly'
        ? plan.meals.filter((m) => m.dayOfWeek === selectedDay)
        : plan.meals.filter((m) => m.dayOfWeek == null)
    return [...filtered].sort(
      (a, b) =>
        getMealTypeSortWeight(a.mealType) - getMealTypeSortWeight(b.mealType) ||
        a.orderIndex - b.orderIndex
    )
  }, [plan, selectedDay])

  const activeTotals = useMemo(() => {
    if (!plan) return { calories: 0, proteinG: 0, carbsG: 0, fatG: 0, mealCount: 0 }
    const key = plan.scheduleMode === 'weekly' ? String(selectedDay) : 'daily'
    return (
      plan.mealsSummary.byDay[key] ?? {
        calories: 0,
        proteinG: 0,
        carbsG: 0,
        fatG: 0,
        mealCount: 0,
      }
    )
  }, [plan, selectedDay])

  function getMealTypeLabel(mealType: NutritionPlanMeal['mealType']): string {
    const found = NUTRITION_MEAL_TYPE_OPTIONS.find((item) => item.value === mealType)
    return found ? t(found.labelKey, found.fallback) : mealType
  }

  async function handleActivate() {
    try {
      await updateMutation.mutateAsync({ status: 'active' })
      toast.success(t('nutrition.toast.activated', 'Đã kích hoạt giáo án dinh dưỡng'))
    } catch (err) {
      toast.error(getApiError(err, t('nutrition.errors.activateFailed', 'Không thể kích hoạt giáo án')))
    }
  }

  async function handleDuplicate() {
    if (!plan) return
    try {
      const cloned = await duplicateMutation.mutateAsync(plan.planId)
      toast.success(t('nutrition.toast.duplicated', 'Đã nhân bản sang bản nháp mới'))
      navigate(`/trainer/nutrition-plans/${cloned.planId}/builder`)
    } catch (err) {
      toast.error(getApiError(err, t('nutrition.errors.duplicateFailed', 'Không thể nhân bản giáo án')))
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

  if (planQuery.isLoading) {
    return (
      <Page>
        <PageSkeleton rows={6} />
      </Page>
    )
  }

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
        <section className="rounded-xl border border-status-info-border bg-status-info-bg p-4 text-sm text-status-info-fg">
          {t(
            'nutrition.builder.readOnlyNotice',
            'Giáo án đã kích hoạt hoặc lưu trữ ở chế độ chỉ đọc để tránh ảnh hưởng học viên đang áp dụng. Bấm "Nhân bản để chỉnh sửa" để tạo bản nháp mới.'
          )}
        </section>
      ) : null}

      <NutritionPlanMetaCard plan={plan} isReadOnly={isReadOnly} />

      <section className="space-y-4 rounded-2xl border border-border-default bg-surface-card p-5">
        <Flex align="center" justify="between" wrap="wrap" gap={3}>
          <Box>
            <h2 className="text-base font-bold text-fg-primary">
              {t('nutrition.builder.mealsTitle', 'Thực đơn bữa ăn')}
            </h2>
            <p className="mt-1 text-xs text-fg-secondary">
              {t('nutrition.builder.actualVsTarget', 'Tổng thực tế')}:{' '}
              <strong className="text-fg-primary">
                {activeTotals.calories} kcal · P {activeTotals.proteinG}g · C {activeTotals.carbsG}g · F{' '}
                {activeTotals.fatG}g
              </strong>
              {plan.targetCalories ? ` / ${plan.targetCalories} kcal` : ''}
            </p>
          </Box>
          {!isReadOnly ? (
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={() => {
                setEditingMeal(null)
                setMealModalOpen(true)
              }}
            >
              <Plus size={15} aria-hidden="true" />
              {t('nutrition.actions.addMeal', 'Thêm bữa ăn')}
            </Button>
          ) : null}
        </Flex>

        {plan.scheduleMode === 'weekly' ? (
          <TabsBar
            variant="pills"
            value={String(selectedDay)}
            onChange={(v) => setSelectedDay(Number(v))}
            aria-label={t('nutrition.builder.weekdayTabs', 'Chọn ngày trong tuần')}
            items={WEEKDAY_OPTIONS.map((d) => ({
              value: String(d.value),
              label: t(d.shortKey, d.shortFallback),
            }))}
          />
        ) : null}

        {visibleMeals.length === 0 ? (
          <PageEmptyState
            title={t('nutrition.builder.noMealsTitle', 'Chưa có bữa ăn nào')}
            description={t(
              'nutrition.builder.noMealsDesc',
              'Thêm ít nhất 1 bữa ăn để hoàn thiện và kích hoạt giáo án dinh dưỡng.'
            )}
          />
        ) : (
          <ul className="space-y-3">
            {visibleMeals.map((meal) => (
              <li
                key={meal.mealId}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-line-subtle bg-surface-sunken p-4"
              >
                <Box className="space-y-1 min-w-0">
                  <Flex align="center" gap={2} wrap="wrap">
                    <Badge tone="info" size="xs">
                      {getMealTypeLabel(meal.mealType)}
                    </Badge>
                    <strong className="text-sm text-fg-primary">{meal.name}</strong>
                    {meal.portion ? (
                      <Badge tone="neutral" size="xs">
                        {meal.portion}
                      </Badge>
                    ) : null}
                  </Flex>
                  <p className="text-xs text-fg-secondary">
                    {meal.calories ?? 0} kcal · P {meal.proteinG ?? 0}g · C {meal.carbsG ?? 0}g · F{' '}
                    {meal.fatG ?? 0}g
                  </p>
                  {meal.notes ? <p className="text-xs text-fg-dim">{meal.notes}</p> : null}
                </Box>

                {!isReadOnly ? (
                  <Flex align="center" gap={2} className="shrink-0">
                    <Button
                      type="button"
                      variant="outline-white"
                      size="sm"
                      onClick={() => {
                        setEditingMeal(meal)
                        setMealModalOpen(true)
                      }}
                    >
                      <Pencil size={14} aria-hidden="true" />
                      {t('nutrition.actions.edit', 'Sửa')}
                    </Button>
                    <Button
                      type="button"
                      variant="danger"
                      size="sm"
                      onClick={() => void handleDeleteMeal(meal.mealId)}
                      disabled={deleteMealMutation.isPending}
                    >
                      <Trash2 size={14} aria-hidden="true" />
                      {t('nutrition.actions.delete', 'Xóa')}
                    </Button>
                  </Flex>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </section>

      <MealFormModal
        open={mealModalOpen}
        planId={plan.planId}
        scheduleMode={plan.scheduleMode}
        dayOfWeek={plan.scheduleMode === 'weekly' ? selectedDay : null}
        editingMeal={editingMeal}
        onClose={() => {
          setMealModalOpen(false)
          setEditingMeal(null)
        }}
      />
    </Page>
  )
}
