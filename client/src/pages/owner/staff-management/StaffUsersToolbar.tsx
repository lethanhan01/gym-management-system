import { useTranslation } from 'react-i18next'
import { SearchToolbar, Select } from '@/components/ui/forms'
import { Flex } from '@/components/ui/layout'

interface StaffUsersToolbarProps {
  search: string
  position: string
  status: string
  onSearchChange: (val: string) => void
  onPositionChange: (val: string) => void
  onStatusChange: (val: string) => void
}

export function StaffUsersToolbar({
  search,
  position,
  status,
  onSearchChange,
  onPositionChange,
  onStatusChange,
}: StaffUsersToolbarProps) {
  const { t } = useTranslation('owner')

  return (
    <SearchToolbar
      value={search}
      onChange={onSearchChange}
      placeholder={t('staffManagement.users.searchPlaceholder')}
      filters={
        <Flex direction="column" align="stretch" gap={3} className="sm:flex-row sm:items-center">
          <Select
            id="staff-users-position-filter"
            ariaLabel={t('staffManagement.users.positions.all')}
            className="w-full sm:w-44"
            value={position}
            onValueChange={onPositionChange}
            options={[
              { value: '', label: t('staffManagement.users.positions.all') },
              { value: 'staff', label: t('staffManagement.users.positions.staff') },
              { value: 'trainer', label: t('staffManagement.users.positions.trainer') },
              { value: 'owner', label: t('staffManagement.users.positions.owner') },
            ]}
          />
          <Select
            id="staff-users-status-filter"
            ariaLabel={t('staffManagement.users.statusFilter.all')}
            className="w-full sm:w-44"
            value={status}
            onValueChange={onStatusChange}
            required
            options={[
              { value: '', label: t('staffManagement.users.statusFilter.all') },
              { value: 'active', label: t('usersOverview.userStatus.active') },
              {
                value: 'pending_verification',
                label: t('usersOverview.userStatus.pendingVerification'),
              },
              { value: 'locked', label: t('usersOverview.userStatus.locked') },
              { value: 'deleted', label: t('usersOverview.userStatus.deleted') },
            ]}
          />
        </Flex>
      }
    />
  )
}
