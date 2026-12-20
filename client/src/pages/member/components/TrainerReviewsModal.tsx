import { useEffect, useState, useCallback, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { memberService } from '@/services/member.service'
import type { TrainerSummary, TrainerReviewDetail } from '@/types/member'
import { fileService } from '@/services/file.service'
import { Button } from '@/components/ui/actions'
import { VStack } from '@/components/ui/layout'
import { Modal } from '@/components/ui/overlay'
import { TrainerReviewsHeader } from './trainer-reviews/TrainerReviewsHeader'
import { TrainerReviewsStats } from './trainer-reviews/TrainerReviewsStats'
import { TrainerReviewsList } from './trainer-reviews/TrainerReviewsList'

export interface TrainerModalTarget {
  staffId: string
  fullName?: string
  avatarUrl?: string | null
  avatarFileId?: string | null
  position?: string
  specialty?: string | null
  experienceYears?: number | null
  bio?: string | null
  staffCode?: string
}

export interface TrainerReviewsModalProps {
  open: boolean
  onClose: () => void
  trainer: TrainerModalTarget | TrainerSummary | null
  onChooseTrainer?: (trainerId: string) => Promise<void>
  isChoosing?: boolean
  readOnly?: boolean
}

export default function TrainerReviewsModal({
  open,
  onClose,
  trainer,
  onChooseTrainer,
  isChoosing = false,
  readOnly = false,
}: Readonly<TrainerReviewsModalProps>) {
  const { t } = useTranslation('member')
  const [detail, setDetail] = useState<TrainerReviewDetail | null>(null)
  const [loading, setLoading] = useState(false)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [selectedRating, setSelectedRating] = useState<number | null>(null)
  const [sort, setSort] = useState<'newest' | 'highest' | 'lowest'>('newest')

  const activeTrainer = useMemo(() => {
    if (!trainer) return null
    if (!detail?.trainer) return trainer
    return {
      ...trainer,
      ...detail.trainer,
      avatarUrl:
        trainer.avatarUrl ?? fileService.getFileUrl(detail.trainer.avatarFileId),
    }
  }, [detail?.trainer, trainer])

  const trainerAvatarSrc = fileService.getFileUrl(activeTrainer?.avatarFileId) ?? (activeTrainer?.avatarUrl ?? null)

  const fetchReviews = useCallback(
    async (staffId: string, page = 1, append = false) => {
      if (page === 1) setLoading(true)
      else setLoadingMore(true)
      setError(null)

      try {
        const res = await memberService.getTrainerReviews({
          staffId,
          page,
          pageSize: 5,
          rating: selectedRating ?? undefined,
          sort,
        })
        setDetail((prev) => {
          if (!prev || !append || page === 1) return res
          return {
            ...res,
            reviews: [...prev.reviews, ...res.reviews],
          }
        })
      } catch {
        setError(t('chooseTrainer.modal.loadError'))
      } finally {
        setLoading(false)
        setLoadingMore(false)
      }
    },
    [selectedRating, sort, t]
  )

  useEffect(() => {
    if (!open || !trainer) {
      setDetail(null)
      setSelectedRating(null)
      setSort('newest')
      return
    }
    fetchReviews(trainer.staffId, 1, false)
  }, [open, trainer, fetchReviews])

  const handleLoadMore = () => {
    if (!trainer || !detail?.pagination.hasMore || loadingMore) return
    fetchReviews(trainer.staffId, detail.pagination.page + 1, true)
  }

  if (!trainer || !activeTrainer) return null

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="2xl"
      title={t('chooseTrainer.modal.title')}
      contentClassName="flex flex-col max-h-[90vh] overflow-hidden"
      bodyClassName="overflow-y-auto p-4 sm:p-6 flex-1 min-h-0"
      footer={
        !readOnly && onChooseTrainer && activeTrainer ? (
          <Button
            variant="primary"
            loading={isChoosing}
            onClick={() => onChooseTrainer(activeTrainer.staffId)}
          >
            {t('chooseTrainer.modal.buttonChooseTrainer')}
          </Button>
        ) : undefined
      }
    >
      <VStack gap={6}>
        <TrainerReviewsHeader
          activeTrainer={activeTrainer}
          trainerAvatarSrc={trainerAvatarSrc}
        />

        <TrainerReviewsStats stats={detail?.stats} />

        <TrainerReviewsList
          detail={detail}
          loading={loading}
          loadingMore={loadingMore}
          error={error}
          selectedRating={selectedRating}
          sort={sort}
          onSelectRating={setSelectedRating}
          onSortChange={setSort}
          onLoadMore={handleLoadMore}
        />
      </VStack>
    </Modal>
  )
}
