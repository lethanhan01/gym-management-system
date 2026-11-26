import { useEffect, useMemo, useState } from 'react'
import { Button, ButtonLink } from '@/components/ui/actions'
import { Badge, Table, TableBody, TableCell, TableContainer, TableHead, TableHeader, TableRow } from '@/components/ui/data-display'
import { DatePickerInput, Select } from '@/components/ui/forms'
import { Page, PageEmptyState, PageErrorState, PageHeader, PageSkeleton } from '@/components/ui/layout'
import { useTranslation } from 'react-i18next'
import { CalendarPlus, ChevronLeft, ChevronRight, MapPin } from 'lucide-react'
import { SessionDetailModal } from '@/components/trainer/SessionDetailModal'
import { StudentCombobox } from '@/components/trainer/StudentCombobox'

import { useTrainerSessionsQuery } from '@/hooks/queries/useTrainerSessionsQuery'
import { useTrainerStudentsQuery } from '@/hooks/queries/useTrainerStudentsQuery'
import { getApiError } from '@/lib/api-error'
import {
  endOfLocalDayIso,
  formatDate,
  formatDateTime,
  formatTime,
  startOfLocalDayIso,
  toDateInput,
  todayInput,
} from '@/utils/date'
import { facilityService } from '@/services/facility.service'
import type { GymRoom } from '@/types/facility'
import type { TrainingSession } from '@/types/training-session'

function startOfWeekVN(value: Date) {
  const vnDateStr = toDateInput(value)
  const vnDate = new Date(`${vnDateStr}T00:00:00+07:00`)
  const day = vnDate.getDay()
  vnDate.setDate(vnDate.getDate() - (day === 0 ? 6 : day - 1))
  return vnDate
}

const LIST_PAGE_SIZE = 12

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

function CalendarGridView({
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
    <div className={`grid gap-3 ${view === 'week' ? 'lg:grid-cols-7' : ''}`}>
      {days.map((day) => {
        const dayKey = toDateInput(day)
        const isToday = dayKey === todayStr
        const daySessions = sessionsByDay.get(dayKey) ?? []

        return (
          <section
            key={day.toISOString()}
            className={`rogym-card rogym-card--compact min-h-52 p-3 ${isToday ? 'outline-2 outline-line-focus -outline-offset-2' : ''}`}
          >
            <div
              className={`border-b pb-3 text-sm font-semibold ${
                isToday
                  ? 'border-b-line-accent-subtle text-action-accent'
                  : 'border-line-subtle text-fg-primary'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span>{formatDate(day)}</span>
                {isToday && (
                  <span
                    className="inline-flex items-center rounded-full bg-action-accent text-status-success-on-solid px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase whitespace-nowrap"
                    aria-label={t('sessions.calendar.today')}
                  >
                    Today
                  </span>
                )}
              </div>
            </div>

            <div className="mt-3 space-y-2">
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
                  <span className="text-xs font-semibold text-action-accent">
                    {formatTime(session.startTime)}
                  </span>
                  <div className="mt-1 truncate text-sm font-medium text-fg-primary">
                    {session.memberName}
                  </div>
                  <div className="mt-1 truncate text-xs text-fg-muted">
                    {session.roomName ?? t('sessions.calendar.noRoom')}
                  </div>
                  <div className="mt-2">
                    <Badge status={session.status} domain="session" />
                  </div>
                </Button>
              ))}

              {daySessions.length === 0 && (
                <p className="py-6 text-center text-xs text-fg-muted">
                  {t('sessions.calendar.noSession')}
                </p>
              )}
            </div>
          </section>
        )
      })}
    </div>
  )
}

export default function TrainerSessionsPage() {
  const { t } = useTranslation('trainer')

  // ── Calendar ──────────────────────────────────────────────────────────────
  const [anchor, setAnchor] = useState(() => new Date())
  const [calView, setCalView] = useState<'week' | 'day'>('week')
  const todayStr = todayInput()

  const calRange = useMemo(() => {
    const from =
      calView === 'week'
        ? startOfWeekVN(anchor)
        : new Date(`${toDateInput(anchor)}T00:00:00+07:00`)
    const to = new Date(from)
    to.setDate(to.getDate() + (calView === 'week' ? 7 : 1))
    return { from, to }
  }, [anchor, calView])

  const {
    data: calQueryResult,
    isLoading: calLoading,
    error: calQueryError,
    refetch: calReload,
  } = useTrainerSessionsQuery({
    from: calRange.from.toISOString(),
    to: calRange.to.toISOString(),
    pageSize: 100,
    sort: 'start_time:asc',
  })
  const calError = calQueryError ? getApiError(calQueryError, 'Không thể tải lịch dạy.') : null

  const calDays = useMemo(
    () =>
      Array.from({ length: calView === 'week' ? 7 : 1 }, (_, i) => {
        const d = new Date(calRange.from)
        d.setDate(d.getDate() + i)
        return d
      }),
    [calRange.from, calView],
  )

  const sessionsByDay = useMemo(() => {
    const list = calQueryResult?.data ?? []
    const map = new Map<string, typeof list>()
    for (const s of list) {
      const key = toDateInput(s.startTime)
      const existing = map.get(key)
      if (existing) existing.push(s)
      else map.set(key, [s])
    }
    return map
  }, [calQueryResult?.data])

  function moveCalendar(direction: number) {
    const next = new Date(anchor)
    next.setDate(next.getDate() + direction * (calView === 'week' ? 7 : 1))
    setAnchor(next)
  }

  // ── List ──────────────────────────────────────────────────────────────────
  const [openedId, setOpenedId] = useState<string | null>(null)
  const [listPage, setListPage] = useState(1)
  const [listMemberId, setListMemberId] = useState('')
  const [listRoomId, setListRoomId] = useState('')
  const [listStatus, setListStatus] = useState('')
  const [listFrom, setListFrom] = useState('')
  const [listTo, setListTo] = useState('')
  const [rooms, setRooms] = useState<GymRoom[]>([])
  const { data: studentsResponse } = useTrainerStudentsQuery({ pageSize: 100 })
  const students = studentsResponse?.data ?? []

  useEffect(() => {
    facilityService
      .listRooms()
      .then(setRooms)
      .catch(() => setRooms([]))
  }, [])

  function setListFilter<T>(setter: (v: T) => void) {
    return (v: T) => {
      setter(v)
      setListPage(1)
    }
  }

  const {
    data: listQueryResult,
    isLoading: listLoading,
    error: listQueryError,
    refetch: listReload,
  } = useTrainerSessionsQuery({
    page: listPage,
    pageSize: LIST_PAGE_SIZE,
    memberId: listMemberId || undefined,
    roomId: listRoomId || undefined,
    status: listStatus || undefined,
    from: listFrom ? startOfLocalDayIso(listFrom) : undefined,
    to: listTo ? endOfLocalDayIso(listTo) : undefined,
    sort: 'start_time:desc',
  })
  const listData = listQueryResult?.data ?? []
  const listTotal = listQueryResult?.total ?? 0
  const listError = listQueryError ? getApiError(listQueryError, 'Không thể tải lịch dạy.') : null

  const listTotalPages = Math.max(1, Math.ceil(listTotal / LIST_PAGE_SIZE))

  return (
    <Page>
      <PageHeader
        eyebrow={t('sessions.calendar.eyebrow')}
        title={t('sessions.calendar.title')}
        description={t('sessions.calendar.description')}
        actions={
          <ButtonLink variant="primary" to="/trainer/sessions/create">
            <CalendarPlus size={16} /> {t('sessions.calendar.createSession')}
          </ButtonLink>
        }
      />

      {/* Calendar toolbar */}
      <div className="rogym-card rogym-card--compact flex flex-col gap-2 p-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <Button
              variant="icon"
              onClick={() => moveCalendar(-1)}
              aria-label={t('sessions.calendar.prevPeriod')}
            >
              <ChevronLeft size={18} />
            </Button>
            <Button
              variant="outline-white"
              className="px-3 py-1.5 text-sm"
              onClick={() => setAnchor(new Date())}
            >
              {t('sessions.calendar.today')}
            </Button>
            <Button
              variant="icon"
              onClick={() => moveCalendar(1)}
              aria-label={t('sessions.calendar.nextPeriod')}
            >
              <ChevronRight size={18} />
            </Button>
          </div>
          <div className="flex rounded-full bg-surface-sunken border border-line-subtle p-0.5 self-start sm:self-auto">
            <Button
              variant="plain"
              type="button"
              onClick={() => setCalView('day')}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors duration-150 sm:px-4 sm:py-1.5 sm:text-sm ${
                calView === 'day'
                  ? 'bg-action-primary text-action-primary-fg font-semibold'
                  : 'text-fg-secondary hover:text-fg-primary'
              }`}
            >
              {t('sessions.calendar.dayView')}
            </Button>
            <Button
              variant="plain"
              type="button"
              onClick={() => setCalView('week')}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors duration-150 sm:px-4 sm:py-1.5 sm:text-sm ${
                calView === 'week'
                  ? 'bg-action-primary text-action-primary-fg font-semibold'
                  : 'text-fg-secondary hover:text-fg-primary'
              }`}
            >
              {t('sessions.calendar.weekView')}
            </Button>
          </div>
        </div>
        <span className="text-sm font-semibold text-fg-primary">
          {formatDate(calRange.from)}
          {calView === 'week'
            ? ` – ${formatDate(new Date(calRange.to.getTime() - 1))}`
            : ''}
        </span>
      </div>

      {/* Calendar grid */}
      <CalendarGridView
        loading={calLoading}
        error={calError}
        onRetry={calReload}
        days={calDays}
        view={calView}
        todayStr={todayStr}
        sessionsByDay={sessionsByDay}
        onSelectSession={setOpenedId}
      />

      {/* List section */}
      <section className="rogym-card rogym-card--compact p-5 space-y-4">
        <h2 className="text-base font-bold text-fg-primary">{t('sessions.calendar.list.title')}</h2>

        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
          <StudentCombobox
            students={students}
            value={listMemberId}
            onChange={setListFilter(setListMemberId)}
          />
          <Select
            id="trainer-sessions-room-filter"
            ariaLabel={t('sessions.calendar.list.allRooms')}
            value={listRoomId}
            onValueChange={setListFilter(setListRoomId)}
            options={[
              { value: '', label: t('sessions.calendar.list.allRooms') },
              ...rooms.map((room) => ({
                value: room.roomId,
                label: `${room.roomCode} - ${room.name}`,
              })),
            ]}
          />
          <Select
            id="trainer-sessions-status-filter"
            ariaLabel={t('sessions.calendar.list.allStatuses')}
            value={listStatus}
            onValueChange={setListFilter(setListStatus)}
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
            value={listFrom}
            onChange={setListFilter(setListFrom)}
          />
          <DatePickerInput
            aria-label={t('sessions.calendar.list.toDate')}
            value={listTo}
            onChange={setListFilter(setListTo)}
          />
        </div>

        {listLoading ? (
          <PageSkeleton rows={3} />
        ) : listError ? (
          <PageErrorState message={listError} onRetry={listReload} />
        ) : listData.length === 0 ? (
          <PageEmptyState
            title={t('sessions.calendar.list.noSessions')}
            description={t('sessions.calendar.list.noSessionsDesc')}
          />
        ) : (
          <>
            <TableContainer className="hidden overflow-hidden rounded-2xl border border-line-accent-subtle md:block" bordered={false}>
              <Table className="w-full border-collapse text-left text-sm">
                <TableHeader className="bg-surface-elevated text-xs uppercase tracking-wider text-fg-dim">
                  <TableRow>
                    <TableHead className="px-5 py-4">{t('sessions.calendar.list.colTime')}</TableHead>
                    <TableHead className="px-5 py-4">{t('sessions.calendar.list.colStudent')}</TableHead>
                    <TableHead className="px-5 py-4">{t('sessions.calendar.list.colRoom')}</TableHead>
                    <TableHead className="px-5 py-4">{t('sessions.calendar.list.colStatus')}</TableHead>
                    <TableHead className="px-5 py-4 text-right">{t('sessions.calendar.list.colAction')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {listData.map((session) => (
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
                        <Button
                          variant="text-accent"
                          onClick={() => setOpenedId(session.sessionId)}
                        >
                          {t('sessions.calendar.list.detail')}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>

            <div className="grid gap-4 md:hidden">
              {listData.map((session) => (
                <Button
                  variant="plain"
                  key={session.sessionId}
                  type="button"
                  onClick={() => setOpenedId(session.sessionId)}
                  className="rogym-card rogym-card--compact w-full p-5 text-left"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="font-semibold text-fg-primary">{session.memberName}</div>
                      <div className="mt-1 text-sm text-fg-secondary">
                        {formatDateTime(session.startTime)}
                      </div>
                    </div>
                    <Badge status={session.status} domain="session" />
                  </div>
                  <div className="mt-4 flex items-center gap-2 text-sm text-fg-dim">
                    <MapPin size={15} /> {session.roomName ?? t('sessions.calendar.noRoom')}
                  </div>
                </Button>
              ))}
            </div>
          </>
        )}

        {listTotalPages > 1 && (
          <div className="flex items-center justify-center gap-3">
            <Button
              variant="outline-white"
              className="px-2"
              disabled={listPage <= 1}
              onClick={() => setListPage((p) => p - 1)}
              aria-label={t('sessions.calendar.list.prevPage')}
            >
              <ChevronLeft size={18} />
            </Button>
            <span className="text-sm text-fg-secondary">
              {t('sessions.calendar.list.page', { current: listPage, total: listTotalPages })}
            </span>
            <Button
              variant="outline-white"
              className="px-2"
              disabled={listPage >= listTotalPages}
              onClick={() => setListPage((p) => p + 1)}
              aria-label={t('sessions.calendar.list.nextPage')}
            >
              <ChevronRight size={18} />
            </Button>
          </div>
        )}
      </section>

      {openedId && (
        <SessionDetailModal
          sessionId={openedId}
          onClose={() => setOpenedId(null)}
          onUpdate={() => {
            void calReload()
            void listReload()
          }}
        />
      )}
    </Page>
  )
}
