import type { ReactNode } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/actions'
import { Image } from '@/components/ui/data-display'
import { Flex, Grid, Page, PageEmptyState, PageErrorState, PageHeader, PageSkeleton } from '@/components/ui/layout'
import { Modal } from '@/components/ui/overlay'
import { Text } from '@/components/ui/typography'
import { FeedbackDetailModal } from './FeedbackDetailModal'
import { FeedbackFiltersBar } from './FeedbackFiltersBar'
import { FeedbackListCard } from './FeedbackListCard'
import { useStaffFeedback } from './useStaffFeedback'

export default function StaffFeedbackPage() {
  const { t } = useTranslation('staff')
  const { t: tCommon } = useTranslation('common')
  const {
    status,
    feedbackType,
    rating,
    page,
    data,
    total,
    totalPages,
    loading,
    error,
    statusLabel,
    selected,
    nextStatus,
    setNextStatus,
    response,
    setResponse,
    saving,
    previewImage,
    setPreviewImage,
    nextStatusOptions,
    load,
    updateParam,
    openDetail,
    closeDetail,
    handleUpdate,
  } = useStaffFeedback()

  let feedbackContent: ReactNode
  if (loading) {
    feedbackContent = <PageSkeleton rows={6} />
  } else if (error) {
    feedbackContent = <PageErrorState message={error} onRetry={load} />
  } else if (data.length === 0) {
    feedbackContent = (
      <PageEmptyState title={t('feedback.noFeedback')} description={t('feedback.noFeedbackDesc')} />
    )
  } else {
    feedbackContent = (
      <Grid gap={3}>
        {data.map((fb) => (
          <FeedbackListCard key={fb.feedbackId} feedback={fb} onSelect={openDetail} />
        ))}
      </Grid>
    )
  }

  return (
    <Page>
      <PageHeader
        eyebrow={t('feedback.eyebrow')}
        title={t('feedback.title')}
        description={
          statusLabel
            ? t('feedback.descriptionFiltered', { total, status: statusLabel })
            : t('feedback.descriptionAll', { total })
        }
      />

      <FeedbackFiltersBar
        status={status}
        feedbackType={feedbackType}
        rating={rating}
        onUpdateParam={updateParam}
      />

      {feedbackContent}

      {totalPages > 1 && (
        <nav aria-label="Pagination" className="flex items-center justify-center gap-3 mt-4">
          <Button
            type="button"
            variant="icon"
            disabled={page <= 1}
            onClick={() => updateParam('page', String(page - 1))}
            aria-label={tCommon('pagination.prev')}
          >
            <ChevronLeft size={17} />
          </Button>
          <Text as="span" className="text-sm text-fg-secondary">
            {t('feedback.page', { page, total: totalPages })}
          </Text>
          <Button
            type="button"
            variant="icon"
            disabled={page >= totalPages}
            onClick={() => updateParam('page', String(page + 1))}
            aria-label={tCommon('pagination.next')}
          >
            <ChevronRight size={17} />
          </Button>
        </nav>
      )}

      <FeedbackDetailModal
        selected={selected}
        nextStatus={nextStatus}
        onNextStatusChange={setNextStatus}
        response={response}
        onResponseChange={setResponse}
        saving={saving}
        nextStatusOptions={nextStatusOptions}
        onClose={closeDetail}
        onSubmit={handleUpdate}
        onPreviewImage={setPreviewImage}
      />

      <Modal
        open={Boolean(previewImage)}
        onClose={() => setPreviewImage(null)}
        title={t('feedback.previewImageTitle')}
        size="2xl"
        contentClassName="bg-surface-card border-line-default p-3"
      >
        {previewImage && (
          <Flex align="center" justify="center" className="p-2">
            <Image
              src={previewImage}
              alt="full preview"
              fit="contain"
              radius="xl"
              className="max-h-[75vh] w-auto"
              containerClassName="max-h-[75vh] w-auto"
            />
          </Flex>
        )}
      </Modal>
    </Page>
  )
}
