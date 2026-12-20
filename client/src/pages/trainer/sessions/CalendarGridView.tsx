import { Button } from '@/components/ui/actions'
import { Badge } from '@/components/ui/data-display'
import { Box, Flex, Grid, PageErrorState, PageSkeleton } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'
import { useTranslation } from 'react-i18next'
import { formatDate, formatTime, toDateInput } from '@/utils/date'
import type { TrainingSession } from '@/types/training-session'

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
    <Grid gap={3} className={view === 'week' ? 'lg:grid-cols-7' : undefined}>
      {days.map((day) => {
        const dayKey = toDateInput(day)
        const isToday = dayKey === todayStr
        const daySessions = sessionsByDay.get(dayKey) ?? []

        return (
          <section
            key={day.toISOString()}
            className={`rogym-card rogym-card--compact min-h-52 p-3 ${isToday ? 'outline-2 outline-line-focus -outline-offset-2' : ''}`}
          >
            <Box
              as="header"
              className={`border-b pb-3 text-sm font-semibold ${
                isToday
                  ? 'border-b-line-accent-subtle text-action-accent'
                  : 'border-line-subtle text-fg-primary'
              }`}
            >
              <Flex align="center" justify="between" gap={2}>
                <time dateTime={dayKey}>{formatDate(day)}</time>
                {isToday && (
                  <Text
                    as="span"
                    className="inline-flex items-center rounded-full bg-action-accent text-status-success-on-solid px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase whitespace-nowrap"
                    aria-label={t('sessions.calendar.today')}
                  >
                    {t('sessions.calendar.today')}
                  </Text>
                )}
              </Flex>
            </Box>

            <Box className="mt-3 space-y-2">
              {daySessions.map((session) => (
                <Button
                  variant="plain"
                  key={session.sessionId}
                  type="button"
                  onClick={() => onSelectSession(session.sessionId)}
                  className={`block w-full rounded-xl p-3 text-left transition-colors ${
                    toDateInput(session.startTime) === todayStr
                      ? 'border border-line-accent-subtle bg-action-accent-soft'
                      : 'bg-status-success-bg text-action-primary hover:bg-action-accent-soft'
                  }`}
                >
                  <time dateTime={session.startTime} className="text-xs font-semibold text-action-accent">
                    {formatTime(session.startTime)}
                  </time>
                  <Text as="span" truncate className="mt-1 block text-sm font-medium text-fg-primary">
                    {session.memberName}
                  </Text>
                  <Text as="span" truncate className="mt-1 block text-xs text-fg-muted">
                    {session.roomName ?? t('sessions.calendar.noRoom')}
                  </Text>
                  <Text as="span" className="mt-2 block">
                    <Badge status={session.status} domain="session" />
                  </Text>
                </Button>
              ))}

              {daySessions.length === 0 && (
                <p className="py-6 text-center text-xs text-fg-muted">
                  {t('sessions.calendar.noSession')}
                </p>
              )}
            </Box>
          </section>
        )
      })}
    </Grid>
  )
}
