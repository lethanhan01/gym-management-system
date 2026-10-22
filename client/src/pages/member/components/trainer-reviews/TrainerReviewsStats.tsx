import { useTranslation } from 'react-i18next'
import { Star, Sparkles } from 'lucide-react'
import { Badge } from '@/components/ui/data-display'
import { ProgressBar } from '@/components/ui/feedback'
import { Box, Flex, Grid, HStack, VStack } from '@/components/ui/layout'
import { Heading, Text } from '@/components/ui/typography'
import { localizeTag } from '@/pages/member/feedback/feedback-i18n'
import type { TrainerReviewStats } from '@/services/member.service'
import { renderStars } from './trainer-review-stars'

export interface TrainerReviewsStatsProps {
  stats?: TrainerReviewStats | null
}

export function TrainerReviewsStats({ stats }: TrainerReviewsStatsProps) {
  const { t } = useTranslation('member')

  return (
    <VStack gap={4}>
      {/* Rating Overview & Star Breakdown */}
      <Box as="section" className="p-4 rounded-2xl bg-surface-card border border-line-subtle">
        <Grid cols={1} gap={4} className="sm:grid-cols-2">
          {/* Overall score */}
          <Flex direction="column" align="center" justify="center" className="p-4 text-center rounded-xl bg-surface-sunken">
            {stats?.ratingAverage ? (
              <>
                <HStack align="baseline" gap={1} className="text-4xl font-extrabold text-fg-primary">
                  <Text as="span">{stats.ratingAverage.toFixed(1)}</Text>
                  <Text as="span" size="sm" tone="muted" className="font-normal">/ 5.0</Text>
                </HStack>
                <Box className="mt-2">
                  {renderStars(Math.round(stats.ratingAverage), 20)}
                </Box>
                <Text size="xs" tone="muted" className="mt-2">
                  {t('chooseTrainer.reviewsCount', { count: stats.totalReviews })}
                </Text>
              </>
            ) : (
              <VStack align="center" gap={2} className="py-2 text-center">
                <Star size={36} className="text-fg-disabled mb-1" />
                <Badge tone="neutral">{t('chooseTrainer.noReviewsYet')}</Badge>
                <Text size="xs" tone="muted" className="mt-1">
                  {t('chooseTrainer.modal.emptyReviewsDesc')}
                </Text>
              </VStack>
            )}
          </Flex>

          {/* Breakdown bars */}
          <VStack justify="center" gap={2}>
            {[5, 4, 3, 2, 1].map((s) => {
              const count = stats?.ratingCounts?.[String(s)] ?? 0
              const total = stats?.totalReviews ?? 0
              const pct = total > 0 ? Math.round((count / total) * 100) : 0
              return (
                <HStack key={s} align="center" gap={2} className="text-xs">
                  <HStack align="center" gap={1} className="w-6 text-fg-secondary font-medium">
                    <Text as="span">{s}</Text>
                    <Star size={10} className="fill-status-warning-solid text-status-warning-fg" />
                  </HStack>
                  <Box className="flex-1">
                    <ProgressBar
                      value={pct}
                      max={100}
                      size="sm"
                      tone="warning"
                      className="bg-surface-sunken"
                    />
                  </Box>
                  <Text size="xs" tone="muted" className="w-8 text-right">{pct}%</Text>
                </HStack>
              )
            })}
          </VStack>
        </Grid>
      </Box>

      {/* Popular Tags */}
      {stats?.topTags && stats.topTags.length > 0 && (
        <VStack as="section" gap={2}>
          <Heading as="h4" size="xs" className="font-semibold uppercase tracking-wider text-fg-secondary flex items-center gap-1.5">
            <Sparkles size={13} className="text-action-accent" />
            <Text as="span">{t('chooseTrainer.modal.topTags')}</Text>
          </Heading>
          <HStack wrap="wrap" gap={2}>
            {stats.topTags.map((tag) => (
              <Badge key={tag} tone="accent" size="sm">
                #{localizeTag(tag)}
              </Badge>
            ))}
          </HStack>
        </VStack>
      )}
    </VStack>
  )
}
