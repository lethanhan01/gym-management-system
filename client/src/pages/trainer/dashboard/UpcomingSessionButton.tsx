import { memo } from 'react'
import { Button } from '@/components/ui/actions'
import { Badge } from '@/components/ui/data-display'
import { Box } from '@/components/ui/layout'
import { formatTime } from '@/utils/date'
import type { TrainingSession } from '@/types/training-session'

const DAY_MONTH_FORMATTER = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Ho_Chi_Minh',
  day: '2-digit',
  month: '2-digit',
})

function formatDayMonth(value: string): string {
  return DAY_MONTH_FORMATTER.format(new Date(value))
}

interface UpcomingSessionButtonProps {
  session: TrainingSession
  onOpen: (sessionId: string) => void
}

export const UpcomingSessionButton = memo(function UpcomingSessionButton({
  session,
  onOpen,
}: UpcomingSessionButtonProps) {
  return (
    <Button
      variant="plain"
      type="button"
      onClick={() => onOpen(session.sessionId)}
      className="flex w-full items-center gap-3 rounded-xl border border-line-subtle bg-surface-sunken hover:bg-action-accent-soft px-3 py-2.5 text-left transition-colors"
    >
      <time className="w-11 shrink-0 font-mono text-xs text-fg-dim">
        {formatDayMonth(session.startTime)}
      </time>
      <Box className="min-w-0 flex-1">
        <p className="truncate font-semibold text-fg-primary">{session.memberName}</p>
        <p className="text-xs text-fg-muted">
          {formatTime(session.startTime)}
          {session.roomName ? ` · ${session.roomName}` : ''}
        </p>
      </Box>
      <Badge status={session.status} domain="session" />
    </Button>
  )
})
