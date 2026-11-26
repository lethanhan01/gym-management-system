import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { UserRound } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { getApiError } from '@/lib/api-error'
import { formatDate } from '@/utils/date'
import { memberService } from '@/services/member.service'
import type { TrainerStudentSummary } from '@/types/member'
import { useAuthStore } from '@/stores/authStore'
import { ButtonLink } from '@/components/ui/actions'
import { Badge, Card, type ColumnDef, ResponsiveTable } from '@/components/ui/data-display'
import { SearchToolbar, Select } from '@/components/ui/forms'
import { Page, PageHeader } from '@/components/ui/layout'

export default function MembersPage() {
  const { t } = useTranslation('staff')
  const currentUser = useAuthStore((s) => s.user)
  const [searchParams, setSearchParams] = useSearchParams()

  const page = Number(searchParams.get('page') ?? 1)
  const memberStatus = searchParams.get('status') ?? ''
  const memberSubStatus = searchParams.get('subStatus') ?? ''

  const [members, setMembers] = useState<TrainerStudentSummary[]>([])
  const [memberTotal, setMemberTotal] = useState(0)
  const [memberTotalPages, setMemberTotalPages] = useState(1)

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setLoading(true)
    setError(null)

    memberService
      .list({
        page,
        pageSize: 15,
        search: searchParams.get('search') ?? undefined,
        status: memberStatus || undefined,
        subStatus: (memberSubStatus as 'active' | 'expired') || undefined,
      })
      .then((result) => {
        setMembers(result.data)
        setMemberTotal(result.total)
        setMemberTotalPages(Math.max(1, Math.ceil(result.total / 15)))
      })
      .catch((err) => setError(getApiError(err, t('members.list.loadFailed'))))
      .finally(() => setLoading(false))
  }, [page, memberStatus, memberSubStatus, searchParams, t])

  function handleSearchChange(searchVal: string) {
    const next = new URLSearchParams(searchParams)
    searchVal ? next.set('search', searchVal) : next.delete('search')
    next.set('page', '1')
    setSearchParams(next)
  }

  function updateParam(key: string, value: string) {
    const next = new URLSearchParams(searchParams)
    value ? next.set(key, value) : next.delete(key)
    if (key !== 'page') next.set('page', '1')
    setSearchParams(next)
  }

  const columns: ColumnDef<TrainerStudentSummary>[] = [
    {
      key: 'member',
      header: t('members.list.colMember'),
      render: (member) => (
        <div>
          <div className="font-semibold text-fg-primary">{member.fullName}</div>
          <div className="mt-1 text-xs text-fg-dim">
            {member.memberCode} · {member.email}
          </div>
        </div>
      ),
    },
    {
      key: 'package',
      header: t('members.list.colPackage'),
      render: (member) => (
        <span className="text-fg-secondary">
          {member.activeSubscription?.packageName ?? t('members.list.noPackage')}
        </span>
      ),
    },
    {
      key: 'expiry',
      header: t('members.list.colExpiry'),
      render: (member) => (
        <span className="text-fg-secondary">
          {formatDate(member.activeSubscription?.endDate)}
        </span>
      ),
    },
    {
      key: 'status',
      header: t('members.list.colStatus'),
      render: (member) => (
        <Badge status={member.activeSubscription?.status ?? 'inactive'} domain="member" />
      ),
    },
    {
      key: 'actions',
      header: t('members.list.colActions'),
      align: 'right',
      render: (member) => {
        const isSelf = member.userId === currentUser?.userId
        if (isSelf) {
          return <span className="text-xs text-fg-dim">{t('members.list.you')}</span>
        }
        return (
          <ButtonLink
            variant="text-accent"
            size="compact"
            to={`/staff/members/${member.memberId}`}
          >
            {t('members.list.viewDetail')}
          </ButtonLink>
        )
      },
    },
  ]

  return (
    <Page>
      <StaffHeader total={memberTotal} />

      {/* Filters */}
      <SearchToolbar
        value={searchParams.get('search') ?? ''}
        onChange={handleSearchChange}
        placeholder={t('members.list.searchPlaceholder')}
        filters={
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <Select
              id="staff-members-filter-status"
              className="w-full sm:w-[180px]"
              value={memberStatus}
              onValueChange={(v) => updateParam('status', v)}
              ariaLabel={t('members.list.filterByStatus')}
              options={[
                { value: '', label: t('members.list.filterByStatus') },
                { value: 'active', label: t('members.list.statusActive') },
                { value: 'pending_verification', label: t('members.list.statusPendingVerification') },
                { value: 'locked', label: t('members.list.statusLocked') },
              ]}
            />
            <Select
              id="staff-members-filter-sub-status"
              className="w-full sm:w-[180px]"
              value={memberSubStatus}
              onValueChange={(v) => updateParam('subStatus', v)}
              ariaLabel={t('members.list.filterBySubStatus')}
              options={[
                { value: '', label: t('members.list.filterBySubStatus') },
                { value: 'active', label: t('members.list.subStatusActive') },
                { value: 'expired', label: t('members.list.subStatusExpired') },
              ]}
            />
          </div>
        }
      />

      {/* Data Table */}
      <ResponsiveTable
        columns={columns}
        data={members}
        keyExtractor={(item) => item.memberId}
        loading={loading}
        error={error}
        emptyTitle={t('members.list.noMembers')}
        emptyDescription={t('members.list.noMembersDesc')}
        renderMobileCard={(member) => {
          const isSelf = member.userId === currentUser?.userId
          return (
            <Card variant="compact">
              <div className="flex items-start justify-between gap-3">
                <div className="flex gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <UserRound size={19} />
                  </div>
                  <div>
                    <div className="font-semibold text-fg-primary">{member.fullName}</div>
                    <div className="text-xs text-fg-dim">{member.memberCode}</div>
                  </div>
                </div>
                <Badge status={member.activeSubscription?.status ?? 'inactive'} domain="member" />
              </div>
              <div className="mt-3 text-sm text-fg-secondary">
                {member.activeSubscription?.packageName ?? t('members.list.noActivePackage')}
                {member.activeSubscription?.endDate && (
                  <span className="ml-2 text-xs text-fg-dim">
                    · {t('members.list.expiry', { date: formatDate(member.activeSubscription.endDate) })}
                  </span>
                )}
              </div>
              {!isSelf && (
                <div className="mt-4">
                  <ButtonLink
                    variant="secondary"
                    mobileFull
                    to={`/staff/members/${member.memberId}`}
                  >
                    {t('members.list.viewDetailFull')}
                  </ButtonLink>
                </div>
              )}
            </Card>
          )
        }}
        pagination={
          memberTotalPages > 1
            ? {
                page,
                totalPages: memberTotalPages,
                onPageChange: (p) => updateParam('page', String(p)),
                totalItems: memberTotal,
                pageSize: 15,
                showItemCount: true,
              }
            : undefined
        }
      />
    </Page>
  )
}

function StaffHeader({ total }: Readonly<{ total: number }>) {
  const { t } = useTranslation('staff')
  return (
    <PageHeader
      eyebrow={t('members.list.eyebrow')}
      title={t('members.list.title')}
      description={t('members.list.descriptionWithTotal', { total })}
    />
  )
}
