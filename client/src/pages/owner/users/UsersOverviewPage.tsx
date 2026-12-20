import { useTranslation } from 'react-i18next'
import { Page, PageHeader } from '@/components/ui/layout'
import { TabsBar } from '@/components/ui/navigation'
import { UsersOverviewFilters } from './UsersOverviewFilters'
import { UsersOverviewMembersTable } from './UsersOverviewMembersTable'
import { UsersOverviewStaffTable } from './UsersOverviewStaffTable'
import { type UsersOverviewTab, useUsersOverview } from './useUsersOverview'

export default function UsersOverviewPage() {
  const { t } = useTranslation('owner')
  const {
    tab,
    page,
    search,
    memberStatus,
    memberSubStatus,
    staffPosition,
    members,
    memberTotal,
    staffList,
    staffTotal,
    totalForTab,
    totalPagesForTab,
    loading,
    error,
    handleSearchChange,
    updateParam,
    switchTab,
  } = useUsersOverview()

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

      <TabsBar
        items={[
          { value: 'members', label: t('usersOverview.tabs.members'), badge: memberTotal },
          { value: 'staff', label: t('usersOverview.tabs.staff'), badge: staffTotal },
        ]}
        value={tab}
        onChange={(v) => switchTab(v as UsersOverviewTab)}
        variant="segmented"
        size="sm"
        aria-label={t('usersOverview.title')}
      />

      <UsersOverviewFilters
        tab={tab}
        search={search}
        memberStatus={memberStatus}
        memberSubStatus={memberSubStatus}
        staffPosition={staffPosition}
        onSearchChange={handleSearchChange}
        onUpdateParam={updateParam}
      />

      {tab === 'members' ? (
        <UsersOverviewMembersTable
          members={members}
          loading={loading}
          error={error}
          page={page}
          totalPages={totalPagesForTab}
          total={totalForTab}
          onPageChange={(p) => updateParam('page', String(p))}
        />
      ) : (
        <UsersOverviewStaffTable
          staffList={staffList}
          loading={loading}
          error={error}
          page={page}
          totalPages={totalPagesForTab}
          total={totalForTab}
          onPageChange={(p) => updateParam('page', String(p))}
        />
      )}
    </Page>
  )
}
