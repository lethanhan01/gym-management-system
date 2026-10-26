import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button, ButtonLink } from '@/components/ui/actions'
import { Badge, type BadgeTone, Image } from '@/components/ui/data-display'
import { Box, Flex, Page, PageEmptyState, PageErrorState, PageHeader, PageSkeleton, VStack } from '@/components/ui/layout'
import { Pagination } from '@/components/ui/navigation'
import { ConfirmDialog, Modal } from '@/components/ui/overlay'
import { feedbackService } from '@/services/feedback.service'
import type { Feedback } from '@/types/feedback'
import { useAuthStore } from '@/stores/authStore'
import { FeedbackCard } from './FeedbackCard'
import { getSubjectInfo } from './feedback-subject'

const PAGE_SIZE = 8

export default function MyFeedbackPage() {
  const { t } = useTranslation('member')
  const user = useAuthStore((state) => state.user)

  const STATUS_MAP: Record<string, { label: string; tone: BadgeTone }> = {
    open: { label: t('feedback.list.statusLabel.open'), tone: 'warning' },
    in_progress: { label: t('feedback.list.statusLabel.in_progress'), tone: 'info' },
    resolved: { label: t('feedback.list.statusLabel.resolved'), tone: 'success' },
    rejected: { label: t('feedback.list.statusLabel.rejected'), tone: 'neutral' },
  }

  const TYPE_MAP: Record<string, string> = {
    staff: t('feedback.list.typeLabel.staff'),
    facility: t('feedback.list.typeLabel.facility'),
    equipment: t('feedback.list.typeLabel.equipment'),
    service: t('feedback.list.typeLabel.service'),
  }

  const FILTER_TABS = [
    { label: t('feedback.list.filterAll'), value: '' },
    { label: t('feedback.list.filterOpen'), value: 'open' },
    { label: t('feedback.list.filterInProgress'), value: 'in_progress' },
    { label: t('feedback.list.filterResolved'), value: 'resolved' },
    { label: t('feedback.list.filterRejected'), value: 'rejected' },
  ]

  const [feedbacks, setFeedbacks] = useState<Feedback[]>([])
  const [loading, setLoading] = useState(true)
  const [fetchError, setFetchError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState('')
  const [page, setPage] = useState(1)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [deletingSet, setDeletingSet] = useState<Set<string>>(new Set())
  const [previewImage, setPreviewImage] = useState<string | null>(null)

  const load = useCallback(() => {
    setFetchError(null)
    setLoading(true)
    feedbackService
      .list({ sort: 'created_at:desc', pageSize: 50 })
      .then(({ data }) => setFeedbacks(data))
      .catch((err: { response?: { status?: number; data?: { message?: string } } }) => {
        if (err?.response?.status !== 403) {
          setFetchError(err?.response?.data?.message || t('feedback.list.errorLoad'))
        }
      })
      .finally(() => setLoading(false))
  }, [t])

  useEffect(() => {
    if (!user?.memberId) return
    load()
  }, [load, user?.memberId])

  async function handleDelete(feedbackId: string) {
    setDeletingSet((prev) => new Set(prev).add(feedbackId))
    try {
      await feedbackService.delete(feedbackId)
      setFeedbacks((prev) => prev.filter((f) => f.feedbackId !== feedbackId))
      setDeletingId(null)
    } catch {
      // silently reset on error
    } finally {
      setDeletingSet((prev) => {
        const s = new Set(prev)
        s.delete(feedbackId)
        return s
      })
    }
  }

  const countByStatus = feedbacks.reduce<Record<string, number>>((acc, f) => {
    acc[f.status] = (acc[f.status] ?? 0) + 1
    return acc
  }, {})

  const filtered = activeTab ? feedbacks.filter((f) => f.status === activeTab) : feedbacks
  const totalPages = Math.ceil(filtered.length / PAGE_SIZE)
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  function switchTab(val: string) {
    setActiveTab(val)
    setPage(1)
    setDeletingId(null)
  }

  function renderMainContent() {
    if (loading) {
      return <PageSkeleton rows={4} />
    }
    if (fetchError) {
      return <PageErrorState message={fetchError} onRetry={load} />
    }
    if (filtered.length === 0) {
      return (
        <PageEmptyState
          title={t('feedback.list.emptyAll')}
          description={activeTab ? t('feedback.list.emptyFiltered') : t('feedback.list.emptyNone')}
          action={
            !activeTab ? (
              <ButtonLink to="/member/feedback/send" variant="primary" size="sm">
                {t('feedback.list.buttonSendFirst')}
              </ButtonLink>
            ) : undefined
          }
        />
      )
    }
    return (
      <Box as="section" aria-label={t('feedback.list.title')} className="space-y-6">
        <VStack gap={4}>
          {paged.map((fb) => (
            <FeedbackCard
              key={fb.feedbackId}
              fb={fb}
              status={STATUS_MAP[fb.status] ?? { label: fb.status, tone: 'neutral' as BadgeTone }}
              typeLabel={TYPE_MAP[fb.feedbackType] ?? fb.feedbackType}
              subject={getSubjectInfo(fb, (k, d) => t(k, d ?? ''))}
              onDelete={setDeletingId}
              onPreviewImage={setPreviewImage}
            />
          ))}
        </VStack>

        <Pagination
          page={page}
          totalPages={totalPages}
          onPageChange={(p) => {
            setPage(p)
            window.scrollTo({ top: 0, behavior: 'smooth' })
          }}
        />

        <ConfirmDialog
          open={deletingId !== null}
          title={t('feedback.list.buttonDelete')}
          description={t('feedback.list.deleteConfirm')}
          confirmLabel={t('feedback.list.buttonDelete')}
          cancelLabel={t('feedback.list.buttonCancelDelete')}
          variant="danger"
          loading={deletingId ? deletingSet.has(deletingId) : false}
          onConfirm={() => {
            if (deletingId) return handleDelete(deletingId)
          }}
          onClose={() => setDeletingId(null)}
        />
      </Box>
    )
  }

  return (
    <Page>
      <PageHeader
        eyebrow={t('feedback.list.eyebrow')}
        title={t('feedback.list.title')}
        description={t('feedback.list.description')}
        actions={
          <ButtonLink to="/member/feedback/send" variant="primary" size="sm">
            {t('feedback.list.buttonSendNew')}
          </ButtonLink>
        }
      />

      <Box as="main" className="space-y-6">
        {/* Filter tabs */}
        <Flex as="nav" wrap="wrap" gap={2} aria-label="Feedback filters">
          {FILTER_TABS.map((tab) => {
            const count = tab.value ? countByStatus[tab.value] ?? 0 : feedbacks.length
            return (
              <Button
                variant="plain"
                size="compact"
                key={tab.value}
                type="button"
                onClick={() => switchTab(tab.value)}
                className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
                  activeTab === tab.value
                    ? 'border-action-primary bg-action-primary/10 text-action-primary'
                    : 'border-border-default bg-transparent text-fg-secondary hover:text-fg-primary hover:border-border-hover'
                }`}
              >
                {tab.label}
                {!loading && count > 0 ? (
                  <Badge
                    tone="neutral"
                    size="sm"
                    variant="pill"
                    className="ml-1.5 inline-flex items-center justify-center px-1.5 py-0.5 text-xs font-bold"
                  >
                    {count}
                  </Badge>
                ) : null}
              </Button>
            )
          })}
        </Flex>

        {renderMainContent()}
      </Box>

      <Modal
        open={Boolean(previewImage)}
        onClose={() => setPreviewImage(null)}
        title={t('feedback.list.imageAltPreview', 'attachment preview')}
        size="2xl"
      >
        {previewImage ? (
          <Box className="flex justify-center">
            <Image
              src={previewImage}
              alt={t('feedback.list.imageAltPreview', 'attachment preview')}
              radius="xl"
              fit="contain"
              className="max-h-[75vh] w-auto mx-auto object-contain"
            />
          </Box>
        ) : null}
      </Modal>
    </Page>
  )
}
