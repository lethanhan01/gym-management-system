import { memo } from 'react'
import { useTranslation } from 'react-i18next'
import { Clock, MapPin, User } from 'lucide-react'
import type { TrainingSession } from '@/services/training-session.service'
import { Button } from '@/components/ui/actions'
import { Badge, TableCell } from '@/components/ui/data-display'
import { Box, HStack, VStack } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'
import {
  fmtDatetime,
  fmtTime,
  getCalendarSessionStyle,
  getSessionDotColorClass,
} from './workout-schedule-utils'

export function SessionTooltip({
  session,
  locale,
  align = 'left',
}: Readonly<{
  session: TrainingSession
  locale: string
  align?: 'left' | 'right'
}>) {
  const { t } = useTranslation('member')
  return (
    <Box
      className={`invisible pointer-events-none absolute top-full z-20 mt-1 min-w-[200px] -translate-y-1 rounded-xl border border-border-subtle bg-bg-elevated p-3 opacity-0 shadow-2xl transition-all duration-150 group-hover/tooltip:visible group-hover/tooltip:translate-y-0 group-hover/tooltip:opacity-100 group-focus-within/tooltip:visible group-focus-within/tooltip:translate-y-0 group-focus-within/tooltip:opacity-100 ${
        align === 'right' ? 'right-0' : 'left-0'
      }`}
    >
      <VStack gap={2} className="text-xs text-fg-secondary">
        <HStack gap={2}>
          <Clock size={11} className="text-action-accent" />
          <Text size="xs">{fmtDatetime(session.startTime, locale)}</Text>
        </HStack>
        {session.trainerName && (
          <HStack gap={2}>
            <User size={11} className="text-action-accent" />
            <Text size="xs">
              {t('workout.schedule.trainerPrefix')} {session.trainerName}
            </Text>
          </HStack>
        )}
        {session.roomName && (
          <HStack gap={2}>
            <MapPin size={11} className="text-action-accent" />
            <Text size="xs">{session.roomName}</Text>
          </HStack>
        )}
        <Badge size="xs" variant="rounded" status={session.status} domain="session" className="mt-1" />
      </VStack>
    </Box>
  )
}

export const CalendarSession = memo(function CalendarSession({
  session,
  locale,
  align,
  onSelect,
}: {
  session: TrainingSession
  locale: string
  align: 'left' | 'right'
  onSelect: (session: TrainingSession) => void
}) {
  return (
    <Button
      variant="plain"
      size="compact"
      type="button"
      className="group/tooltip relative block w-full p-0 text-left"
      onClick={(e) => {
        e.stopPropagation()
        onSelect(session)
      }}
    >
      <HStack
        gap={1}
        className={`rounded-md px-1.5 py-0.5 text-[11px] font-medium transition-opacity hover:opacity-90 ${getCalendarSessionStyle(
          session.status,
        )}`}
      >
        <Text as="span" size="xs" className="shrink-0 text-[11px]">
          {fmtTime(session.startTime, locale)}
        </Text>
        <Text as="span" size="xs" truncate className="text-[11px]">
          {session.trainerName ? `· ${session.trainerName}` : ''}
        </Text>
      </HStack>
      <SessionTooltip session={session} locale={locale} align={align} />
    </Button>
  )
})

export const CalendarCell = memo(function CalendarCell({
  cell,
  sessions,
  today,
  selectedKey,
  locale,
  colIndex,
  onSelectDate,
  onSelectSession,
}: {
  cell: { date: Date | null; key: string | null }
  sessions: TrainingSession[]
  today: string
  selectedKey: string
  locale: string
  colIndex: number
  onSelectDate: (date: Date) => void
  onSelectSession: (session: TrainingSession) => void
}) {
  if (!cell.date || !cell.key) {
    return (
      <TableCell className="p-0.5 sm:p-1 align-top">
        <Box className="aspect-square p-1 lg:aspect-auto lg:min-h-[76px] pointer-events-none" />
      </TableCell>
    )
  }

  const isToday = cell.key === today
  const isSelected = cell.key === selectedKey
  const dayNum = cell.date.getDate()
  const align = colIndex >= 5 ? 'right' : 'left'
  const dateObj = cell.date

  let cellState = 'border-border-subtle/50 bg-bg-surface/30 hover:border-action-accent/30 hover:bg-action-accent/5'
  if (isSelected) {
    cellState = 'border-action-accent bg-action-accent/10 shadow-[0_0_12px_rgba(6,195,132,0.25)]'
  } else if (isToday) {
    cellState = 'border-action-accent/40 bg-action-accent/5'
  }

  return (
    <TableCell className="p-0.5 sm:p-1 align-top">
      <VStack
        justify="between"
        className={`aspect-square rounded-[10px] border p-1 transition-all outline-hidden cursor-pointer sm:p-1.5 lg:aspect-auto lg:min-h-[76px] ${cellState}`}
      >
        <Button
          variant="plain"
          size="compact"
          type="button"
          aria-pressed={isSelected}
          onClick={() => onSelectDate(dateObj)}
          className="flex w-full items-center justify-between text-left"
        >
          <Text
            as="span"
            className={`flex h-5 w-5 sm:h-6 sm:w-6 items-center justify-center rounded-full text-[11px] sm:text-xs font-bold transition-colors ${
              isToday ? 'text-action-accent font-extrabold' : 'text-fg-primary'
            }`}
          >
            {dayNum}
          </Text>
          {sessions.length > 0 && (
            <Text as="span" size="xs" weight="semibold" tone="muted" className="hidden text-[10px] lg:inline-block">
              {sessions.length}
            </Text>
          )}
        </Button>

        {sessions.length > 0 && (
          <Button
            variant="plain"
            size="compact"
            type="button"
            onClick={() => onSelectDate(dateObj)}
            aria-label={`${sessions.length} sessions`}
            className="flex items-center justify-center gap-1 py-0.5 lg:hidden"
          >
            {sessions.slice(0, 3).map((s) => (
              <Text
                as="span"
                key={s.sessionId}
                className={`inline-block h-1.5 w-1.5 rounded-full ${getSessionDotColorClass(s.status)}`}
              />
            ))}
            {sessions.length > 3 && (
              <Text as="span" size="xs" weight="bold" tone="accent" className="text-[9px]">
                +
              </Text>
            )}
          </Button>
        )}

        <VStack gap={1} className="hidden mt-1 lg:flex">
          {sessions.map((s) => (
            <CalendarSession
              key={s.sessionId}
              session={s}
              locale={locale}
              align={align}
              onSelect={onSelectSession}
            />
          ))}
        </VStack>
      </VStack>
    </TableCell>
  )
})
