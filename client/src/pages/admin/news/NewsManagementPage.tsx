import { useTranslation } from 'react-i18next'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/actions'
import { SearchToolbar, Select } from '@/components/ui/forms'
import { Flex, Page, PageHeader } from '@/components/ui/layout'
import { ConfirmDialog } from '@/components/ui/overlay'
import {
  getNewsCategoryLabelKey,
  getNewsStatusLabelKey,
  NEWS_CATEGORIES,
} from '@/components/news/news-labels'
import type { NewsStatus } from '@/types/news'
import { NewsFormModal } from './NewsFormModal'
import { NewsTable } from './NewsTable'
import { useNewsManagementPage } from './useNewsManagementPage'

const STATUS_OPTIONS: readonly NewsStatus[] = ['draft', 'published', 'archived'] as const

export default function NewsManagementPage() {
  const { t } = useTranslation('common')
  const {
    articles,
    totalPages,
    loading,
    error,
    refetch,
    page,
    setPage,
    search,
    handleSearchChange,
    categoryFilter,
    handleCategoryChange,
    statusFilter,
    handleStatusChange,
    showCreate,
    setShowCreate,
    editingArticle,
    setEditingArticle,
    deletingArticle,
    setDeletingArticle,
    publishingArticle,
    setPublishingArticle,
    resendingArticle,
    setResendingArticle,
    busyId,
    deleting,
    publishing,
    resending,
    handleRequestToggleStatus,
    handleConfirmPublish,
    handleTogglePin,
    handleConfirmResendLine,
    handleConfirmDelete,
  } = useNewsManagementPage()

  return (
    <Page className="space-y-6">
      <PageHeader
        eyebrow={t('news.eyebrow')}
        title={t('news.title')}
        description={t('news.description')}
        actions={
          <Button
            variant="primary"
            leftIcon={<Plus size={16} />}
            onClick={() => setShowCreate(true)}
          >
            {t('news.createBtn')}
          </Button>
        }
      />

      <SearchToolbar
        value={search}
        onChange={handleSearchChange}
        placeholder={t('news.searchPlaceholder')}
        filters={
          <Flex gap={2} wrap="wrap">
            <Select
              id="admin-news-category-filter"
              ariaLabel={t('news.table.category')}
              value={categoryFilter}
              onValueChange={handleCategoryChange}
              className="w-full sm:w-48"
              options={[
                { value: 'all', label: t('news.filterAllCategories') },
                ...NEWS_CATEGORIES.map((cat) => ({
                  value: cat,
                  label: t(getNewsCategoryLabelKey(cat)),
                })),
              ]}
            />
            <Select
              id="admin-news-status-filter"
              ariaLabel={t('news.table.status')}
              value={statusFilter}
              onValueChange={handleStatusChange}
              className="w-full sm:w-40"
              options={[
                { value: 'all', label: t('news.filterAllStatuses') },
                ...STATUS_OPTIONS.map((st) => ({
                  value: st,
                  label: t(getNewsStatusLabelKey(st)),
                })),
              ]}
            />
          </Flex>
        }
      />

      <NewsTable
        articles={articles}
        loading={loading}
        error={error}
        page={page}
        totalPages={totalPages}
        busyId={busyId}
        onRetry={() => void refetch()}
        onPageChange={setPage}
        onTogglePin={(article) => void handleTogglePin(article)}
        onToggleStatus={handleRequestToggleStatus}
        onResendLine={setResendingArticle}
        onEdit={setEditingArticle}
        onDelete={setDeletingArticle}
      />

      {showCreate || editingArticle ? (
        <NewsFormModal
          key={editingArticle?.newsId ?? 'new'}
          article={editingArticle}
          onClose={() => {
            setShowCreate(false)
            setEditingArticle(undefined)
          }}
        />
      ) : null}

      {publishingArticle ? (
        <ConfirmDialog
          open
          loading={publishing}
          title={t('news.confirm.publishTitle')}
          description={t('news.confirm.publishDesc')}
          confirmLabel={t('news.confirm.publishConfirm')}
          onClose={() => setPublishingArticle(undefined)}
          onConfirm={() => void handleConfirmPublish()}
        />
      ) : null}

      {resendingArticle ? (
        <ConfirmDialog
          open
          loading={resending}
          title={t('news.confirm.resendLineTitle')}
          description={t('news.confirm.resendLineDesc')}
          confirmLabel={t('news.confirm.resendLineConfirm')}
          onClose={() => setResendingArticle(undefined)}
          onConfirm={() => void handleConfirmResendLine()}
        />
      ) : null}

      {deletingArticle ? (
        <ConfirmDialog
          open
          variant="danger"
          loading={deleting}
          title={t('news.confirm.deleteTitle')}
          description={t('news.confirm.deleteDesc')}
          confirmLabel={t('button.delete')}
          onClose={() => setDeletingArticle(undefined)}
          onConfirm={() => void handleConfirmDelete()}
        />
      ) : null}
    </Page>
  )
}
