import { useTranslation } from 'react-i18next'
import type { TFunction } from 'i18next'
import { Edit2, Plus, Trash2 } from 'lucide-react'
import { formatVnd } from '@/utils/currency'
import type { Package } from '@/types/package'
import { Button } from '@/components/ui/actions'
import { type ColumnDef, ResponsiveTable, StatusBadge } from '@/components/ui/data-display'

function getPackageStatusLabel(pkg: Package, t: TFunction<'owner'>): string {
  if (pkg.deletedAt) return t('packages.deleted')
  if (pkg.status === 'active') return t('packages.status.active')
  if (pkg.status === 'inactive') return t('packages.status.inactive')
  return pkg.status
}

interface PackagesTableProps {
  readonly packages: Package[]
  readonly loading: boolean
  readonly error: string | null
  readonly page: number
  readonly totalPages: number
  readonly total: number
  readonly pageSize: number
  readonly onRetry: () => void
  readonly onPageChange: (page: number) => void
  readonly onCreate: () => void
  readonly onEdit: (pkg: Package) => void
  readonly onDelete: (pkg: Package) => void
}

export function PackagesTable({
  packages,
  loading,
  error,
  page,
  totalPages,
  total,
  pageSize,
  onRetry,
  onPageChange,
  onCreate,
  onEdit,
  onDelete,
}: PackagesTableProps) {
  const { t } = useTranslation('owner')
  const { t: tCommon } = useTranslation('common')

  const columns: ColumnDef<Package>[] = [
    {
      key: 'code',
      header: t('packages.table.code'),
      render: (pkg) => (
        <span className="font-mono text-xs text-content-muted">{pkg.packageCode}</span>
      ),
    },
    {
      key: 'name',
      header: t('packages.table.name'),
      render: (pkg) => <span className="font-semibold text-content-primary">{pkg.name}</span>,
    },
    {
      key: 'duration',
      header: t('packages.table.duration'),
      render: (pkg) => (
        <span className="text-content-secondary">
          {t('packages.daysCount', { days: pkg.durationDays })}
        </span>
      ),
    },
    {
      key: 'price',
      header: t('packages.table.price'),
      render: (pkg) => (
        <span className="font-semibold text-brand-secondary">
          {formatVnd(Number(pkg.price))}
        </span>
      ),
    },
    {
      key: 'status',
      header: t('packages.table.status'),
      render: (pkg) => (
        <StatusBadge
          status={pkg.deletedAt ? 'deleted' : pkg.status}
          label={getPackageStatusLabel(pkg, t)}
        />
      ),
    },
    {
      key: 'actions',
      header: t('packages.table.actions'),
      align: 'right',
      render: (pkg) => (
        <div className="flex items-center justify-end gap-2">
          {pkg.deletedAt ? (
            <span className="text-xs text-content-muted">{t('packages.noActions')}</span>
          ) : (
            <>
              <Button
                variant="icon"
                size="compact"
                onClick={() => onEdit(pkg)}
                aria-label={tCommon('button.edit')}
              >
                <Edit2 size={15} />
              </Button>
              <Button
                variant="danger"
                size="compact"
                onClick={() => onDelete(pkg)}
                aria-label={
                  pkg.status === 'active'
                    ? t('packages.deactivate')
                    : tCommon('button.delete')
                }
              >
                <Trash2 size={15} />
              </Button>
            </>
          )}
        </div>
      ),
    },
  ]

  return (
    <ResponsiveTable
      columns={columns}
      data={packages}
      keyExtractor={(item) => item.packageId}
      loading={loading}
      error={error}
      onRetry={onRetry}
      emptyTitle={t('packages.notFound')}
      emptyDescription={t('packages.notFoundDesc')}
      emptyAction={
        <Button variant="primary" onClick={onCreate}>
          <Plus size={16} /> {t('packages.createNew')}
        </Button>
      }
      pagination={
        totalPages > 1
          ? {
              page,
              totalPages,
              onPageChange,
              totalItems: total,
              pageSize,
              showItemCount: true,
            }
          : undefined
      }
    />
  )
}
