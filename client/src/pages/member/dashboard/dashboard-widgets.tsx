import { memo } from 'react'
import { useTranslation } from 'react-i18next'
import {
  Calendar,
  CalendarX,
  ClipboardList,
  MessageSquareOff,
} from 'lucide-react'
import type { TrainingSession } from '@/types/training-session'
import type { Feedback } from '@/types/feedback'
import { ButtonLink } from '@/components/ui/actions'
import { Badge, Card, StatusBadge } from '@/components/ui/data-display'
import { Alert, Skeleton } from '@/components/ui/feedback'
import { HStack, VStack } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'
import {
  fmtDatetime,
  SESSION_STATUS_TONE,
  FEEDBACK_TYPE_TONE,
  resolveFeedbackStatusTone,
} from './dashboard-utils'

export const SessionsWidget = memo(function SessionsWidget({
  sessions,
  loading,
  error,
}: {
  sessions: TrainingSession[]
  loading: boolean
  error: boolean
}) {
  const { t, i18n } = useTranslation('member')

  if (loading) return <Skeleton height={120} rounded="2xl" />
  if (error) {
    return (
      <Alert
        tone="danger"
        description={t('dashboard.errorLoad')}
        className="py-3 px-3.5"
      />
    )
  }

  return (
    <Card as="article" variant="compact" padding="sm" className="flex flex-col gap-3">
      <HStack align="center" justify="between">
        <Text size="md" weight="bold" className="text-fg-primary">
          {t('dashboard.sessions.widgetTitle')}
        </Text>
        <ButtonLink
          variant="text-accent"
          className="text-xs"
          to="/member/workout/sessions"
        >
          {t('dashboard.viewAll')}
        </ButtonLink>
      </HStack>
      {sessions.length === 0 ? (
        <VStack align="center" gap={2} className="py-6">
          <CalendarX size={32} className="text-fg-secondary" />
          <Text size="sm" tone="muted">{t('workout.schedule.noUpcoming')}</Text>
        </VStack>
      ) : (
        <VStack gap={2}>
          {sessions.map((s) => (
            <ButtonLink
              variant="plain"
              size="compact"
              key={s.sessionId}
              className="w-full text-left flex items-center justify-between py-2.5 px-3 rounded-xl bg-surface-card-inset/50 hover:bg-surface-elevated transition-colors border border-line-subtle/50"
              to={`/member/workout/sessions?sessionId=${s.sessionId}`}
            >
              <HStack align="center" gap={3}>
                <Calendar size={14} className="text-action-accent shrink-0" />
                <VStack gap={0}>
                  <Text size="sm" weight="semibold" className="text-fg-primary">
                    {fmtDatetime(s.startTime, i18n.language)}
                  </Text>
                  {s.trainerName && (
                    <Text size="xs" tone="muted">
                      {t('dashboard.trainerPrefix')}: {s.trainerName}
                      {s.roomName ? ` · ${s.roomName}` : ''}
                    </Text>
                  )}
                </VStack>
              </HStack>
              <StatusBadge
                status={s.status}
                label={t('dashboard.sessionStatusLabel.' + s.status, s.status)}
                tone={SESSION_STATUS_TONE[s.status]}
              />
            </ButtonLink>
          ))}
        </VStack>
      )}
    </Card>
  )
})

export const WorkoutWidget = memo(function WorkoutWidget({
  plan,
  loading,
  error,
}: {
  plan: { name: string } | null
  loading: boolean
  error: boolean
}) {
  const { t } = useTranslation('member')

  if (loading) return <Skeleton height={100} rounded="2xl" />
  if (error) {
    return (
      <Alert
        tone="danger"
        description={t('dashboard.errorLoad')}
        className="py-3 px-3.5"
      />
    )
  }

  return (
    <Card as="article" variant="compact" padding="sm" className="flex flex-col gap-3">
      <HStack align="center" justify="between">
        <Text size="md" weight="bold" className="text-fg-primary">
          {t('dashboard.workoutPlan.widgetTitle')}
        </Text>
        <ButtonLink
          variant="text-accent"
          className="text-xs"
          to="/member/workout/plan"
        >
          {t('dashboard.viewDetail')}
        </ButtonLink>
      </HStack>
      {plan ? (
        <VStack gap={1}>
          <Text size="sm" weight="semibold" className="text-fg-primary">{plan.name}</Text>
          <Text size="xs" tone="muted">{t('dashboard.subStatusLabel.active')}</Text>
        </VStack>
      ) : (
        <HStack align="center" gap={2}>
          <ClipboardList size={16} className="text-fg-secondary" />
          <Text size="sm" tone="muted">{t('workout.myPlan.emptyTitle')}</Text>
        </HStack>
      )}
    </Card>
  )
})

export const FeedbackWidget = memo(function FeedbackWidget({
  feedbacks,
  loading,
  error,
}: {
  feedbacks: Feedback[]
  loading: boolean
  error: boolean
}) {
  const { t } = useTranslation('member')

  if (loading) return <Skeleton height={100} rounded="2xl" />
  if (error) {
    return (
      <Alert
        tone="danger"
        description={t('dashboard.errorLoad')}
        className="py-3 px-3.5"
      />
    )
  }

  return (
    <Card as="article" variant="compact" padding="sm" className="flex flex-col gap-3">
      <HStack align="center" justify="between">
        <Text size="md" weight="bold" className="text-fg-primary">
          {t('dashboard.feedbackWidget.widgetTitle')}
        </Text>
        <ButtonLink
          variant="text-accent"
          className="text-xs"
          to="/member/feedback"
        >
          {t('dashboard.viewAll')}
        </ButtonLink>
      </HStack>
      {feedbacks.length === 0 ? (
        <HStack align="center" gap={2} className="py-2">
          <MessageSquareOff size={16} className="text-fg-secondary" />
          <Text size="sm" tone="muted">{t('feedback.list.emptyNone')}</Text>
        </HStack>
      ) : (
        <VStack gap={2}>
          {feedbacks.map((fb) => (
            <HStack
              key={fb.feedbackId}
              align="start"
              gap={3}
              className="py-2.5 px-3 rounded-xl bg-surface-card-inset/50 border border-line-subtle/50"
            >
              <VStack gap={1} className="flex-1 min-w-0">
                <HStack align="center" gap={2}>
                  <Badge tone={FEEDBACK_TYPE_TONE[fb.feedbackType]}>
                    {t('dashboard.feedbackTypeLabel.' + fb.feedbackType, fb.feedbackType)}
                  </Badge>
                  <Badge tone={resolveFeedbackStatusTone(fb.status)}>
                    {t('dashboard.feedbackStatusLabel.' + fb.status, fb.status)}
                  </Badge>
                </HStack>
                <Text size="xs" tone="muted" truncate>{fb.content}</Text>
              </VStack>
            </HStack>
          ))}
        </VStack>
      )}
    </Card>
  )
})

