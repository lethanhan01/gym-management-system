import { useTranslation } from 'react-i18next'
import { MessageSquare } from 'lucide-react'
import { Button } from '@/components/ui/actions'
import { Avatar, Chip } from '@/components/ui/data-display'
import { Alert, EmptyState, Skeleton } from '@/components/ui/feedback'
import { Select } from '@/components/ui/forms'
import { Box, HStack, VStack } from '@/components/ui/layout'
import { Heading, Text } from '@/components/ui/typography'
import { fileService } from '@/services/file.service'
import { localizeTag } from '@/pages/member/feedback/feedback-i18n'
import type { TrainerReviewItem, TrainerReviewDetail } from '@/services/member.service'
import { renderStars, formatReviewDate } from './trainer-review-stars'

export interface TrainerReviewsListProps {
  detail: TrainerReviewDetail | null
  loading: boolean
  loadingMore: boolean
  error: string | null
  selectedRating: number | null
  sort: 'newest' | 'highest' | 'lowest'
  onSelectRating: (val: number | null) => void
  onSortChange: (val: 'newest' | 'highest' | 'lowest') => void
  onLoadMore: () => void
}

export function TrainerReviewsList({
  detail,
  loading,
  loadingMore,
  error,
  selectedRating,
  sort,
  onSelectRating,
  onSortChange,
  onLoadMore,
}: TrainerReviewsListProps) {
  const { t, i18n } = useTranslation('member')
  const reviews: TrainerReviewItem[] = detail?.reviews ?? []

  return (
    <VStack gap={4}>
      {/* Filter and Sort Toolbar */}
      <Box as="section" className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-2 border-t border-line-subtle">
        <HStack wrap="wrap" align="center" gap={1}>
          <Chip
            size="sm"
            label={t('chooseTrainer.modal.filterAll')}
            selected={selectedRating === null}
            tone={selectedRating === null ? 'accent' : 'neutral'}
            onClick={() => onSelectRating(null)}
          />
          {[5, 4, 3, 2, 1].map((starVal) => (
            <Chip
              key={starVal}
              size="sm"
              label={t('chooseTrainer.modal.filterStar', { count: starVal })}
              selected={selectedRating === starVal}
              tone={selectedRating === starVal ? 'warning' : 'neutral'}
              onClick={() => onSelectRating(selectedRating === starVal ? null : starVal)}
            />
          ))}
        </HStack>

        <Box className="w-44">
          <Select
            id="trainer-reviews-sort-select"
            value={sort}
            onValueChange={(val) => onSortChange(val as 'newest' | 'highest' | 'lowest')}
            ariaLabel={t('chooseTrainer.sortLabel')}
            options={[
              { value: 'newest', label: t('chooseTrainer.modal.sortNewest') },
              { value: 'highest', label: t('chooseTrainer.modal.sortHighest') },
              { value: 'lowest', label: t('chooseTrainer.modal.sortLowest') },
            ]}
          />
        </Box>
      </Box>

      {/* Reviews List */}
      <VStack as="section" gap={3}>
        <Heading as="h4" size="xs" className="font-semibold uppercase tracking-wider text-fg-secondary flex items-center gap-1.5">
          <MessageSquare size={13} />
          <Text as="span">{t('chooseTrainer.modal.reviewsList')}</Text>
        </Heading>

        {loading ? (
          <VStack gap={3}>
            {[1, 2, 3].map((n) => (
              <VStack
                key={n}
                gap={2}
                className="p-4 rounded-xl bg-surface-sunken border border-line-subtle/50"
              >
                <HStack align="center" gap={3}>
                  <Skeleton className="w-8 h-8 rounded-full" />
                  <Skeleton className="h-4 w-32" />
                </HStack>
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
              </VStack>
            ))}
          </VStack>
        ) : error ? (
          <Alert tone="danger" description={error} />
        ) : reviews.length === 0 ? (
          <EmptyState
            size="sm"
            icon={<MessageSquare size={24} />}
            title={t('chooseTrainer.modal.emptyReviews')}
            description={
              selectedRating !== null
                ? t('chooseTrainer.modal.emptyFilterReviews', { star: selectedRating })
                : t('chooseTrainer.modal.emptyReviewsDesc')
            }
          />
        ) : (
          <VStack gap={3}>
            {reviews.map((r) => (
              <Box
                as="article"
                key={r.feedbackId}
                className="p-4 rounded-xl bg-surface-card hover:bg-surface-card-hover border border-line-subtle transition-colors flex flex-col gap-2.5"
              >
                <HStack align="start" justify="between" gap={2}>
                  <HStack align="center" gap={2}>
                    <Avatar
                      src={
                        !r.isAnonymous
                          ? (r.reviewerAvatarUrl ?? fileService.getFileUrl(r.reviewerAvatarFileId))
                          : null
                      }
                      name={r.reviewerName || t('chooseTrainer.modal.anonymousUser')}
                      size="sm"
                      shape="circle"
                      tone={r.isAnonymous ? 'neutral' : 'accent'}
                    />
                    <VStack gap={0}>
                      <Text size="xs" weight="semibold" className="text-fg-primary">
                        {r.reviewerName || t('chooseTrainer.modal.anonymousUser')}
                      </Text>
                      <Text size="xs" tone="muted" className="text-[10px]">
                        {formatReviewDate(r.createdAt, i18n.language)}
                      </Text>
                    </VStack>
                  </HStack>
                  {renderStars(r.rating, 13)}
                </HStack>

                <Text size="xs" className="text-fg-primary leading-relaxed">
                  {r.content}
                </Text>

                {r.tags && r.tags.length > 0 && (
                  <HStack wrap="wrap" gap={1} className="pt-1">
                    {r.tags.map((tag) => (
                      <Text
                        as="span"
                        key={tag}
                        size="xs"
                        tone="muted"
                        className="text-[10px] px-2 py-0.5 rounded-md bg-surface-sunken border border-line-subtle"
                      >
                        #{localizeTag(tag)}
                      </Text>
                    ))}
                  </HStack>
                )}
              </Box>
            ))}

            {detail?.pagination.hasMore && (
              <Box className="text-center pt-2">
                <Button
                  variant="outline-white"
                  size="sm"
                  loading={loadingMore}
                  onClick={onLoadMore}
                >
                  {t('chooseTrainer.modal.buttonLoadMore')}
                </Button>
              </Box>
            )}
          </VStack>
        )}
      </VStack>
    </VStack>
  )
}
