import { useTranslation } from 'react-i18next'
import type { GymRoom } from '@/types/facility'
import { SearchToolbar, Select } from '@/components/ui/forms'
import { Flex } from '@/components/ui/layout'

interface EquipmentFiltersBarProps {
  searchValue: string
  statusFilter: string
  roomId: string
  statusOptions: Array<{ value: string; label: string }>
  rooms: GymRoom[]
  onSearchChange: (value: string) => void
  onUpdateParam: (key: string, value: string) => void
}

export function EquipmentFiltersBar({
  searchValue,
  statusFilter,
  roomId,
  statusOptions,
  rooms,
  onSearchChange,
  onUpdateParam,
}: Readonly<EquipmentFiltersBarProps>) {
  const { t } = useTranslation('staff')

  return (
    <SearchToolbar
      value={searchValue}
      onChange={onSearchChange}
      placeholder={t('equipment.searchPlaceholder')}
      filters={
        <Flex direction="column" align="stretch" gap={3} className="sm:flex-row sm:items-center">
          <Select
            id="staff-equipment-filter-status"
            className="w-full sm:w-[180px]"
            value={statusFilter}
            onValueChange={(value) => onUpdateParam('status', value)}
            ariaLabel={t('equipment.filterByStatus')}
            options={statusOptions}
          />
          <Select
            id="staff-equipment-filter-room"
            className="w-full sm:w-[180px]"
            value={roomId}
            onValueChange={(value) => onUpdateParam('roomId', value)}
            ariaLabel={t('equipment.filterByRoom')}
            options={[
              { value: '', label: t('equipment.allRooms') },
              ...rooms.map((r) => ({ value: r.roomId, label: r.name })),
            ]}
          />
        </Flex>
      }
    />
  )
}
