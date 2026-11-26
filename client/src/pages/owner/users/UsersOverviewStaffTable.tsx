import { useTranslation } from 'react-i18next'
import { UserRound } from 'lucide-react'
import { STAFF_POSITION_TONE, USER_STATUS_TONE } from '@/lib/owner-constants'
import type { StaffProfile } from '@/types/staff'
import { Badge, Card, type ColumnDef, ResponsiveTable } from '@/components/ui/data-display'
import { Box, Flex } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'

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
        <Box>
          <p className="font-semibold text-content-primary">{s.fullName}</p>
          <p className="mt-1 text-xs text-content-muted">{s.staffCode}</p>
        </Box>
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
        <Box className="text-content-secondary">
          <p>{s.email}</p>
          {s.phone && <p className="text-xs text-content-muted">{s.phone}</p>}
        </Box>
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
          <Flex align="start" justify="between" gap={3}>
            <Flex gap={3}>
              <Flex
                align="center"
                justify="center"
                className="h-10 w-10 shrink-0 rounded-xl bg-brand-secondary/15 text-brand-secondary"
              >
                <UserRound size={19} />
              </Flex>
              <Box>
                <p className="font-semibold text-content-primary">{s.fullName}</p>
                <p className="text-xs text-content-muted">{s.staffCode}</p>
              </Box>
            </Flex>
            <Badge tone={STAFF_POSITION_TONE[s.position] ?? 'neutral'}>
              {positionLabel[s.position] ?? s.position}
            </Badge>
          </Flex>
          <p className="mt-3 text-sm text-content-secondary">
            {s.email}
            {s.phone && <Text className="ml-2 text-xs text-content-muted">· {s.phone}</Text>}
          </p>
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
