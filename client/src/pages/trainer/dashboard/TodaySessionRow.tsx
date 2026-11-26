import { memo } from 'react'
import { useTranslation } from 'react-i18next'
import { CheckCircle, Play } from 'lucide-react'
import { Button } from '@/components/ui/actions'
import { Badge } from '@/components/ui/data-display'
import { Box, Flex } from '@/components/ui/layout'
import { formatDateTime } from '@/utils/date'
import type { TrainingSession } from '@/types/training-session'

export type SessionStatusUpdate = 'in_progress' | 'completed'

interface TodaySessionRowProps {
  session: TrainingSession
  isLoading: boolean
  onOpen: (sessionId: string) => void
  onUpdateStatus: (sessionId: string, status: SessionStatusUpdate) => void
}

export const TodaySessionRow = memo(function TodaySessionRow({
  session,
  isLoading,
  onOpen,
  onUpdateStatus,
}: TodaySessionRowProps) {
  const { t } = useTranslation('trainer')
  const canStart = session.status === 'scheduled'
  const canComplete = session.status === 'scheduled' || session.status === 'in_progress'
  const isDone = session.status === 'completed' || session.status === 'cancelled'

  return (
    <article className="flex flex-col items-stretch gap-3 rounded-xl border border-line-accent-subtle bg-action-accent-soft p-4 transition-colors">
      <Flex align="center" gap={2}>
        <p className="min-w-0 flex-1 truncate font-semibold text-fg-primary">
          {session.memberName}
        </p>
        <Box className="shrink-0">
          <Badge status={session.status} domain="session" />
        </Box>
      </Flex>

      <p className="text-xs text-fg-muted">
        {formatDateTime(session.startTime)}
        {session.roomName ? ` · ${session.roomName}` : ''}
      </p>

      <Flex align="center" gap={2} wrap="wrap">
        {!isDone && (
          <>
            {canStart && (
              <Button
                variant="plain"
                type="button"
                aria-label={t('sessions.startWith', { name: session.memberName })}
                disabled={isLoading}
                onClick={() => {
                  onUpdateStatus(session.sessionId, 'in_progress')
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-status-warning-border bg-status-warning-surface text-status-warning-fg hover:bg-status-warning-bg px-3 py-1.5 text-xs font-semibold transition-colors disabled:pointer-events-none disabled:opacity-50"
                data-no-sweep
              >
                <Play size={12} />
                {t('dashboard.actions.start')}
              </Button>
            )}
            {canComplete && (
              <Button
                variant="plain"
                type="button"
                aria-label={t('sessions.completeWith', { name: session.memberName })}
                disabled={isLoading}
                onClick={() => {
                  onUpdateStatus(session.sessionId, 'completed')
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-status-success-border bg-status-success-surface text-status-success-fg hover:bg-status-success-bg px-3 py-1.5 text-xs font-semibold transition-colors disabled:pointer-events-none disabled:opacity-50"
                data-no-sweep
              >
                <CheckCircle size={12} />
                {t('dashboard.actions.complete')}
              </Button>
            )}
          </>
        )}
        <Button
          variant="text"
          className="text-xs ml-auto"
          aria-label={t('sessions.detailWith', { name: session.memberName })}
          onClick={() => onOpen(session.sessionId)}
        >
          {t('dashboard.actions.detail')}
        </Button>
      </Flex>
    </article>
  )
})
