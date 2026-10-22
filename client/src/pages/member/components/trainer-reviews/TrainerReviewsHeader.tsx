import { useTranslation } from 'react-i18next'
import { Award, Clock } from 'lucide-react'
import { Avatar, Badge } from '@/components/ui/data-display'
import { Box, HStack, VStack } from '@/components/ui/layout'
import { Heading, Text } from '@/components/ui/typography'
import { localizeSpecialty } from '@/pages/member/feedback/feedback-i18n'
import type { TrainerModalTarget } from '../TrainerReviewsModal'
import type { TrainerSummary } from '@/services/member.service'

export interface TrainerReviewsHeaderProps {
  activeTrainer: (TrainerModalTarget | TrainerSummary) & {
    avatarUrl?: string | null
    avatarFileId?: string | null
    bio?: string | null
  }
  trainerAvatarSrc: string | null
}

export function TrainerReviewsHeader({
  activeTrainer,
  trainerAvatarSrc,
}: TrainerReviewsHeaderProps) {
  const { t } = useTranslation('member')

  return (
    <Box as="section" className="flex flex-col sm:flex-row items-center sm:items-start gap-4 p-4 rounded-2xl bg-surface-card border border-line-subtle">
      <Avatar
        src={trainerAvatarSrc}
        name={activeTrainer.fullName}
        size="xl"
        shape="circle"
        tone="accent"
        className="ring-2 ring-action-accent/40"
      />
      <VStack gap={1} className="flex-1 text-center sm:text-left">
        <HStack wrap="wrap" align="center" justify="center" gap={2} className="sm:justify-start">
          <Heading as="h3" size="md" className="font-bold text-fg-primary tracking-wide">
            {activeTrainer.fullName}
          </Heading>
          {activeTrainer.staffCode && (
            <Badge tone="neutral" size="sm">
              {activeTrainer.staffCode}
            </Badge>
          )}
          {activeTrainer.position && (
            <Badge tone="accent" size="sm">
              {t('chooseTrainer.positionLabel.' + activeTrainer.position, activeTrainer.position)}
            </Badge>
          )}
          {activeTrainer.experienceYears && activeTrainer.experienceYears > 0 ? (
            <Badge tone="neutral" size="sm">
              <Clock size={12} className="mr-1 inline" />
              {t('chooseTrainer.experienceYears', { count: activeTrainer.experienceYears })}
            </Badge>
          ) : null}
        </HStack>

        {activeTrainer.specialty && (
          <Text size="xs" tone="accent" className="font-medium flex items-center justify-center sm:justify-start gap-1">
            <Award size={13} />
            <Text as="span">
              {t('chooseTrainer.specialtyLabel')}: {localizeSpecialty(activeTrainer.specialty)}
            </Text>
          </Text>
        )}

        {activeTrainer.bio?.trim() ? (
          <Text size="xs" tone="muted" className="pt-1 leading-relaxed">
            {activeTrainer.bio}
          </Text>
        ) : null}
      </VStack>
    </Box>
  )
}
