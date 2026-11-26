import { memo } from 'react'
import { useTranslation } from 'react-i18next'
import { User, Phone, Mail, MessageSquare } from 'lucide-react'
import { Button } from '@/components/ui/actions'
import { Avatar, Card } from '@/components/ui/data-display'
import { Skeleton } from '@/components/ui/feedback'
import { HStack, VStack } from '@/components/ui/layout'
import { Heading, Text } from '@/components/ui/typography'

export interface PtInfoCardProps {
  trainerName: string | null
  trainerPhone?: string | null
  trainerEmail?: string | null
  activePlanIncludesPt: boolean | null
  loading: boolean
  onChooseTrainer: () => void
  onRemoveTrainer: () => void
  onChat: () => void
}

export const PtInfoCard = memo(function PtInfoCard({
  trainerName,
  trainerPhone,
  trainerEmail,
  activePlanIncludesPt,
  loading,
  onChooseTrainer,
  onRemoveTrainer,
  onChat,
}: PtInfoCardProps) {
  const { t } = useTranslation('member')
  const { t: tChat } = useTranslation('chat')

  if (loading) return <Skeleton height={200} rounded="2xl" />

  if (activePlanIncludesPt === false) {
    return (
      <Card
        as="article"
        variant="compact"
        padding="sm"
        className="flex flex-col items-center gap-3 text-center"
      >
        <Avatar size="xl" fallback={<User size={24} />} tone="neutral" />
        <Text size="sm" weight="medium" className="text-fg-primary">
          {t('dashboard.pt.sectionTitle')}
        </Text>
        <Text size="xs" tone="muted">
          {t('dashboard.pt.noPackagePt')}
        </Text>
      </Card>
    )
  }

  if (!trainerName) {
    return (
      <Card
        as="article"
        variant="compact"
        padding="sm"
        className="flex flex-col items-center gap-3 text-center"
      >
        <Avatar size="xl" fallback={<User size={24} />} tone="neutral" />
        <VStack align="center" gap={1}>
          <Text size="sm" weight="medium" className="text-fg-primary">
            {t('dashboard.pt.sectionTitle')}
          </Text>
          <Text size="xs" tone="muted">
            {t('dashboard.pt.noTrainerAssigned')}
          </Text>
        </VStack>
        <Button variant="outline-white" className="w-full text-sm" onClick={onChooseTrainer}>
          {t('dashboard.pt.chooseTrainer')}
        </Button>
      </Card>
    )
  }

  return (
    <Card as="article" variant="compact" padding="sm" className="flex flex-col gap-4">
      <Text as="span" className="rogym-eyebrow">
        {t('dashboard.pt.sectionTitle')}
      </Text>

      {/* Avatar & Name */}
      <VStack align="center" gap={3} className="pt-1">
        <Avatar name={trainerName} size="xl" />
        <VStack align="center" gap={1} className="text-center">
          <Heading as="h3" size="md" className="text-fg-primary">
            {trainerName}
          </Heading>
          <Text size="xs" tone="muted">
            {t('dashboard.pt.trainerIncluded')}
          </Text>
        </VStack>
      </VStack>

      {/* Contact info */}
      {(trainerPhone || trainerEmail) && (
        <VStack gap={2} className="pt-1 border-t border-border-subtle/50">
          {trainerPhone && (
            <HStack align="center" gap={2} className="text-sm text-fg-secondary">
              <Phone size={14} className="shrink-0 text-action-accent" />
              <Text as="span" size="sm">
                {trainerPhone}
              </Text>
            </HStack>
          )}
          {trainerEmail && (
            <HStack align="center" gap={2} className="text-sm text-fg-secondary">
              <Mail size={14} className="shrink-0 text-action-accent" />
              <Text as="span" size="sm" truncate>
                {trainerEmail}
              </Text>
            </HStack>
          )}
        </VStack>
      )}

      {/* Actions */}
      <VStack gap={2} className="pt-1 border-t border-border-subtle/50">
        <Button
          variant="primary"
          className="w-full text-sm flex items-center justify-center gap-2"
          onClick={onChat}
        >
          <MessageSquare size={16} />
          <Text as="span">{tChat('title', 'Nhắn tin')}</Text>
        </Button>
        <Button variant="outline-white" className="w-full text-sm" onClick={onChooseTrainer}>
          {t('dashboard.pt.changeTrainer')}
        </Button>
        <Button variant="danger" className="w-full text-sm" onClick={onRemoveTrainer}>
          {t('dashboard.pt.cancelTrainer')}
        </Button>
      </VStack>
    </Card>
  )
})
