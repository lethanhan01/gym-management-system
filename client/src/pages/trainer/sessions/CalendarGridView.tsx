import { Button } from '@/components/ui/actions'
import { Badge, Card } from '@/components/ui/data-display'
import { Box, Flex, Grid, PageErrorState, PageSkeleton } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'
import { useTranslation } from 'react-i18next'
import { formatDate, formatShortDate, formatTime, formatWeekday, toDateInput } from '@/utils/date'
import type { TrainingSession, TrainingSessionStatus } from '@/types/training-session'

const SESSION_CARD_STATUS_CLASSES: Record<TrainingSessionStatus, string> = {
  scheduled: 'border-status-info-border bg-status-info-bg/40 hover:bg-status-info-bg/65',
  in_progress: 'border-line-accent-subtle bg-action-accent-soft hover:border-line-accent-hover',
  completed: 'border-status-neutral-border bg-status-neutral-bg/40 hover:bg-status-neutral-bg/65',
  cancelled: 'border-status-danger-border bg-status-danger-bg/30 opacity-75 hover:opacity-100',
}

interface CalendarSessionCardProps {
  session: TrainingSession
  noRoomLabel: string
  onSelect: (id: string) => void
}

function CalendarSessionCard({
  session,
  noRoomLabel,
  onSelect,
}: Readonly<CalendarSessionCardProps>) {
  return (
    <Button
      variant="plain"
      type="button"
      onClick={() => onSelect(session.sessionId)}
      className={`block w-full min-w-0 overflow-hidden rounded-xl border p-2.5 text-left transition-colors ${SESSION_CARD_STATUS_CLASSES[session.status]}`}
    >
      <time
        dateTime={session.startTime}
        className="block text-xs font-semibold tabular-nums text-fg-primary"
      >
        {formatTime(session.startTime)}
      </time>
      <Text as="span" truncate className="mt-1 block text-sm font-medium text-fg-primary">
        {session.memberName}
      </Text>
      <Text as="span" truncate className="mt-0.5 block text-xs text-fg-muted">
        {session.roomName ?? noRoomLabel}
      </Text>
      <Box className="mt-2 min-w-0">
        <Badge status={session.status} domain="session" size="xs" truncate />
      </Box>
    </Button>
  )
}

interface CalendarGridViewProps {
  loading: boolean
  error: string | null
  onRetry: () => void
  days: Date[]
  view: 'week' | 'day'
  todayStr: string
  sessionsByDay: Map<string, TrainingSession[]>
  onSelectSession: (id: string) => void
}

export function CalendarGridView({
  loading,
  error,
  onRetry,
  days,
  view,
  todayStr,
  sessionsByDay,
  onSelectSession,
}: Readonly<CalendarGridViewProps>) {
  const { t } = useTranslation('trainer')
  if (loading) {
    return <PageSkeleton rows={5} />
  }
  if (error) {
    return <PageErrorState message={error} onRetry={onRetry} />
  }

  return (
    <Grid
      gap={3}
      smCols={view === 'week' ? 2 : undefined}
      lgCols={view === 'week' ? 4 : undefined}
      xlCols={view === 'week' ? 7 : undefined}
    >
      {days.map((day) => {
        const dayKey = toDateInput(day)
        const isToday = dayKey === todayStr
        const daySessions = sessionsByDay.get(dayKey) ?? []

        return (
          <Card
            as="section"
            key={day.toISOString()}
            variant="compact"
            padding="xs"
            tone={isToday ? 'accent' : 'neutral'}
            selected={isToday}
            className="flex min-h-28 min-w-0 flex-col xl:min-h-36"
          >
            <Box
              as="header"
              className={`border-b pb-2.5 ${
                isToday ? 'border-b-line-accent-subtle' : 'border-line-subtle'
              }`}
            >
              <Flex align="center" justify="between" gap={1} className="min-w-0">
                <Text
                  as="span"
                  className={`truncate text-xs font-medium uppercase tracking-wide ${
                    isToday ? 'text-action-accent' : 'text-fg-muted'
                  }`}
                >
                  {formatWeekday(day, view === 'day' ? 'long' : 'short')}
                </Text>
                {isToday ? (
                  <Badge
                    tone="accent"
                    emphasis="solid"
                    size="xs"
                    aria-label={t('sessions.calendar.today')}
                  >
                    {t('sessions.calendar.today')}
                  </Badge>
                ) : null}
              </Flex>
              <time
                dateTime={dayKey}
                className={`mt-1 block text-sm font-bold tabular-nums ${
                  isToday ? 'text-action-accent' : 'text-fg-primary'
                }`}
              >
                {view === 'day' ? formatDate(day) : formatShortDate(day)}
              </time>
            </Box>

            <Box className="mt-3 flex flex-1 flex-col gap-2">
              {daySessions.length > 0 ? (
                daySessions.map((session) => (
                  <CalendarSessionCard
                    key={session.sessionId}
                    session={session}
                    noRoomLabel={t('sessions.calendar.noRoom')}
                    onSelect={onSelectSession}
                  />
                ))
              ) : (
                <p className="flex flex-1 items-center justify-center py-4 text-center text-xs text-fg-muted">
                  {t('sessions.calendar.noSession')}
                </p>
              )}
            </Box>
          </Card>
        )
      })}
    </Grid>
  )
}
