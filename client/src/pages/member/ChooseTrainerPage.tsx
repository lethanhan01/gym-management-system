import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { memberService } from '@/services/member.service'
import type { TrainerSummary } from '@/types/member'
import { useQueryClient } from '@tanstack/react-query'
import { queryKeys } from '@/lib/query-keys'
import { useAvailableTrainersQuery } from '@/hooks/queries/useAvailableTrainersQuery'
import { Button } from '@/components/ui/actions'
import { Alert, EmptyState } from '@/components/ui/feedback'
import { Box, Grid, Page, PageEmptyState, PageErrorState, PageHeader, PageSkeleton, VStack } from '@/components/ui/layout'
import TrainerReviewsModal from './components/TrainerReviewsModal'
import { ChooseTrainerCard } from './choose-trainer/choose-trainer-card'
import { ChooseTrainerToolbar, type SortOption } from './choose-trainer/choose-trainer-toolbar'

export default function ChooseTrainerPage() {
  const { t, i18n } = useTranslation('member')
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { data: trainers = [], isLoading, isError, refetch } = useAvailableTrainersQuery()
  const [selected, setSelected] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')

  // Search & Sort states
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState<SortOption>('ratingDesc')

  // Review Modal state
  const [reviewTrainer, setReviewTrainer] = useState<TrainerSummary | null>(null)

  async function handleConfirm(trainerIdToAssign?: string) {
    const targetId = trainerIdToAssign ?? selected
    if (!targetId) return

    setSubmitError('')
    setSubmitting(true)
    try {
      await memberService.selfAssignTrainer(Number(targetId))
      await queryClient.invalidateQueries({ queryKey: queryKeys.trainers.all })
      navigate('/member', { replace: true })
    } catch {
      setSubmitError(t('chooseTrainer.submitError'))
      setSubmitting(false)
    }
  }

  // Filter & Sort trainers
  const filteredTrainers = useMemo(() => {
    let list = [...trainers]

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim()
      list = list.filter(
        (tr) =>
          tr.fullName.toLowerCase().includes(q) ||
          tr.specialty?.toLowerCase().includes(q)
      )
    }

    list.sort((a, b) => {
      if (sortBy === 'ratingDesc') {
        const rateA = a.ratingAverage ?? 0
        const rateB = b.ratingAverage ?? 0
        if (rateB !== rateA) return rateB - rateA
        return (b.totalReviews ?? 0) - (a.totalReviews ?? 0)
      }
      if (sortBy === 'reviewsDesc') {
        return (b.totalReviews ?? 0) - (a.totalReviews ?? 0)
      }
      if (sortBy === 'nameAsc') {
        return a.fullName.localeCompare(b.fullName, i18n.language)
      }
      return 0
    })

    return list
  }, [trainers, searchQuery, sortBy, i18n.language])

  function renderContent() {
    if (isLoading) {
      return <PageSkeleton rows={4} />
    }
    if (isError) {
      return (
        <PageErrorState
          message={t('chooseTrainer.errorDescription')}
          onRetry={() => refetch()}
        />
      )
    }
    if (trainers.length === 0) {
      return (
        <PageEmptyState
          title={t('chooseTrainer.emptyTitle')}
          description={t('chooseTrainer.emptyDescription')}
        />
      )
    }
    return (
      <VStack as="section" gap={5}>
        <ChooseTrainerToolbar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          sortBy={sortBy}
          onSortChange={setSortBy}
        />

        {filteredTrainers.length === 0 ? (
          <Box className="py-12">
            <EmptyState
              title={t('chooseTrainer.noSearchResults')}
              description={t('chooseTrainer.noSearchResultsDesc')}
            />
          </Box>
        ) : (
          <Grid cols={1} gap={4} className="sm:grid-cols-2 lg:grid-cols-3">
            {filteredTrainers.map((trainer) => (
              <ChooseTrainerCard
                key={trainer.staffId}
                trainer={trainer}
                isSelected={selected === trainer.staffId}
                onSelect={setSelected}
                onViewReviews={setReviewTrainer}
              />
            ))}
          </Grid>
        )}

        {submitError && (
          <Alert
            tone="danger"
            description={submitError}
            className="justify-center text-center"
          />
        )}

        <Box className="flex justify-end pt-2">
          <Button
            variant="primary"
            className="px-8"
            disabled={!selected || submitting}
            loading={submitting}
            onClick={() => handleConfirm()}
          >
            {t('chooseTrainer.buttonChoose')}
          </Button>
        </Box>
      </VStack>
    )
  }

  return (
    <Page>
      <PageHeader
        eyebrow={t('chooseTrainer.eyebrow')}
        title={t('chooseTrainer.title')}
        description={t('chooseTrainer.description')}
        actions={
          <Button
            variant="outline-white"
            size="sm"
            leftIcon={<ArrowLeft size={14} />}
            onClick={() => navigate('/member')}
          >
            {t('chooseTrainer.buttonBack')}
          </Button>
        }
      />

      {renderContent()}

      {/* Review Details Modal */}
      <TrainerReviewsModal
        open={Boolean(reviewTrainer)}
        onClose={() => setReviewTrainer(null)}
        trainer={reviewTrainer}
        onChooseTrainer={async (trainerId) => {
          setSelected(trainerId)
          await handleConfirm(trainerId)
          setReviewTrainer(null)
        }}
        isChoosing={submitting}
      />
    </Page>
  )
}
