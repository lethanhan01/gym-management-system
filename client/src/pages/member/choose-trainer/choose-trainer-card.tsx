import { useTranslation } from 'react-i18next'
import { Award, Clock, Eye, Star } from 'lucide-react'
import { Button } from '@/components/ui/actions'
import { Avatar, Badge, Card } from '@/components/ui/data-display'
import { HStack, VStack } from '@/components/ui/layout'
import { Heading, Text } from '@/components/ui/typography'
import { localizeSpecialty, localizeTag } from '@/pages/member/feedback/feedback-i18n'
import type { TrainerSummary } from '@/services/member.service'

export interface ChooseTrainerCardProps {
  trainer: TrainerSummary
  isSelected: boolean
  onSelect: (trainerId: string) => void
  onViewReviews: (trainer: TrainerSummary) => void
}

export function ChooseTrainerCard({
  trainer,
  isSelected,
  onSelect,
  onViewReviews,
}: ChooseTrainerCardProps) {
  const { t } = useTranslation('member')
  const hasRating = trainer.ratingAverage != null && trainer.ratingAverage > 0

  return (
    <Card
      as="article"
      onClick={() => onSelect(trainer.staffId)}
      variant="interactive"
      className={`p-5 flex flex-col justify-between gap-4 cursor-pointer transition-all duration-200 ${
        isSelected
          ? 'ring-2 ring-action-accent shadow-glow border-action-accent/50'
          : 'hover:bg-surface-elevated'
      }`}
    >
      <VStack align="center" gap={3} className="text-center">
        <Avatar
          name={trainer.fullName}
          size="lg"
          shape="circle"
          tone="accent"
        />

        <VStack gap={1} className="w-full">
          <HStack align="center" justify="center" wrap="wrap" gap={1}>
            <Heading as="h3" size="sm" className="font-bold text-fg-primary tracking-wide">
              {trainer.fullName}
            </Heading>
            {isSelected && (
              <Badge tone="success" size="xs">
                {t('chooseTrainer.selectedBadge')}
              </Badge>
            )}
          </HStack>

          <HStack align="center" justify="center" wrap="wrap" gap={1}>
            <Badge tone="neutral" size="xs">
              {t(
                'chooseTrainer.positionLabel.' + trainer.position,
                trainer.position
              )}
            </Badge>
            {trainer.experienceYears && trainer.experienceYears > 0 ? (
              <Text as="span" size="xs" tone="muted" className="text-[11px] flex items-center gap-0.5">
                <Clock size={11} />
                {t('chooseTrainer.experienceYears', {
                  count: trainer.experienceYears,
                })}
              </Text>
            ) : null}
          </HStack>

          {trainer.specialty && (
            <Text size="xs" tone="accent" className="font-medium flex items-center justify-center gap-1 pt-0.5">
              <Award size={12} />
              <Text as="span">{localizeSpecialty(trainer.specialty)}</Text>
            </Text>
          )}
        </VStack>

        {/* Ratings summary block */}
        <VStack align="center" gap={1} className="w-full pt-1">
          {hasRating ? (
            <HStack align="center" gap={1} className="px-3 py-1 rounded-full bg-status-warning-subtle border border-status-warning-subtle text-status-warning-fg text-xs font-semibold">
              <Star size={13} className="fill-status-warning-solid text-status-warning-fg" />
              <Text as="span">{trainer.ratingAverage!.toFixed(1)}</Text>
              <Text as="span" tone="muted" size="xs" className="text-[11px] font-normal">
                (
                {t('chooseTrainer.reviewsCount', {
                  count: trainer.totalReviews ?? 0,
                })}
                )
              </Text>
            </HStack>
          ) : (
            <Badge tone="neutral" size="xs">
              {t('chooseTrainer.badgeNew')}
            </Badge>
          )}

          {/* Top tags */}
          {trainer.topTags && trainer.topTags.length > 0 && (
            <HStack wrap="wrap" justify="center" gap={1} className="mt-1">
              {trainer.topTags.slice(0, 2).map((tg) => (
                <Text
                  as="span"
                  key={tg}
                  size="xs"
                  tone="muted"
                  className="text-[10px] px-1.5 py-0.5 rounded-sm bg-surface-elevated border border-border-default"
                >
                  #{localizeTag(tg)}
                </Text>
              ))}
            </HStack>
          )}
        </VStack>
      </VStack>

      {/* Card Actions */}
      <HStack align="center" justify="between" gap={2} className="pt-2 border-t border-border-default">
        <Button
          variant="outline-white"
          size="xs"
          leftIcon={<Eye size={12} />}
          onClick={(e) => {
            e.stopPropagation()
            onViewReviews(trainer)
          }}
        >
          {t('chooseTrainer.buttonViewReviews')}
        </Button>

        <Text size="xs" tone="muted" className="text-[11px] font-medium">
          {isSelected
            ? t('chooseTrainer.selectedBadge')
            : t('chooseTrainer.cardSelectHint')}
        </Text>
      </HStack>
    </Card>
  )
}
