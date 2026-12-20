import { Button } from '@/components/ui/actions'
import {
  Badge,
  Card,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/data-display'
import { DatePickerInput, Select } from '@/components/ui/forms'
import { Flex, Grid, PageEmptyState, PageErrorState, PageSkeleton } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'
import { useTranslation } from 'react-i18next'
import { ChevronLeft, ChevronRight, MapPin } from 'lucide-react'
import { StudentCombobox } from '@/components/trainer/StudentCombobox'
import { formatDateTime } from '@/utils/date'
import type { useTrainerSessionList } from './useTrainerSessionList'

interface SessionListSectionProps {
  list: ReturnType<typeof useTrainerSessionList>
  onOpen: (id: string) => void
}

export function SessionListSection({ list, onOpen }: Readonly<SessionListSectionProps>) {
  const { t } = useTranslation('trainer')
  return (
    <Card as="section" variant="compact" padding="sm" className="space-y-4">
      <h2 className="text-base font-bold text-fg-primary">{t('sessions.calendar.list.title')}</h2>

      <Grid gap={3} mdCols={2} className="xl:grid-cols-5">
        <StudentCombobox
          students={list.students}
          value={list.listMemberId}
          onChange={list.onMemberChange}
        />
        <Select
          id="trainer-sessions-room-filter"
          ariaLabel={t('sessions.calendar.list.allRooms')}
          value={list.listRoomId}
          onValueChange={list.onRoomChange}
          options={[
            { value: '', label: t('sessions.calendar.list.allRooms') },
            ...list.rooms.map((room) => ({
              value: room.roomId,
              label: `${room.roomCode} - ${room.name}`,
            })),
          ]}
        />
        <Select
          id="trainer-sessions-status-filter"
          ariaLabel={t('sessions.calendar.list.allStatuses')}
          value={list.listStatus}
          onValueChange={list.onStatusChange}
          options={[
            { value: '', label: t('sessions.calendar.list.allStatuses') },
            { value: 'scheduled', label: t('sessions.calendar.list.scheduled') },
            { value: 'in_progress', label: t('sessions.calendar.list.inProgress') },
            { value: 'completed', label: t('sessions.calendar.list.completed') },
            { value: 'cancelled', label: t('sessions.calendar.list.cancelled') },
          ]}
        />
        <DatePickerInput
          aria-label={t('sessions.calendar.list.fromDate')}
          value={list.listFrom}
          onChange={list.onFromChange}
        />
        <DatePickerInput
          aria-label={t('sessions.calendar.list.toDate')}
          value={list.listTo}
          onChange={list.onToChange}
        />
      </Grid>

      {list.listLoading ? (
        <PageSkeleton rows={3} />
      ) : list.listError ? (
        <PageErrorState message={list.listError} onRetry={list.listReload} />
      ) : list.listData.length === 0 ? (
        <PageEmptyState
          title={t('sessions.calendar.list.noSessions')}
          description={t('sessions.calendar.list.noSessionsDesc')}
        />
      ) : (
        <>
          <TableContainer
            className="hidden overflow-hidden rounded-2xl border border-line-accent-subtle md:block"
            bordered={false}
          >
            <Table className="w-full border-collapse text-left text-sm">
              <TableHeader className="bg-surface-elevated text-xs uppercase tracking-wider text-fg-dim">
                <TableRow>
                  <TableHead className="px-5 py-4">{t('sessions.calendar.list.colTime')}</TableHead>
                  <TableHead className="px-5 py-4">
                    {t('sessions.calendar.list.colStudent')}
                  </TableHead>
                  <TableHead className="px-5 py-4">{t('sessions.calendar.list.colRoom')}</TableHead>
                  <TableHead className="px-5 py-4">
                    {t('sessions.calendar.list.colStatus')}
                  </TableHead>
                  <TableHead className="px-5 py-4 text-right">
                    {t('sessions.calendar.list.colAction')}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {list.listData.map((session) => (
                  <TableRow
                    key={session.sessionId}
                    className="border-t border-line-subtle bg-surface-card"
                  >
                    <TableCell className="px-5 py-4 text-fg-primary">
                      {formatDateTime(session.startTime)}
                    </TableCell>
                    <TableCell className="px-5 py-4 text-fg-secondary">
                      {session.memberName}
                    </TableCell>
                    <TableCell className="px-5 py-4 text-fg-secondary">
                      {session.roomName ?? t('sessions.calendar.noRoom')}
                    </TableCell>
                    <TableCell className="px-5 py-4">
                      <Badge status={session.status} domain="session" />
                    </TableCell>
                    <TableCell className="px-5 py-4 text-right">
                      <Button variant="text-accent" onClick={() => onOpen(session.sessionId)}>
                        {t('sessions.calendar.list.detail')}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          <Grid gap={4} className="md:hidden">
            {list.listData.map((session) => (
              <Card
                as="article"
                role="button"
                key={session.sessionId}
                variant="interactive"
                padding="sm"
                onClick={() => onOpen(session.sessionId)}
                className="min-w-0"
              >
                <Flex align="start" justify="between" gap={3} className="min-w-0">
                  <Text as="span" className="block min-w-0">
                    <Text as="span" truncate className="block font-semibold text-fg-primary">
                      {session.memberName}
                    </Text>
                    <Text as="span" className="mt-1 block text-sm text-fg-secondary">
                      {formatDateTime(session.startTime)}
                    </Text>
                  </Text>
                  <Badge status={session.status} domain="session" size="sm" truncate />
                </Flex>
                <Text as="span" truncate className="mt-4 flex items-center gap-2 text-sm text-fg-dim">
                  <MapPin size={15} className="shrink-0" /> {session.roomName ?? t('sessions.calendar.noRoom')}
                </Text>
              </Card>
            ))}
          </Grid>
        </>
      )}

      {list.listTotalPages > 1 ? (
        <Flex as="nav" align="center" justify="center" gap={3}>
          <Button
            variant="outline-white"
            className="min-h-11 min-w-11 px-2 sm:min-h-9 sm:min-w-9"
            disabled={list.listPage <= 1}
            onClick={() => list.setListPage((p) => p - 1)}
            aria-label={t('sessions.calendar.list.prevPage')}
          >
            <ChevronLeft size={18} />
          </Button>
          <Text as="span" size="sm" tone="muted">
            {t('sessions.calendar.list.page', {
              current: list.listPage,
              total: list.listTotalPages,
            })}
          </Text>
          <Button
            variant="outline-white"
            className="min-h-11 min-w-11 px-2 sm:min-h-9 sm:min-w-9"
            disabled={list.listPage >= list.listTotalPages}
            onClick={() => list.setListPage((p) => p + 1)}
            aria-label={t('sessions.calendar.list.nextPage')}
          >
            <ChevronRight size={18} />
          </Button>
        </Flex>
      ) : null}
    </Card>
  )
}
