import { useTranslation } from 'react-i18next'
import { CalendarX, ChevronRight, MapPin, User } from 'lucide-react'
import type { TrainingSession } from '@/types/training-session'
import { Button } from '@/components/ui/actions'
import { Badge } from '@/components/ui/data-display'
import { Box, HStack, VStack } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'
import { fmtSelectedDate, fmtTime } from './workout-schedule-utils'

export function SelectedDateSection({
  date,
  sessions,
  locale,
  onSelectSession,
}: Readonly<{
  date: Date
  sessions: TrainingSession[]
  locale: string
  onSelectSession: (session: TrainingSession) => void
}>) {
  const { t } = useTranslation('member')

  return (
    <Box className="mt-4 rounded-xl border border-line-subtle bg-surface-card-inset p-3.5 sm:p-4">
      <HStack justify="between" className="border-b border-line-subtle/50 pb-2.5">
        <Text size="sm" weight="bold" tone="default" className="capitalize text-xs sm:text-sm">
          {fmtSelectedDate(date, locale)}
        </Text>
        <Text
          as="span"
          size="xs"
          weight="semibold"
          tone="muted"
          className="rounded-full bg-surface-elevated px-2 py-0.5 text-[10px]"
        >
          {t('workout.schedule.sessionCount', { count: sessions.length })}
        </Text>
      </HStack>

      <VStack gap={2} className="mt-3">
        {sessions.length === 0 ? (
          <VStack align="center" justify="center" gap={2} className="py-4 text-center">
            <CalendarX size={20} className="text-fg-muted" />
            <Text size="xs" tone="muted">
              {t('workout.schedule.noSessionsForDay')}
            </Text>
          </VStack>
        ) : (
          sessions.map((s) => (
            <Button
              variant="plain"
              size="compact"
              key={s.sessionId}
              type="button"
              onClick={() => onSelectSession(s)}
              className="group flex w-full items-center justify-between gap-3 rounded-xl border border-line-subtle/50 bg-surface-card-inset/50 p-3 text-left transition-all hover:border-action-accent/30 hover:bg-surface-elevated active:scale-[0.99]"
            >
              <VStack gap={2} className="min-w-0 flex-1">
                <HStack gap={2}>
                  <Text size="sm" weight="bold">
                    {fmtTime(s.startTime, locale)}
                  </Text>
                  <Badge status={s.status} domain="session" size="sm" />
                </HStack>
                <HStack wrap="wrap" gap={3} className="text-xs text-fg-secondary">
                  {s.trainerName && (
                    <HStack gap={1}>
                      <User size={12} className="shrink-0 text-action-accent" />
                      <Text size="xs">
                        {t('workout.schedule.trainerPrefix')} {s.trainerName}
                      </Text>
                    </HStack>
                  )}
                  {s.roomName && (
                    <HStack gap={1}>
                      <MapPin size={12} className="shrink-0 text-action-accent" />
                      <Text size="xs">{s.roomName}</Text>
                    </HStack>
                  )}
                </HStack>
              </VStack>

              <Box className="flex shrink-0 items-center text-fg-muted transition-transform group-hover:translate-x-0.5 group-hover:text-fg-primary">
                <ChevronRight size={18} />
              </Box>
            </Button>
          ))
        )}
      </VStack>
    </Box>
  )
}
