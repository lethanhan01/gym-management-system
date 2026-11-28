import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Copy, Pencil, Plus, Trash2, UserPlus } from 'lucide-react'
import { getApiError } from '@/lib/api-error'
import { toast } from '@/lib/toast'
import { queryKeys } from '@/lib/query-keys'
import { memberService } from '@/services/member.service'
import {
  useDeleteNutritionPlan,
  useDuplicateNutritionPlan,
  useNutritionPlans,
} from '@/hooks/queries/useNutritionQueries'
import type { NutritionPlan } from '@/types/nutrition'
import { Button, ButtonLink } from '@/components/ui/actions'
import { Badge, StatusBadge } from '@/components/ui/data-display'
import { SearchToolbar, Select } from '@/components/ui/forms'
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
import { ConfirmDialog } from '@/components/ui/overlay'
import { CreateNutritionPlanModal } from './CreateNutritionPlanModal'
import { AssignNutritionModal } from './AssignNutritionModal'
import { NUTRITION_GOAL_OPTIONS, NUTRITION_GOAL_TONES } from './nutrition-labels'

export default function NutritionPlansPage() {
  const { t } = useTranslation('trainer')
  const navigate = useNavigate()

  const plansQuery = useNutritionPlans()
  const studentsQuery = useQuery({
    queryKey: queryKeys.members.list({ pageSize: 100 }),
    queryFn: ({ signal }) => memberService.list({ pageSize: 100, signal }),
  })
  const duplicateMutation = useDuplicateNutritionPlan()
  const deleteMutation = useDeleteNutritionPlan()

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [createOpen, setCreateOpen] = useState(false)
  const [assignTarget, setAssignTarget] = useState<NutritionPlan | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<NutritionPlan | null>(null)

  const filteredPlans = useMemo(() => {
    const q = search.trim().toLowerCase()
    return (plansQuery.data ?? []).filter((plan) => {
      if (statusFilter && plan.status !== statusFilter) return false
      if (q && !plan.name.toLowerCase().includes(q)) return false
      return true
    })
  }, [plansQuery.data, search, statusFilter])

  function getGoalLabel(goalType: NutritionPlan['goalType']): string {
    const found = NUTRITION_GOAL_OPTIONS.find((item) => item.value === goalType)
    return found ? t(found.labelKey, found.fallback) : goalType
  }

  async function handleDuplicate(plan: NutritionPlan) {
    try {
      const cloned = await duplicateMutation.mutateAsync(plan.planId)
      toast.success(t('nutrition.toast.duplicated', 'Đã nhân bản sang bản nháp mới'))
      navigate(`/trainer/nutrition-plans/${cloned.planId}/builder`)
    } catch (err) {
      toast.error(getApiError(err, t('nutrition.errors.duplicateFailed', 'Không thể nhân bản giáo án')))
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return
    try {
      await deleteMutation.mutateAsync(deleteTarget.planId)
      toast.success(t('nutrition.toast.deleted', 'Đã xóa giáo án dinh dưỡng'))
      setDeleteTarget(null)
    } catch (err) {
      toast.error(getApiError(err, t('nutrition.errors.deleteFailed', 'Không thể xóa giáo án')))
    }
  }

  return (
    <Page>
      <PageHeader
        eyebrow={t('nutrition.list.eyebrow', 'Dinh dưỡng')}
        title={t('nutrition.list.title', 'Giáo án dinh dưỡng')}
        description={t(
          'nutrition.list.description',
          'Xây dựng thực đơn theo ngày hoặc theo tuần, nhân bản và gán nhanh cho học viên phụ trách.'
        )}
        actions={
          <Button variant="primary" onClick={() => setCreateOpen(true)}>
            <Plus size={16} aria-hidden="true" />
            {t('nutrition.actions.createNew', 'Tạo giáo án dinh dưỡng')}
          </Button>
        }
      />

      <SearchToolbar
        value={search}
        onChange={setSearch}
        placeholder={t('nutrition.list.searchPlaceholder', 'Tìm theo tên giáo án dinh dưỡng...')}
        layout="row"
        filters={
          <Select
            aria-label={t('nutrition.list.filterStatus', 'Trạng thái')}
            value={statusFilter}
            onValueChange={setStatusFilter}
            options={[
              { value: '', label: t('nutrition.list.allStatuses', 'Tất cả trạng thái') },
              { value: 'draft', label: t('nutrition.status.draft', 'Bản nháp') },
              { value: 'active', label: t('nutrition.status.active', 'Đang hoạt động') },
              { value: 'archived', label: t('nutrition.status.archived', 'Đã lưu trữ') },
            ]}
          />
        }
      />

      {plansQuery.error ? (
        <PageErrorState
          message={getApiError(
            plansQuery.error,
            t('nutrition.errors.loadFailed', 'Không thể tải danh sách giáo án dinh dưỡng')
          )}
          onRetry={() => void plansQuery.refetch()}
        />
      ) : null}

      {plansQuery.isLoading ? (
        <PageSkeleton rows={4} />
      ) : filteredPlans.length === 0 ? (
        <PageEmptyState
          title={t('nutrition.list.emptyTitle', 'Chưa có giáo án dinh dưỡng nào')}
          description={t(
            'nutrition.list.emptyDesc',
            'Tạo giáo án đầu tiên để thiết lập chỉ tiêu Kcal/Macro và thực đơn cho học viên.'
          )}
          action={
            <Button variant="primary" onClick={() => setCreateOpen(true)}>
              {t('nutrition.actions.createNew', 'Tạo giáo án dinh dưỡng')}
            </Button>
          }
        />
      ) : (
        <Grid cols={1} lgCols={2} gap={4}>
          {filteredPlans.map((plan) => (
            <article
              key={plan.planId}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-border-default bg-surface-card p-5"
            >
              <Box className="space-y-3">
                <Flex align="start" justify="between" gap={3}>
                  <Box className="min-w-0">
                    <h2 className="text-base font-bold text-fg-primary truncate">{plan.name}</h2>
                    {plan.description ? (
                      <p className="mt-1 text-xs text-fg-secondary line-clamp-2">
                        {plan.description}
                      </p>
                    ) : null}
                  </Box>
                  <StatusBadge status={plan.status} />
                </Flex>

                <Flex wrap="wrap" gap={2}>
                  <Badge tone={NUTRITION_GOAL_TONES[plan.goalType]} size="xs">
                    {getGoalLabel(plan.goalType)}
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
                  onClick={() => void handleDuplicate(plan)}
                  disabled={duplicateMutation.isPending}
                >
                  <Copy size={14} aria-hidden="true" />
                  {t('nutrition.actions.duplicate', 'Nhân bản')}
                </Button>

                {plan.status === 'active' ? (
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    onClick={() => setAssignTarget(plan)}
                  >
                    <UserPlus size={14} aria-hidden="true" />
                    {t('nutrition.actions.assign', 'Gán học viên')}
                  </Button>
                ) : null}

                <Button
                  type="button"
                  variant="danger"
                  size="sm"
                  onClick={() => setDeleteTarget(plan)}
                >
                  <Trash2 size={14} aria-hidden="true" />
                  {t('nutrition.actions.delete', 'Xóa')}
                </Button>
              </Flex>
            </article>
          ))}
        </Grid>
      )}

      <CreateNutritionPlanModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={(created) => navigate(`/trainer/nutrition-plans/${created.planId}/builder`)}
      />

      <AssignNutritionModal
        open={Boolean(assignTarget)}
        plan={assignTarget}
        students={studentsQuery.data?.data ?? []}
        onClose={() => setAssignTarget(null)}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={t('nutrition.deleteModal.title', 'Xóa giáo án dinh dưỡng')}
        description={t(
          'nutrition.deleteModal.confirm',
          'Bạn chắc chắn muốn xóa giáo án "{{name}}"? Thao tác này không thể hoàn tác.',
          { name: deleteTarget?.name ?? '' }
        )}
        variant="danger"
        loading={deleteMutation.isPending}
        confirmLabel={t('nutrition.actions.delete', 'Xóa')}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </Page>
  )
}
