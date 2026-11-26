import { useTranslation } from 'react-i18next'
import { Button, ButtonLink } from '@/components/ui/actions'
import { Badge } from '@/components/ui/data-display'
import { PageEmptyState } from '@/components/ui/layout'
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
    <div className="grid gap-3">
      {sessions.map((session) => (
        <Button
          variant="plain"
          key={session.sessionId}
          type="button"
          onClick={() => onSelectSession(session.sessionId)}
          className="flex w-full items-center justify-between gap-4 rounded-2xl border border-border-default bg-surface-card p-5 text-left transition-colors hover:border-line-accent-subtle"
        >
          <div>
            <div className="font-semibold text-fg-primary">
              {formatDateTime(session.startTime)}
            </div>
            <div className="mt-1 text-sm text-fg-secondary">
              {session.roomName ?? t('students.detail.sessions.noRoom')}
            </div>
          </div>
          <Badge status={session.status} domain="session" />
        </Button>
      ))}
    </div>
  )
}
