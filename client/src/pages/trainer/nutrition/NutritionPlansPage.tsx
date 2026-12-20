import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Plus } from 'lucide-react'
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
import { Button } from '@/components/ui/actions'
import { SearchToolbar, Select } from '@/components/ui/forms'
import {
  Grid,
  Page,
  PageEmptyState,
  PageErrorState,
  PageHeader,
  PageSkeleton,
} from '@/components/ui/layout'
import { ConfirmDialog } from '@/components/ui/overlay'
import { AssignNutritionModal } from './AssignNutritionModal'
import { CreateNutritionPlanModal } from './CreateNutritionPlanModal'
import { NutritionPlanCard } from './NutritionPlanCard'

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

  async function handleDuplicate(plan: NutritionPlan) {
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
            <NutritionPlanCard
              key={plan.planId}
              plan={plan}
              isDuplicating={duplicateMutation.isPending}
              onDuplicate={(target) => void handleDuplicate(target)}
              onAssign={setAssignTarget}
              onDelete={setDeleteTarget}
            />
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
