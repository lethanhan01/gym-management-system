import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { UserRound } from 'lucide-react'
import { getApiError } from '@/lib/api-error'
import { formatDate } from '@/utils/date'
import { memberService } from '@/services/member.service'
import type { TrainerStudentSummary } from '@/types/member'
import { staffService } from '@/services/staff.service'
import type { StaffPosition, StaffProfile } from '@/types/staff'
import { STAFF_POSITION_TONE, USER_STATUS_TONE } from '@/lib/owner-constants'
import { ButtonLink } from '@/components/ui/actions'
import { Badge, Card, type ColumnDef, ResponsiveTable } from '@/components/ui/data-display'
import { SearchToolbar, Select } from '@/components/ui/forms'
import { Page, PageHeader } from '@/components/ui/layout'
import { TabsBar } from '@/components/ui/navigation'

type Tab = 'members' | 'staff'

export default function UsersOverviewPage() {
  const { t } = useTranslation('owner')
  const { t: tCommon } = useTranslation('common')

  const [searchParams, setSearchParams] = useSearchParams()

  const tab = (searchParams.get('tab') as Tab | null) ?? 'members'
  const page = Number(searchParams.get('page') ?? 1)
  const memberStatus = searchParams.get('status') ?? ''
  const memberSubStatus = searchParams.get('subStatus') ?? ''
  const staffPosition = searchParams.get('position') ?? ''

  const [members, setMembers] = useState<TrainerStudentSummary[]>([])
  const [memberTotal, setMemberTotal] = useState(0)
  const [memberTotalPages, setMemberTotalPages] = useState(1)

  const [staffList, setStaffList] = useState<StaffProfile[]>([])
  const [staffTotal, setStaffTotal] = useState(0)
  const [staffTotalPages, setStaffTotalPages] = useState(1)

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setLoading(true)
    setError(null)

    if (tab === 'members') {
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
        .catch((err) => setError(getApiError(err, tCommon('error.loadFailed'))))
        .finally(() => setLoading(false))
    } else {
      staffService
        .list({
          page,
          pageSize: 15,
          search: searchParams.get('search') ?? undefined,
          position: ['owner', 'staff', 'trainer', 'member'].includes(staffPosition)
            ? (staffPosition as StaffPosition)
            : undefined,
        })
        .then((result) => {
          setStaffList(result.data)
          setStaffTotal(result.total)
          setStaffTotalPages(Math.max(1, Math.ceil(result.total / 15)))
        })
        .catch((err) => setError(getApiError(err, tCommon('error.loadFailed'))))
        .finally(() => setLoading(false))
    }
  }, [tab, page, memberStatus, memberSubStatus, staffPosition, searchParams, tCommon])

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

  function switchTab(tTab: Tab) {
    setSearchParams({ tab: tTab })
  }

  const totalForTab = tab === 'members' ? memberTotal : staffTotal
  const totalPagesForTab = tab === 'members' ? memberTotalPages : staffTotalPages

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

  const POSITION_LABEL: Record<string, string> = {
    trainer: t('usersOverview.positions.trainer'),
    pt: t('usersOverview.positions.pt'),
    staff: t('usersOverview.positions.staff'),
    owner: t('usersOverview.positions.owner'),
  }
  const USER_STATUS_LABEL: Record<string, string> = {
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
          {POSITION_LABEL[s.position] ?? s.position}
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
          {USER_STATUS_LABEL[s.status ?? 'active'] ?? s.status ?? 'active'}
        </Badge>
      ),
    },
  ]

  return (
    <Page>
      <PageHeader
        eyebrow={t('usersOverview.eyebrow')}
        title={t('usersOverview.title')}
        description={t('usersOverview.description', {
          total: totalForTab,
          type: tab === 'members' ? t('usersOverview.tabs.members') : t('usersOverview.tabs.staff'),
        })}
      />

      {/* Tabs */}
      <TabsBar
        items={[
          { value: 'members', label: t('usersOverview.tabs.members'), badge: memberTotal },
          { value: 'staff', label: t('usersOverview.tabs.staff'), badge: staffTotal },
        ]}
        value={tab}
        onChange={(v) => switchTab(v as Tab)}
        variant="segmented"
        size="sm"
        aria-label={t('usersOverview.title')}
      />

      {/* Filters */}
      <SearchToolbar
        value={searchParams.get('search') ?? ''}
        onChange={handleSearchChange}
        placeholder={
          tab === 'members'
            ? t('usersOverview.filter.searchMember')
            : t('usersOverview.filter.searchStaff')
        }
        filters={
          tab === 'members' ? (
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <Select
                id="users-overview-member-status"
                className="w-full sm:w-[180px]"
                value={memberStatus}
                onValueChange={(v) => updateParam('status', v)}
                ariaLabel={t('usersOverview.memberStatus.all')}
                options={[
                  { value: '', label: t('usersOverview.memberStatus.all') },
                  { value: 'active', label: t('usersOverview.memberStatus.active') },
                  { value: 'pending_verification', label: t('usersOverview.memberStatus.pendingVerification') },
                  { value: 'locked', label: t('usersOverview.memberStatus.locked') },
                ]}
              />
              <Select
                id="users-overview-member-sub-status"
                className="w-full sm:w-[180px]"
                value={memberSubStatus}
                onValueChange={(v) => updateParam('subStatus', v)}
                ariaLabel={t('usersOverview.packageStatus.all')}
                options={[
                  { value: '', label: t('usersOverview.packageStatus.all') },
                  { value: 'active', label: t('usersOverview.packageStatus.active') },
                  { value: 'expired', label: t('usersOverview.packageStatus.expired') },
                ]}
              />
            </div>
          ) : (
            <Select
              id="users-overview-staff-position"
              className="w-full sm:w-[180px]"
              value={staffPosition}
              onValueChange={(v) => updateParam('position', v)}
              ariaLabel={t('usersOverview.filter.position')}
              options={[
                { value: '', label: t('usersOverview.filter.position') },
                { value: 'trainer', label: t('usersOverview.positions.trainer') },
                { value: 'staff', label: t('usersOverview.positions.staff') },
                { value: 'owner', label: t('usersOverview.positions.owner') },
              ]}
            />
          )
        }
      />

      {tab === 'members' ? (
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
                <ButtonLink
                  variant="secondary"
                  mobileFull
                  to={`/staff/members/${member.memberId}`}
                >
                  {tCommon('button.viewDetail')}
                </ButtonLink>
              </div>
            </Card>
          )}
          pagination={
            totalPagesForTab > 1
              ? {
                  page,
                  totalPages: totalPagesForTab,
                  onPageChange: (p) => updateParam('page', String(p)),
                  totalItems: totalForTab,
                  pageSize: 15,
                  showItemCount: true,
                }
              : undefined
          }
        />
      ) : (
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
                  {POSITION_LABEL[s.position] ?? s.position}
                </Badge>
              </div>
              <div className="mt-3 text-sm text-content-secondary">
                {s.email}
                {s.phone && <span className="ml-2 text-xs text-content-muted">· {s.phone}</span>}
              </div>
            </Card>
          )}
          pagination={
            totalPagesForTab > 1
              ? {
                  page,
                  totalPages: totalPagesForTab,
                  onPageChange: (p) => updateParam('page', String(p)),
                  totalItems: totalForTab,
                  pageSize: 15,
                  showItemCount: true,
                }
              : undefined
          }
        />
      )}
    </Page>
  )
}
