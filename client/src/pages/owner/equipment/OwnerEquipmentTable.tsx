import { useTranslation } from 'react-i18next'
import { Edit2, Plus, Trash2 } from 'lucide-react'
import { formatDate } from '@/utils/date'
import type { Equipment } from '@/types/facility'
import { Button } from '@/components/ui/actions'
import { type ColumnDef, ResponsiveTable, StatusBadge } from '@/components/ui/data-display'
import { Flex } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'

interface OwnerEquipmentTableProps {
  readonly data: Equipment[]
  readonly loading: boolean
  readonly error: string | null
  readonly page: number
  readonly totalPages: number
  readonly total: number
  readonly onRetry: () => void
  readonly onPageChange: (page: number) => void
  readonly onCreate: () => void
  readonly onEdit: (eq: Equipment) => void
  readonly onDelete: (eq: Equipment) => void
}

export function OwnerEquipmentTable({
  data,
  loading,
  error,
  page,
  totalPages,
  total,
  onRetry,
  onPageChange,
  onCreate,
  onEdit,
  onDelete,
}: OwnerEquipmentTableProps) {
  const { t } = useTranslation('owner')
  const { t: tCommon } = useTranslation('common')

  const columns: ColumnDef<Equipment>[] = [
    {
      key: 'code',
      header: t('equipment.table.code'),
      render: (eq) => (
        <code className="font-mono text-xs text-content-muted">{eq.equipmentCode}</code>
      ),
    },
    {
      key: 'name',
      header: t('equipment.table.name'),
      render: (eq) => <strong className="font-semibold text-content-primary">{eq.name}</strong>,
    },
    {
      key: 'room',
      header: t('equipment.table.room'),
      render: (eq) => (
        <Text className="text-content-secondary">
          {eq.roomName ?? <em className="italic text-content-muted">{t('equipment.noRoom')}</em>}
        </Text>
      ),
    },
    {
      key: 'importDate',
      header: t('equipment.table.importDate'),
      render: (eq) => (
        <time className="text-content-secondary">{formatDate(eq.importDate)}</time>
      ),
    },
    {
      key: 'warrantyUntil',
      header: t('equipment.table.warrantyUntil'),
      render: (eq) => (
        <time className="text-content-secondary">{formatDate(eq.warrantyUntil)}</time>
      ),
    },
    {
      key: 'status',
      header: t('equipment.table.status'),
      render: (eq) => <StatusBadge status={eq.status} />,
    },
    {
      key: 'actions',
      header: t('equipment.table.actions'),
      align: 'right',
      render: (eq) => (
        <Flex align="center" justify="end" gap={2}>
          <Button
            variant="icon"
            size="compact"
            onClick={() => onEdit(eq)}
            aria-label={tCommon('button.edit')}
          >
            <Edit2 size={15} />
          </Button>
          <Button
            variant="danger"
            size="compact"
            onClick={() => onDelete(eq)}
            aria-label={tCommon('button.delete')}
          >
            <Trash2 size={15} />
          </Button>
        </Flex>
      ),
    },
  ]

  return (
    <ResponsiveTable
      columns={columns}
      data={data}
      keyExtractor={(item) => item.equipmentId}
      loading={loading}
      error={error}
      onRetry={onRetry}
      emptyTitle={t('equipment.notFound')}
      emptyDescription={t('equipment.notFoundDesc')}
      emptyAction={
        <Button variant="primary" onClick={onCreate}>
          <Plus size={15} /> {t('equipment.addEquipment')}
        </Button>
      }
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
