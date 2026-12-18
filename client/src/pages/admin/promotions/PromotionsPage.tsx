import { useTranslation } from 'react-i18next'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/actions'
import { SearchToolbar, Select } from '@/components/ui/forms'
import { Flex, Page, PageHeader } from '@/components/ui/layout'
import { ConfirmDialog } from '@/components/ui/overlay'
import { PromotionFormModal } from './PromotionFormModal'
import { PromotionsTable } from './PromotionsTable'
import { usePromotionsPage } from './usePromotionsPage'

export default function PromotionsPage() {
  const { t } = useTranslation('common')
  const {
    promotions,
    totalPages,
    loading,
    error,
    refetch,
    page,
    setPage,
    search,
    handleSearchChange,
    typeFilter,
    handleTypeFilterChange,
    sourceFilter,
    handleSourceFilterChange,
    statusFilter,
    handleStatusFilterChange,
    showCreate,
    setShowCreate,
    editingPromo,
    setEditingPromo,
    deletingPromo,
    setDeletingPromo,
    deleting,
    togglingId,
    handleToggleStatus,
    handleDeleteConfirm,
    handleCopyCode,
  } = usePromotionsPage()

  return (
    <Page className="space-y-6">
      <PageHeader
        eyebrow={t('promotions.eyebrow')}
        title={t('promotions.title')}
        description={t('promotions.description')}
        actions={
          <Button
            variant="primary"
            leftIcon={<Plus size={16} />}
            onClick={() => setShowCreate(true)}
          >
            {t('promotions.createBtn')}
          </Button>
        }
      />

      <SearchToolbar
        value={search}
        onChange={handleSearchChange}
        placeholder={t('promotions.searchPlaceholder')}
        filters={
          <Flex gap={2} wrap="wrap">
            <Select
              id="promotions-type-filter"
              ariaLabel={t('promotions.table.type')}
              value={typeFilter}
              onValueChange={handleTypeFilterChange}
              className="w-full sm:w-44"
              options={[
                { value: 'all', label: t('promotions.filterAllTypes') },
                { value: 'time_based', label: t('promotions.typeTimeBased') },
                { value: 'promo_code', label: t('promotions.typePromoCode') },
              ]}
            />
            <Select
              id="promotions-source-filter"
              ariaLabel={t('promotions.filterAllSources')}
              value={sourceFilter}
              onValueChange={handleSourceFilterChange}
              className="w-full sm:w-40"
              options={[
                { value: 'all', label: t('promotions.filterAllSources') },
                { value: 'manual', label: t('promotions.sourceManual') },
                { value: 'referral_reward', label: t('promotions.sourceReferral') },
              ]}
            />
            <Select
              id="promotions-status-filter"
              ariaLabel={t('promotions.table.status')}
              value={statusFilter}
              onValueChange={handleStatusFilterChange}
              className="w-full sm:w-36"
              options={[
                { value: 'all', label: t('promotions.filterAllStatuses') },
                { value: 'active', label: t('status.active') },
                { value: 'inactive', label: t('status.inactive') },
              ]}
            />
          </Flex>
        }
      />

      <PromotionsTable
        promotions={promotions}
        loading={loading}
        error={error}
        page={page}
        totalPages={totalPages}
        togglingId={togglingId}
        onRetry={() => void refetch()}
        onPageChange={setPage}
        onCopyCode={(code) => void handleCopyCode(code)}
        onToggleStatus={(promo) => void handleToggleStatus(promo)}
        onEdit={setEditingPromo}
        onDelete={setDeletingPromo}
      />

      {showCreate || editingPromo ? (
        <PromotionFormModal
          key={editingPromo?.promotionId ?? 'new'}
          promotion={editingPromo}
          onClose={() => {
            setShowCreate(false)
            setEditingPromo(undefined)
          }}
        />
      ) : null}

      {deletingPromo ? (
        <ConfirmDialog
          open
          variant="danger"
          loading={deleting}
          title={t('promotions.confirmDeleteTitle')}
          description={t('promotions.confirmDeleteDesc')}
          confirmLabel={t('button.delete')}
          onClose={() => setDeletingPromo(undefined)}
          onConfirm={() => void handleDeleteConfirm()}
        />
      ) : null}
    </Page>
  )
}
