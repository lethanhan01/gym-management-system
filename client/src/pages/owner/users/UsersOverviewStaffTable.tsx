import { useTranslation } from 'react-i18next'
import { UserRound } from 'lucide-react'
import { STAFF_POSITION_TONE, USER_STATUS_TONE } from '@/lib/owner-constants'
import type { StaffProfile } from '@/types/staff'
import { Badge, Card, type ColumnDef, ResponsiveTable } from '@/components/ui/data-display'

interface UsersOverviewStaffTableProps {
  readonly staffList: StaffProfile[]
  readonly loading: boolean
  readonly error: string | null
  readonly page: number
  readonly totalPages: number
  readonly total: number
  readonly onPageChange: (page: number) => void
}

export function UsersOverviewStaffTable({
  staffList,
  loading,
  error,
  page,
  totalPages,
  total,
  onPageChange,
}: UsersOverviewStaffTableProps) {
  const { t } = useTranslation('owner')

  const positionLabel: Record<string, string> = {
    trainer: t('usersOverview.positions.trainer'),
    pt: t('usersOverview.positions.pt'),
    staff: t('usersOverview.positions.staff'),
    owner: t('usersOverview.positions.owner'),
  }
  const userStatusLabel: Record<string, string> = {
    active: t('usersOverview.userStatus.active'),
    pending_verification: t('usersOverview.userStatus.pendingVerification'),
    locked: t('usersOverview.userStatus.locked'),
    deleted: t('usersOverview.userStatus.deleted'),
  }

  const staffColumns: ColumnDef<StaffProfile>[] = [
    {
      key: 'name',
      header: t('usersOverview.staffTable.name'),
      render: (s) => (
        <div>
          <div className="font-semibold text-content-primary">{s.fullName}</div>
          <div className="mt-1 text-xs text-content-muted">{s.staffCode}</div>
        </div>
      ),
    },
    {
      key: 'position',
      header: t('usersOverview.staffTable.position'),
      render: (s) => (
        <Badge tone={STAFF_POSITION_TONE[s.position] ?? 'neutral'}>
          {positionLabel[s.position] ?? s.position}
        </Badge>
      ),
    },
    {
      key: 'contact',
      header: t('usersOverview.staffTable.contact'),
      render: (s) => (
        <div className="text-content-secondary">
          <div>{s.email}</div>
          {s.phone && <div className="text-xs text-content-muted">{s.phone}</div>}
        </div>
      ),
    },
    {
      key: 'status',
      header: t('usersOverview.staffTable.status'),
      render: (s) => (
        <Badge tone={USER_STATUS_TONE[s.status ?? 'active'] ?? 'neutral'}>
          {userStatusLabel[s.status ?? 'active'] ?? s.status ?? 'active'}
        </Badge>
      ),
    },
  ]

  return (
    <ResponsiveTable
      columns={staffColumns}
      data={staffList}
      keyExtractor={(item) => item.staffId}
      loading={loading}
      error={error}
      emptyTitle={t('usersOverview.notFound')}
      emptyDescription={t('usersOverview.notFoundDesc')}
      renderMobileCard={(s) => (
        <Card variant="compact">
          <div className="flex items-start justify-between gap-3">
            <div className="flex gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-secondary/15 text-brand-secondary">
                <UserRound size={19} />
              </div>
              <div>
                <div className="font-semibold text-content-primary">{s.fullName}</div>
                <div className="text-xs text-content-muted">{s.staffCode}</div>
              </div>
            </div>
            <Badge tone={STAFF_POSITION_TONE[s.position] ?? 'neutral'}>
              {positionLabel[s.position] ?? s.position}
            </Badge>
          </div>
          <div className="mt-3 text-sm text-content-secondary">
            {s.email}
            {s.phone && <span className="ml-2 text-xs text-content-muted">· {s.phone}</span>}
          </div>
        </Card>
      )}
      pagination={
        totalPages > 1
          ? {
              page,
              totalPages,
              onPageChange,
              totalItems: total,
              pageSize: 15,
              showItemCount: true,
            }
          : undefined
      }
    />
  )
}
