import { useTranslation } from 'react-i18next'
import { UserRound } from 'lucide-react'
import { formatDate } from '@/utils/date'
import type { TrainerStudentSummary } from '@/types/member'
import { ButtonLink } from '@/components/ui/actions'
import { Badge, Card, type ColumnDef, ResponsiveTable } from '@/components/ui/data-display'

interface UsersOverviewMembersTableProps {
  readonly members: TrainerStudentSummary[]
  readonly loading: boolean
  readonly error: string | null
  readonly page: number
  readonly totalPages: number
  readonly total: number
  readonly onPageChange: (page: number) => void
}

export function UsersOverviewMembersTable({
  members,
  loading,
  error,
  page,
  totalPages,
  total,
  onPageChange,
}: UsersOverviewMembersTableProps) {
  const { t } = useTranslation('owner')
  const { t: tCommon } = useTranslation('common')

  const memberColumns: ColumnDef<TrainerStudentSummary>[] = [
    {
      key: 'name',
      header: t('usersOverview.memberTable.name'),
      render: (member) => (
        <div>
          <div className="font-semibold text-content-primary">{member.fullName}</div>
          <div className="mt-1 text-xs text-content-muted">
            {member.memberCode} · {member.email}
          </div>
        </div>
      ),
    },
    {
      key: 'package',
      header: t('usersOverview.memberTable.package'),
      render: (member) => (
        <span className="text-content-secondary">
          {member.activeSubscription?.packageName ?? t('usersOverview.noPackage')}
        </span>
      ),
    },
    {
      key: 'expiry',
      header: t('usersOverview.memberTable.expiry'),
      render: (member) => (
        <span className="text-content-secondary">
          {formatDate(member.activeSubscription?.endDate)}
        </span>
      ),
    },
    {
      key: 'status',
      header: t('usersOverview.memberTable.status'),
      render: (member) => (
        <Badge status={member.activeSubscription?.status ?? member.status} domain="member" />
      ),
    },
    {
      key: 'actions',
      header: t('usersOverview.memberTable.actions'),
      align: 'right',
      render: (member) => (
        <ButtonLink
          variant="text-accent"
          size="compact"
          to={`/staff/members/${member.memberId}`}
        >
          {tCommon('button.viewDetail')}
        </ButtonLink>
      ),
    },
  ]

  return (
    <ResponsiveTable
      columns={memberColumns}
      data={members}
      keyExtractor={(item) => item.memberId}
      loading={loading}
      error={error}
      emptyTitle={t('usersOverview.notFound')}
      emptyDescription={t('usersOverview.notFoundDesc')}
      renderMobileCard={(member) => (
        <Card variant="compact">
          <div className="flex items-start justify-between gap-3">
            <div className="flex gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-secondary/15 text-brand-secondary">
                <UserRound size={19} />
              </div>
              <div>
                <div className="font-semibold text-content-primary">{member.fullName}</div>
                <div className="text-xs text-content-muted">{member.memberCode}</div>
              </div>
            </div>
            <Badge status={member.activeSubscription?.status ?? member.status} domain="member" />
          </div>
          <div className="mt-3 text-sm text-content-secondary">
            {member.activeSubscription?.packageName ?? t('usersOverview.noPackage')}
            {member.activeSubscription?.endDate && (
              <span className="ml-2 text-xs text-content-muted">
                ·{' '}
                {t('usersOverview.expiresOn', {
                  date: formatDate(member.activeSubscription.endDate),
                })}
              </span>
            )}
          </div>
          <div className="mt-4">
            <ButtonLink variant="secondary" mobileFull to={`/staff/members/${member.memberId}`}>
              {tCommon('button.viewDetail')}
            </ButtonLink>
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
