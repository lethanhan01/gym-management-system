import { useTranslation } from 'react-i18next'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/actions'
import { SearchToolbar, Select } from '@/components/ui/forms'
import { Page, PageHeader } from '@/components/ui/layout'
import { ConfirmDialog } from '@/components/ui/overlay'
import { OwnerEquipmentFormModal } from './OwnerEquipmentFormModal'
import { OwnerEquipmentTable } from './OwnerEquipmentTable'
import { useOwnerEquipment } from './useOwnerEquipment'

export default function EquipmentPage() {
  const { t } = useTranslation('owner')
  const {
    statusFilter,
    page,
    search,
    data,
    total,
    totalPages,
    loading,
    error,
    rooms,
    modalOpen,
    editing,
    form,
    saving,
    formError,
    deleteTarget,
    deleting,
    load,
    openCreate,
    openEdit,
    closeModal,
    setField,
    handleSubmit,
    setDeleteTarget,
    handleDelete,
    handleSearchChange,
    updateParam,
  } = useOwnerEquipment()

  const statusOptions = [
    { value: 'active', label: t('equipment.status.active') },
    { value: 'repairing', label: t('equipment.status.repairing') },
    { value: 'broken', label: t('equipment.status.broken') },
    { value: 'retired', label: t('equipment.status.retired') },
  ]
  const statusFilterOptions = [{ value: '', label: t('equipment.status.all') }, ...statusOptions]

  return (
    <Page>
      <PageHeader
        eyebrow={t('equipment.eyebrow')}
        title={t('equipment.title')}
        description={t('equipment.totalCount', { count: total })}
        actions={
          <Button variant="primary" onClick={openCreate}>
            <Plus size={16} /> {t('equipment.addEquipment')}
          </Button>
        }
      />

      <SearchToolbar
        value={search}
        onChange={handleSearchChange}
        placeholder={t('equipment.searchPlaceholder')}
        filters={
          <Select
            id="equipment-status-filter"
            className="w-full sm:w-50"
            value={statusFilter}
            onValueChange={(value) => updateParam('status', value)}
            ariaLabel={t('equipment.filterByStatus')}
            options={statusFilterOptions}
          />
        }
      />

      <OwnerEquipmentTable
        data={data}
        loading={loading}
        error={error}
        page={page}
        totalPages={totalPages}
        total={total}
        onRetry={load}
        onPageChange={(p) => updateParam('page', String(p))}
        onCreate={openCreate}
        onEdit={openEdit}
        onDelete={setDeleteTarget}
      />

      <OwnerEquipmentFormModal
        open={modalOpen}
        editing={editing}
        form={form}
        rooms={rooms}
        saving={saving}
        formError={formError}
        statusOptions={statusOptions}
        onClose={closeModal}
        onSubmit={handleSubmit}
        onFieldChange={setField}
      />

      {deleteTarget && (
        <ConfirmDialog
          open={!!deleteTarget}
          title={t('equipment.deleteConfirmTitle')}
          variant="danger"
          loading={deleting}
          onClose={() => setDeleteTarget(null)}
          onConfirm={handleDelete}
          description={t('equipment.deleteConfirmMsg', {
            name: deleteTarget.name,
            code: deleteTarget.equipmentCode ?? '',
          })}
          confirmLabel={t('equipment.deleteBtn')}
        />
      )}
    </Page>
  )
}
