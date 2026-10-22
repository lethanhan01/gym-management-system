import { useTranslation } from 'react-i18next'
import { CalendarX, MapPin, User } from 'lucide-react'
import type { TrainingSession } from '@/services/training-session.service'
import { Button } from '@/components/ui/actions'
import { Badge, Card } from '@/components/ui/data-display'
import { Box, HStack, VStack } from '@/components/ui/layout'
import { Heading, Text } from '@/components/ui/typography'
import { daysUntil, fmtDateShort, fmtDatetime } from './workout-schedule-utils'

export function UpcomingRow({
  session,
  onSelect,
}: Readonly<{
  session: TrainingSession
  onSelect: (session: TrainingSession) => void
}>) {
  const { t, i18n } = useTranslation('member')
  const countdown = daysUntil(session.startTime, t)

  return (
    <Button
      variant="plain"
      size="compact"
      type="button"
      className="flex w-full items-center justify-between rounded-xl border border-border-subtle/50 p-3 text-left transition-colors hover:bg-bg-elevated/40"
      onClick={() => onSelect(session)}
    >
      <VStack gap={1} className="min-w-0 flex-1">
        <Text size="sm" weight="semibold">
          {fmtDateShort(session.startTime, i18n.language)}
        </Text>
        <HStack wrap="wrap" gap={2} className="text-xs text-fg-muted">
          {session.trainerName && (
            <Text size="xs" tone="muted">
              {t('workout.schedule.trainerPrefix')} {session.trainerName}
            </Text>
          )}
          {session.roomName && (
            <Text size="xs" tone="muted">
              · {session.roomName}
            </Text>
          )}
        </HStack>
      </VStack>
      <Text size="xs" weight="semibold" tone="accent" className="shrink-0">
        {countdown}
      </Text>
    </Button>
  )
}

export function PastRow({
  session,
  onSelect,
}: Readonly<{
  session: TrainingSession
  onSelect: (session: TrainingSession) => void
}>) {
  const { t, i18n } = useTranslation('member')

  return (
    <Button
      variant="plain"
      size="compact"
      type="button"
      className="flex w-full items-center justify-between rounded-xl border border-border-subtle/50 p-3 text-left opacity-70 transition-opacity hover:bg-bg-elevated/40 hover:opacity-100"
      onClick={() => onSelect(session)}
    >
      <VStack gap={1} className="min-w-0 flex-1">
        <Text size="sm" weight="semibold">
          {fmtDateShort(session.startTime, i18n.language)}
        </Text>
        {session.trainerName && (
          <Text size="xs" tone="muted">
            {t('workout.schedule.trainerPrefix')} {session.trainerName}
          </Text>
        )}
      </VStack>
      <Badge status={session.status} domain="session" size="sm" />
    </Button>
  )
}

export function SessionSidebar({
  upcoming,
  past,
  onSelect,
}: Readonly<{
  upcoming: TrainingSession[]
  past: TrainingSession[]
  onSelect: (session: TrainingSession) => void
}>) {
  const { t, i18n } = useTranslation('member')
  const nextSession = upcoming[0]
  const countdown = nextSession ? daysUntil(nextSession.startTime, t) : null
  const isToday = nextSession
    ? (() => {
        const s = new Date(nextSession.startTime)
        const now = new Date()
        now.setHours(0, 0, 0, 0)
        s.setHours(0, 0, 0, 0)
        return s.getTime() === now.getTime()
      })()
    : false
  const upcomingRest = upcoming.slice(1)

  return (
    <VStack gap={5}>
      {nextSession ? (
        <Button
          variant="plain"
          size="compact"
          type="button"
          className="block w-full cursor-pointer rounded-2xl border border-action-accent/25 bg-gradient-to-br from-action-accent/15 to-action-accent/5 p-5 text-left shadow-lg shadow-action-accent/5 transition-all hover:scale-[1.01]"
          onClick={() => onSelect(nextSession)}
        >
          <Text size="xs" weight="bold" tone="accent" className="mb-3 uppercase tracking-widest text-[11px]">
            {t('workout.schedule.nextSession')}
          </Text>
          <HStack align="start" gap={4}>
            <Box className="flex h-[72px] w-[72px] shrink-0 items-center justify-center rounded-[14px] border border-action-accent/20 bg-action-accent/10">
              <User size={24} className="text-action-accent" />
            </Box>
            <VStack gap={1} className="min-w-0 flex-1">
              <Text size="md" weight="bold">
                {fmtDatetime(nextSession.startTime, i18n.language)}
              </Text>
              <HStack wrap="wrap" gap={2} className="text-xs text-fg-secondary">
                {nextSession.trainerName && (
                  <HStack gap={1}>
                    <User size={11} className="text-action-accent" />
                    <Text size="xs">
                      {t('workout.schedule.trainerPrefix')} {nextSession.trainerName}
                    </Text>
                  </HStack>
                )}
                {nextSession.roomName && (
                  <HStack gap={1}>
                    <MapPin size={11} className="text-action-accent" />
                    <Text size="xs">{nextSession.roomName}</Text>
                  </HStack>
                )}
              </HStack>
              <Text
                size="lg"
                weight="bold"
                tone={isToday ? 'success' : 'accent'}
                className="mt-1"
              >
                {countdown}
              </Text>
            </VStack>
          </HStack>
        </Button>
      ) : (
        <Card as="article" variant="compact" className="flex flex-col items-center justify-center gap-3 p-6 text-center">
          <CalendarX size={32} className="text-fg-muted" />
          <Text size="sm" weight="medium">
            {t('workout.schedule.noUpcoming')}
          </Text>
          <Text size="xs" tone="muted">
            {t('workout.schedule.noUpcomingHint')}
          </Text>
        </Card>
      )}

      {upcomingRest.length > 0 && (
        <Card as="section" variant="compact" className="p-5">
          <Heading level={2} size="xs" className="mb-3 text-sm font-bold">
            {t('workout.schedule.sectionUpcoming')}
          </Heading>
          <VStack gap={2}>
            {upcomingRest.map((s) => (
              <UpcomingRow key={s.sessionId} session={s} onSelect={onSelect} />
            ))}
          </VStack>
        </Card>
      )}

      <Card as="section" variant="compact" className="p-5">
        <Heading level={2} size="xs" className="mb-3 text-sm font-bold">
          {t('workout.schedule.sectionCompleted')}
        </Heading>
        {past.length === 0 ? (
          <VStack align="center" gap={2} className="py-6">
            <CalendarX size={28} className="text-fg-muted" />
            <Text size="sm" tone="muted">
              {t('workout.schedule.noCompleted')}
            </Text>
          </VStack>
        ) : (
          <VStack gap={2}>
            {past.map((s) => (
              <PastRow key={s.sessionId} session={s} onSelect={onSelect} />
            ))}
          </VStack>
        )}
      </Card>
    </VStack>
  )
}
