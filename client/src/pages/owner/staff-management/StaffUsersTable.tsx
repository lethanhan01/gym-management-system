import { Eye, Plus, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { STAFF_POSITION_TONE, USER_STATUS_TONE } from '@/lib/owner-constants'
import type { StaffProfile } from '@/types/staff'
import { Button, ButtonLink } from '@/components/ui/actions'
import { Badge, type ColumnDef, ResponsiveTable } from '@/components/ui/data-display'

interface StaffUsersTableProps {
  staffList: StaffProfile[]
  currentUserStaffId?: string | null
  loading: boolean
  error: string | null
  page: number
  totalPages: number
  total: number
  pageSize: number
  onRetry: () => void
  onPageChange: (page: number) => void
  onDeleteRequest: (staff: StaffProfile) => void
}

export function StaffUsersTable({
  staffList,
  currentUserStaffId,
  loading,
  error,
  page,
  totalPages,
  total,
  pageSize,
  onRetry,
  onPageChange,
  onDeleteRequest,
}: StaffUsersTableProps) {
  const { t } = useTranslation('owner')
  const { t: tCommon } = useTranslation('common')

  const positionLabel: Record<string, string> = {
    staff: t('staffManagement.users.positions.staff'),
    trainer: t('staffManagement.users.positions.trainer'),
    pt: t('staffManagement.users.positions.pt'),
    owner: t('staffManagement.users.positions.owner'),
  }
  const userStatusLabel: Record<string, string> = {
    active: t('usersOverview.userStatus.active'),
    pending_verification: t('usersOverview.userStatus.pendingVerification'),
    locked: t('usersOverview.userStatus.locked'),
    deleted: t('usersOverview.userStatus.deleted'),
  }

  const columns: ColumnDef<StaffProfile>[] = [
    {
      key: 'code',
      header: t('staffManagement.users.table.code'),
      render: (staff) => (
        <span className="font-mono text-xs text-content-muted">{staff.staffCode}</span>
      ),
    },
    {
      key: 'name',
      header: t('staffManagement.users.table.name'),
      render: (staff) => (
        <span className="font-semibold text-content-primary">{staff.fullName}</span>
      ),
    },
    {
      key: 'email',
      header: t('staffManagement.users.table.email'),
      render: (staff) => <span className="text-content-secondary">{staff.email}</span>,
    },
    {
      key: 'position',
      header: t('staffManagement.users.table.position'),
      align: 'right',
      render: (staff) => (
        <Badge tone={STAFF_POSITION_TONE[staff.position] ?? 'neutral'}>
          {positionLabel[staff.position] ?? staff.position}
        </Badge>
      ),
    },
    {
      key: 'status',
      header: t('staffManagement.users.table.status'),
      render: (staff) => (
        <Badge tone={USER_STATUS_TONE[staff.status] ?? 'neutral'}>
          {userStatusLabel[staff.status] ?? staff.status}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: t('staffManagement.users.table.actions'),
      align: 'right',
      render: (staff) => (
        <div className="flex items-center justify-end gap-2">
          <ButtonLink
            to={`/owner/staff/${staff.staffId}`}
            variant="icon"
            size="compact"
            aria-label={tCommon('button.viewDetail')}
          >
            <Eye size={15} />
          </ButtonLink>
          {staff.status !== 'deleted' && staff.staffId !== currentUserStaffId && (
            <Button
              variant="danger"
              size="compact"
              onClick={() => onDeleteRequest(staff)}
              aria-label={tCommon('button.delete')}
            >
              <Trash2 size={14} />
            </Button>
          )}
        </div>
      ),
    },
  ]

  return (
    <ResponsiveTable
      columns={columns}
      data={staffList}
      keyExtractor={(item) => item.staffId}
      loading={loading}
      error={error}
      onRetry={onRetry}
      emptyTitle={t('staffManagement.users.notFound')}
      emptyDescription={t('staffManagement.users.notFoundDesc')}
      emptyAction={
        <ButtonLink variant="primary" to="/owner/staff/new">
          <Plus size={16} /> {t('staffManagement.users.addBtn')}
        </ButtonLink>
      }
      pagination={
        totalPages > 1
          ? {
              page,
              totalPages,
              onPageChange,
              totalItems: total,
              pageSize,
              showItemCount: true,
            }
          : undefined
      }
    />
  )
}
