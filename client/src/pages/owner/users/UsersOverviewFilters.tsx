import { useTranslation } from 'react-i18next'
import { SearchToolbar, Select } from '@/components/ui/forms'
import { Flex } from '@/components/ui/layout'
import type { UsersOverviewTab } from './useUsersOverview'

interface UsersOverviewFiltersProps {
  readonly tab: UsersOverviewTab
  readonly search: string
  readonly memberStatus: string
  readonly memberSubStatus: string
  readonly staffPosition: string
  readonly onSearchChange: (value: string) => void
  readonly onUpdateParam: (key: string, value: string) => void
}

export function UsersOverviewFilters({
  tab,
  search,
  memberStatus,
  memberSubStatus,
  staffPosition,
  onSearchChange,
  onUpdateParam,
}: UsersOverviewFiltersProps) {
  const { t } = useTranslation('owner')

  return (
    <SearchToolbar
      value={search}
      onChange={onSearchChange}
      placeholder={
        tab === 'members'
          ? t('usersOverview.filter.searchMember')
          : t('usersOverview.filter.searchStaff')
      }
      filters={
        tab === 'members' ? (
          <Flex direction="column" align="stretch" gap={3} className="sm:flex-row sm:items-center">
            <Select
              id="users-overview-member-status"
              className="w-full sm:w-45"
              value={memberStatus}
              onValueChange={(v) => onUpdateParam('status', v)}
              ariaLabel={t('usersOverview.memberStatus.all')}
              options={[
                { value: '', label: t('usersOverview.memberStatus.all') },
                { value: 'active', label: t('usersOverview.memberStatus.active') },
                {
                  value: 'pending_verification',
                  label: t('usersOverview.memberStatus.pendingVerification'),
                },
                { value: 'locked', label: t('usersOverview.memberStatus.locked') },
              ]}
            />
            <Select
              id="users-overview-member-sub-status"
              className="w-full sm:w-45"
              value={memberSubStatus}
              onValueChange={(v) => onUpdateParam('subStatus', v)}
              ariaLabel={t('usersOverview.packageStatus.all')}
              options={[
                { value: '', label: t('usersOverview.packageStatus.all') },
                { value: 'active', label: t('usersOverview.packageStatus.active') },
                { value: 'expired', label: t('usersOverview.packageStatus.expired') },
              ]}
            />
          </Flex>
        ) : (
          <Select
            id="users-overview-staff-position"
            className="w-full sm:w-45"
            value={staffPosition}
            onValueChange={(v) => onUpdateParam('position', v)}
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
  )
}
