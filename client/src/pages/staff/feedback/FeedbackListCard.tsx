import { Building2, EyeOff, MessageSquare, Star, User } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { formatDate } from '@/utils/date'
import type { Feedback } from '@/types/feedback'
import { Badge, Card, StatusBadge } from '@/components/ui/data-display'
import { Box, Flex } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'
import { feedbackTypeLabel, severityLabel, severityTone } from './feedback.helpers'

interface FeedbackListCardProps {
  feedback: Feedback
  onSelect: (fb: Feedback) => void
}

export function FeedbackListCard({ feedback: fb, onSelect }: Readonly<FeedbackListCardProps>) {
  const { t } = useTranslation('staff')
  const score = fb.rating ?? 5

  return (
    <Card
      variant="interactive"
      className="w-full p-5 text-left transition-all"
      onClick={() => onSelect(fb)}
    >
      <Flex align="start" justify="between" gap={4}>
        <Flex gap={3} className="min-w-0">
          <Flex align="center" justify="center" className="mt-0.5 h-9 w-9 shrink-0 rounded-xl bg-primary/10 text-primary">
            <MessageSquare size={17} />
          </Flex>
          <Box className="min-w-0 space-y-1">
            <Flex wrap="wrap" align="center" gap={2}>
              <Flex align="center" gap={1} className="px-2 py-0.5 rounded-full bg-status-warning-bg border border-status-warning-border text-status-warning-fg font-bold text-xs">
                <Star size={12} className="fill-status-warning-solid text-status-warning-fg" />
                <Text as="span">{score}/5</Text>
              </Flex>

              {fb.isAnonymous && (
                <Flex align="center" gap={1} className="text-[11px] text-fg-muted font-medium px-2 py-0.5 rounded-sm bg-surface-sunken">
                  <EyeOff size={11} />
                  {t('feedback.anonymous')}
                </Flex>
              )}

              <Text as="span" className="text-xs text-fg-muted font-medium">
                {fb.member?.fullName || t('feedback.memberFallback')}
              </Text>
            </Flex>

            <p className="line-clamp-2 text-sm font-medium text-fg-primary">{fb.content}</p>

            {fb.tags && fb.tags.length > 0 && (
              <ul className="flex flex-wrap gap-1 pt-0.5">
                {fb.tags.map((tag) => (
                  <li key={tag} className="text-[11px] px-2 py-0.5 rounded-sm bg-surface-sunken text-fg-secondary">
                    {tag}
                  </li>
                ))}
              </ul>
            )}

            <Flex wrap="wrap" align="center" gap={2} className="mt-1 text-xs text-fg-dim">
              <Text as="span">{feedbackTypeLabel(fb.feedbackType, t)}</Text>
              <Text as="span" aria-hidden="true">·</Text>
              <time dateTime={fb.createdAt}>{formatDate(fb.createdAt)}</time>

              {fb.subjectStaffName && (
                <>
                  <Text as="span" aria-hidden="true">·</Text>
                  <Flex align="center" gap={1} className="text-status-success-fg font-medium">
                    <User size={12} />
                    {t('feedback.trainerPrefix', { name: fb.subjectStaffName })}
                  </Flex>
                </>
              )}

              {fb.subjectRoomName && (
                <>
                  <Text as="span" aria-hidden="true">·</Text>
                  <Flex align="center" gap={1} className="text-fg-secondary">
                    <Building2 size={12} />
                    {fb.subjectRoomName}
                  </Flex>
                </>
              )}

              {fb.imageUrls && fb.imageUrls.length > 0 && (
                <>
                  <Text as="span" aria-hidden="true">·</Text>
                  <Text as="span" className="text-status-info-fg font-medium">
                    📷 {t('feedback.imageCount', { count: fb.imageUrls.length })}
                  </Text>
                </>
              )}
            </Flex>
          </Box>
        </Flex>

        <Flex direction="column" align="end" gap={2} className="shrink-0">
          <StatusBadge status={fb.status} />
          <Badge tone={severityTone(fb.severity)} size="xs">
            {severityLabel(fb.severity, t)}
          </Badge>
        </Flex>
      </Flex>

      {fb.response && (
        <p className="mt-3 rounded-lg bg-surface-sunken px-3 py-2 text-xs text-fg-secondary line-clamp-2">
          {t('feedback.responseLabel', { text: fb.response })}
        </p>
      )}
    </Card>
  )
}
