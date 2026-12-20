import { useState } from 'react'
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
import type { NutritionPlanMeal } from '@/types/nutrition'
import { Button, ButtonLink } from '@/components/ui/actions'
import { StatusBadge } from '@/components/ui/data-display'
import { Flex, Page, PageErrorState, PageHeader, PageSkeleton } from '@/components/ui/layout'
import { CopyNutritionDayModal } from './CopyNutritionDayModal'
import { MealFormModal } from './MealFormModal'
import { NutritionPlanMealsSection } from './NutritionPlanMealsSection'
import { NutritionPlanMetaCard } from './NutritionPlanMetaCard'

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

      <NutritionPlanMealsSection
        plan={plan}
        dayFilter={dayFilter}
        onChangeDayFilter={setDayFilter}
        isReadOnly={isReadOnly}
        isDeletingMeal={deleteMealMutation.isPending}
        onAddMeal={handleOpenAddMeal}
        onEditMeal={handleOpenEditMeal}
        onDeleteMeal={(mealId) => void handleDeleteMeal(mealId)}
        onOpenCopyDay={setCopySourceDay}
      />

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
