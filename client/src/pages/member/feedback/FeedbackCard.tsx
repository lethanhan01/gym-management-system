import { useTranslation } from 'react-i18next'
import {
  Trash2,
  Star,
  EyeOff,
  MessageSquareText,
  Clock,
} from 'lucide-react'
import { Button } from '@/components/ui/actions'
import { Badge, type BadgeTone, Card, Image } from '@/components/ui/data-display'
import { Box, Flex, HStack, VStack } from '@/components/ui/layout'
import { Heading, Text } from '@/components/ui/typography'
import { formatDateTime } from '@/utils/date'
import type { Feedback } from '@/services/feedback.service'
import { localizeTag } from './feedback-i18n'

export interface FeedbackCardProps {
  fb: Feedback
  status: { label: string; tone: BadgeTone }
  typeLabel: string
  subject: { icon: React.ReactNode; title: string; subtitle?: React.ReactNode }
  onDelete: (id: string) => void
  onPreviewImage: (img: string) => void
}

export function FeedbackCard({
  fb,
  status,
  typeLabel,
  subject,
  onDelete,
  onPreviewImage,
}: Readonly<FeedbackCardProps>) {
  const { t } = useTranslation('member')
  const score = fb.rating ?? 5

  return (
    <Card
      as="article"
      variant="compact"
      className="relative overflow-hidden p-4 sm:p-5 space-y-3.5 transition-all duration-200 hover:border-border-hover"
    >
      {/* Layer 1: Header (Subject, Type, Rating Star & Top-Right Fixed Status/Actions) */}
      <Flex as="header" align="start" justify="between" gap={3}>
        <HStack align="start" gap={3} className="min-w-0 flex-1">
          <Box className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl bg-surface-elevated border border-border-default shrink-0 mt-0.5">
            {subject.icon}
          </Box>
          <VStack gap={1} align="stretch" className="min-w-0 flex-1">
            <Heading as="h2" size="sm" className="truncate leading-snug">
              {subject.title}
            </Heading>

            {subject.subtitle && (
              <Box className="pt-0.5">
                {subject.subtitle}
              </Box>
            )}

            <HStack wrap="wrap" align="center" gap={2} className="pt-0.5">
              <Badge tone="neutral">{typeLabel}</Badge>
              <HStack
                align="center"
                gap={1}
                className="px-2.5 py-0.5 rounded-full bg-status-warning-subtle border border-status-warning-subtle text-xs font-bold text-status-warning-fg"
              >
                <Star size={12} className="fill-status-warning-solid text-status-warning-fg shrink-0" />
                <Text as="span" size="xs" weight="bold" className="text-inherit">{score}/5</Text>
              </HStack>
            </HStack>
          </VStack>
        </HStack>

        {/* Top-Right: Anchored Status Badge & Delete Button */}
        <HStack align="center" gap={2} className="shrink-0 pt-0.5">
          <Badge tone={status.tone}>{status.label}</Badge>
          <Button
            variant="icon"
            size="sm"
            onClick={() => onDelete(fb.feedbackId)}
            title={t('feedback.list.buttonDelete')}
            aria-label={t('feedback.list.buttonDelete')}
            className="h-8 w-8 text-fg-muted hover:text-status-danger-fg hover:bg-status-danger-subtle rounded-lg transition-colors flex items-center justify-center"
          >
            <Trash2 size={14} />
          </Button>
        </HStack>
      </Flex>

      {/* Layer 2: Feedback Content Bubble Box with Tags */}
      <Box className="rounded-xl border border-border-default bg-surface-card p-3.5 sm:p-4 space-y-2.5">
        <Text size="sm" className="leading-relaxed break-words whitespace-pre-wrap">
          {fb.content}
        </Text>

        {/* Quick tags */}
        {fb.tags && fb.tags.length > 0 && (
          <HStack wrap="wrap" gap={2} className="pt-1.5 border-t border-border-default">
            {fb.tags.map((tag) => (
              <Badge key={tag} tone="neutral" size="sm" variant="rounded">
                {localizeTag(tag)}
              </Badge>
            ))}
          </HStack>
        )}
      </Box>

      {/* Layer 3: Image attachments */}
      {fb.imageUrls && fb.imageUrls.length > 0 && (
        <HStack wrap="wrap" gap={2} className="pt-0.5">
          {fb.imageUrls.map((img) => (
            <Button
              variant="plain"
              size="compact"
              key={img}
              type="button"
              aria-label={t('feedback.list.viewAttachment', 'Xem ảnh đính kèm')}
              onClick={() => onPreviewImage(img)}
              className="relative h-16 w-24 rounded-xl overflow-hidden border border-border-default hover:border-action-accent transition-all group shadow-xs p-0"
            >
              <Image src={img} alt="attachment" fit="cover" containerClassName="w-full h-full" />
              <Box className="absolute inset-0 bg-overlay-subtle group-hover:bg-transparent transition-colors pointer-events-none" />
            </Button>
          ))}
        </HStack>
      )}

      {/* Layer 4: Gym/Admin Response Callout (if available) */}
      {fb.response && (
        <Box className="rounded-xl border border-status-success-subtle bg-status-success-subtle p-3.5 space-y-1">
          <HStack align="center" gap={2} className="text-xs font-semibold text-status-success-fg">
            <MessageSquareText size={14} className="shrink-0" />
            <Text as="span" size="xs" weight="semibold" className="text-inherit">
              {t('feedback.list.responseHeading', 'Phản hồi từ ban quản lý:')}
            </Text>
          </HStack>
          <Text size="xs" className="text-status-success-fg/90 leading-relaxed break-words pl-5">
            {fb.response}
          </Text>
        </Box>
      )}

      {/* Layer 5: Footer with Date & Anonymous indicator */}
      <Flex as="footer" align="center" justify="between" className="pt-2 border-t border-border-default text-xs text-fg-muted">
        <HStack align="center" gap={1}>
          <Clock size={12} className="shrink-0 text-fg-muted" />
          <Text as="span" size="xs" tone="muted">
            {t('feedback.list.sentAt', { date: formatDateTime(fb.createdAt) })}
          </Text>
        </HStack>

        {fb.isAnonymous && (
          <HStack
            align="center"
            gap={1}
            className="text-[11px] font-medium text-fg-muted px-2 py-0.5 rounded-md bg-surface-card border border-border-default"
          >
            <EyeOff size={11} className="shrink-0" />
            <Text as="span" size="xs" tone="muted" className="text-[11px]">
              {t('feedback.list.anonymousBadge')}
            </Text>
          </HStack>
        )}
      </Flex>
    </Card>
  )
}
