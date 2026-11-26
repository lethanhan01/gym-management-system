import { useTranslation } from 'react-i18next'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/actions'
import { SearchToolbar, Select } from '@/components/ui/forms'
import { Page, PageHeader } from '@/components/ui/layout'
import { ConfirmDialog } from '@/components/ui/overlay'
import { PackageFormModal } from './PackageFormModal'
import { PackagesTable } from './PackagesTable'
import { PACKAGES_PAGE_SIZE, useOwnerPackages } from './useOwnerPackages'

export default function PackagesPage() {
  const { t } = useTranslation('owner')
  const { t: tCommon } = useTranslation('common')
  const {
    packages,
    total,
    page,
    totalPages,
    loading,
    error,
    search,
    statusFilter,
    editingPkg,
    showCreate,
    deletingPkg,
    deleting,
    setPage,
    setEditingPkg,
    setShowCreate,
    setDeletingPkg,
    fetchPackages,
    handleSearchChange,
    handleStatusFilterChange,
    handleSaved,
    handleDeleteConfirm,
  } = useOwnerPackages()

  return (
    <Page>
      <PageHeader
        eyebrow={t('packages.eyebrow')}
        title={t('packages.title')}
        description={t('packages.totalCount', { total })}
        actions={
          <Button variant="primary" onClick={() => setShowCreate(true)}>
            <Plus size={16} /> {t('packages.createNew')}
          </Button>
        }
      />

      <SearchToolbar
        value={search}
        onChange={handleSearchChange}
        placeholder={t('packages.searchPlaceholder')}
        filters={
          <Select
            id="packages-status-filter"
            ariaLabel={t('packages.table.status')}
            value={statusFilter ?? 'active'}
            onValueChange={handleStatusFilterChange}
            className="w-full sm:w-40"
            required
            options={[
              { value: 'active', label: t('packages.status.active') },
              { value: 'inactive', label: t('packages.status.inactive') },
            ]}
          />
        }
      />

      <PackagesTable
        packages={packages}
        loading={loading}
        error={error}
        page={page}
        totalPages={totalPages}
        total={total}
        pageSize={PACKAGES_PAGE_SIZE}
        onRetry={() => void fetchPackages(page)}
        onPageChange={setPage}
        onCreate={() => setShowCreate(true)}
        onEdit={setEditingPkg}
        onDelete={setDeletingPkg}
      />

      {(showCreate || editingPkg) && (
        <PackageFormModal
          key={editingPkg?.packageId ?? 'new'}
          pkg={editingPkg}
          onClose={() => {
            setShowCreate(false)
            setEditingPkg(undefined)
          }}
          onSaved={handleSaved}
        />
      )}

      {deletingPkg && (
        <ConfirmDialog
          open={!!deletingPkg}
          title={t('packages.deleteModal.title')}
          variant="danger"
          loading={deleting}
          onClose={() => setDeletingPkg(undefined)}
          onConfirm={handleDeleteConfirm}
          description={
            deletingPkg.status === 'active'
              ? t('packages.deleteModal.deactivateMsg', { name: deletingPkg.name })
              : t('packages.deleteModal.deleteMsg', { name: deletingPkg.name })
          }
          confirmLabel={
            deletingPkg.status === 'active'
              ? t('packages.deleteModal.deactivateBtn')
              : tCommon('button.delete')
          }
        />
      )}
    </Page>
  )
}
