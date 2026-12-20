import { useTranslation } from 'react-i18next'
import { Button, ButtonLink } from '@/components/ui/actions'
import { Badge } from '@/components/ui/data-display'
import { Grid, PageEmptyState } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'
import { formatDateTime } from '@/utils/date'
import type { TrainingSession } from '@/types/training-session'

interface StudentSessionsTabProps {
  id: string
  sessions: TrainingSession[]
  onSelectSession: (sessionId: string) => void
}

export function StudentSessionsTab({
  id,
  sessions,
  onSelectSession,
}: Readonly<StudentSessionsTabProps>) {
  const { t } = useTranslation('trainer')

  if (sessions.length === 0) {
    return (
      <PageEmptyState
        title={t('students.detail.sessions.noSessions')}
        action={
          <ButtonLink
            variant="primary"
            to={`/trainer/sessions/create?memberId=${id}`}
          >
            {t('students.detail.sessions.createFirst')}
          </ButtonLink>
        }
      />
    )
  }

  return (
    <Grid gap={3}>
      {sessions.map((session) => (
        <Button
          variant="plain"
          key={session.sessionId}
          type="button"
          onClick={() => onSelectSession(session.sessionId)}
          className="flex w-full items-center justify-between gap-4 rounded-2xl border border-border-default bg-surface-card p-5 text-left transition-colors hover:border-line-accent-subtle"
        >
          <Text as="span" className="block">
            <Text as="span" className="block font-semibold text-fg-primary">
              {formatDateTime(session.startTime)}
            </Text>
            <Text as="span" className="mt-1 block text-sm text-fg-secondary">
              {session.roomName ?? t('students.detail.sessions.noRoom')}
            </Text>
          </Text>
          <Badge status={session.status} domain="session" />
        </Button>
      ))}
    </Grid>
  )
}
