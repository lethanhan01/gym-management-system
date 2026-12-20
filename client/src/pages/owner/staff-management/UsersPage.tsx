import { useCallback, useEffect, useState } from 'react'
import { CalendarDays, Plus } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { getApiError, isApiConflict } from '@/lib/api-error'
import { staffService } from '@/services/staff.service'
import type { ListStaffParams, StaffPosition, StaffProfile } from '@/types/staff'
import { useAuthStore } from '@/stores/authStore'
import { ButtonLink } from '@/components/ui/actions'
import { Flex, Page, PageHeader } from '@/components/ui/layout'
import { ConfirmDialog } from '@/components/ui/overlay'
import { toast } from '@/lib/toast'
import { StaffUsersToolbar } from './StaffUsersToolbar'
import { StaffUsersTable } from './StaffUsersTable'

const PAGE_SIZE = 20

export default function UsersPage() {
  const { t } = useTranslation('owner')
  const { t: tCommon } = useTranslation('common')
  const currentUser = useAuthStore((s) => s.user)

  const [staffList, setStaffList] = useState<StaffProfile[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [search, setSearch] = useState('')
  const [position, setPosition] = useState('')
  const [status, setStatus] = useState('active')

  const [deleteTarget, setDeleteTarget] = useState<StaffProfile | null>(null)
  const [deleting, setDeleting] = useState(false)

  const fetchStaff = useCallback(
    async (pg: number) => {
      setLoading(true)
      setError(null)
      try {
        const params: ListStaffParams = {
          page: pg,
          pageSize: PAGE_SIZE,
          status: status || undefined,
          position: (position as StaffPosition) || undefined,
          search: search || undefined,
        }
        const { data, total: fetchedTotal } = await staffService.list(params)
        setStaffList(data)
        setTotal(fetchedTotal)
      } catch (err) {
        setError(getApiError(err, t('staffManagement.users.loadFailed')))
      } finally {
        setLoading(false)
      }
    },
    [search, position, status, t]
  )

  useEffect(() => {
    void fetchStaff(page)
  }, [fetchStaff, page])

  function handleFilterChange(setter: (v: string) => void) {
    return (val: string) => {
      setter(val)
      setPage(1)
    }
  }

  async function handleDeleteConfirm() {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await staffService.delete(deleteTarget.staffId)
      setStaffList((prev) => prev.filter((s) => s.staffId !== deleteTarget.staffId))
      setTotal((prev) => prev - 1)
      toast.success(
        t('staffManagement.users.deleteSuccess', { defaultValue: 'Đã xóa nhân viên thành công' })
      )
      setDeleteTarget(null)
    } catch (err) {
      const message = isApiConflict(err)
        ? t('staffManagement.users.deleteFailed')
        : getApiError(err, t('staffManagement.users.deleteFailed'))
      toast.error(message)
    } finally {
      setDeleting(false)
    }
  }

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))

  return (
    <Page>
      <PageHeader
        eyebrow={t('staffManagement.users.eyebrow')}
        title={t('staffManagement.users.title')}
        description={t('staffManagement.users.totalCount', { total })}
        actions={
          <Flex direction="column" gap={2} className="sm:flex-row">
            <ButtonLink variant="outline-white" to="/owner/staff/schedules">
              <CalendarDays size={16} /> {t('staffManagement.users.scheduleBtn')}
            </ButtonLink>
            <ButtonLink variant="primary" to="/owner/staff/new">
              <Plus size={16} /> {t('staffManagement.users.addBtn')}
            </ButtonLink>
          </Flex>
        }
      />

      <StaffUsersToolbar
        search={search}
        position={position}
        status={status}
        onSearchChange={handleFilterChange(setSearch)}
        onPositionChange={handleFilterChange(setPosition)}
        onStatusChange={handleFilterChange(setStatus)}
      />

      <StaffUsersTable
        staffList={staffList}
        currentUserStaffId={currentUser?.staffId}
        loading={loading}
        error={error}
        page={page}
        totalPages={totalPages}
        total={total}
        pageSize={PAGE_SIZE}
        onRetry={() => {
          void fetchStaff(page)
        }}
        onPageChange={setPage}
        onDeleteRequest={setDeleteTarget}
      />

      {deleteTarget && (
        <ConfirmDialog
          open={!!deleteTarget}
          title={tCommon('button.delete')}
          variant="danger"
          loading={deleting}
          onClose={() => setDeleteTarget(null)}
          onConfirm={handleDeleteConfirm}
          description={t('staffManagement.users.deleteConfirm', {
            name: deleteTarget.fullName,
            defaultValue: `Bạn có chắc muốn xóa nhân viên ${deleteTarget.fullName}?`,
          })}
          confirmLabel={tCommon('button.delete')}
        />
      )}
    </Page>
  )
}
