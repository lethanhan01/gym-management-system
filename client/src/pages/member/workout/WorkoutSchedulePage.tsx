import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { CalendarPlus } from 'lucide-react'
import { trainingSessionService } from '@/services/training-session.service'
import type { TrainingSession, TrainingSessionDetail } from '@/types/training-session'
import { getApiError } from '@/lib/api-error'
import { Button } from '@/components/ui/actions'
import { Page, PageErrorState, PageHeader, PageSkeleton } from '@/components/ui/layout'
import { BookPtSessionModal } from './BookPtSessionModal'
import { CancelPtBookingModal } from './CancelPtBookingModal'
import { CalendarView } from './workout-schedule-calendar'
import { SessionDetailModal } from './workout-schedule-modal'
import { SessionSidebar } from './workout-schedule-sidebar'
import { getDeepLinkSessionId } from './workout-schedule-utils'

export default function WorkoutSchedulePage() {
  const { t } = useTranslation('member')
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const deepLinkSessionId = getDeepLinkSessionId(searchParams)
  const [upcoming, setUpcoming] = useState<TrainingSession[]>([])
  const [past, setPast] = useState<TrainingSession[]>([])
  const [all, setAll] = useState<TrainingSession[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null)
  const [sessionDetail, setSessionDetail] = useState<TrainingSessionDetail | null>(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const [detailError, setDetailError] = useState<string | null>(null)

  const [bookModalOpen, setBookModalOpen] = useState(false)
  const [sessionToCancel, setSessionToCancel] = useState<TrainingSession | null>(null)

  const loadSessions = useCallback(() => {
    setLoading(true)
    setError(null)
    const now = new Date()
    Promise.all([
      trainingSessionService.getSessions({ status: 'scheduled', pageSize: 50, sort: 'start_time:asc' }),
      trainingSessionService.getSessions({ status: 'in_progress', pageSize: 20, sort: 'start_time:asc' }),
      trainingSessionService.getSessions({ status: 'completed', pageSize: 30, sort: 'start_time:desc' }),
    ])
      .then(([scheduledRes, inProgressRes, doneRes]) => {
        const activeSessions = [...inProgressRes.data, ...scheduledRes.data].sort(
          (a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime(),
        )
        const upcomingSessions = activeSessions
          .filter((session) => new Date(session.startTime).getTime() > now.getTime())
          .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime())
        setUpcoming(upcomingSessions)
        setPast(doneRes.data)
        setAll([...activeSessions, ...doneRes.data])
      })
      .catch((err) => setError(getApiError(err, t('workout.schedule.errorLoad'))))
      .finally(() => setLoading(false))
  }, [t])

  useEffect(() => {
    loadSessions()
  }, [loadSessions])

  useEffect(() => {
    if (deepLinkSessionId && selectedSessionId !== deepLinkSessionId) {
      setSelectedSessionId(deepLinkSessionId)
    }
  }, [deepLinkSessionId, selectedSessionId])

  useEffect(() => {
    if (searchParams.get('book') === '1') {
      setBookModalOpen(true)
    }
  }, [searchParams])

  const handleCloseBookModal = useCallback(() => {
    setBookModalOpen(false)
    if (!searchParams.has('book')) return

    const next = new URLSearchParams(searchParams)
    next.delete('book')
    setSearchParams(next, { replace: true })
  }, [searchParams, setSearchParams])

  useEffect(() => {
    if (!selectedSessionId) {
      setSessionDetail(null)
      setDetailError(null)
      setDetailLoading(false)
      return
    }

    let active = true
    setDetailLoading(true)
    setDetailError(null)
    trainingSessionService
      .getSession(selectedSessionId)
      .then((session) => {
        if (active) setSessionDetail(session)
      })
      .catch((err) => {
        if (active) setDetailError(getApiError(err, t('workout.schedule.errorLoad')))
      })
      .finally(() => {
        if (active) setDetailLoading(false)
      })

    return () => {
      active = false
    }
  }, [selectedSessionId, t])

  const handleSelectSession = useCallback((session: TrainingSession) => {
    setSelectedSessionId(session.sessionId)
  }, [])

  const handleCloseSession = useCallback(() => {
    setSelectedSessionId(null)
    if (!searchParams.has('sessionId')) return

    const next = new URLSearchParams(searchParams)
    next.delete('sessionId')
    setSearchParams(next, { replace: true })
  }, [searchParams, setSearchParams])

  const handleStartSession = useCallback(
    (sessionId: string) => {
      navigate(`/member/workout/create-session?sessionId=${sessionId}`)
    },
    [navigate],
  )

  if (loading)
    return (
      <Page>
        <PageHeader eyebrow={t('workout.schedule.eyebrow')} title={t('workout.schedule.pageTitle')} />
        <PageSkeleton rows={5} />
      </Page>
    )

  if (error)
    return (
      <Page>
        <PageHeader eyebrow={t('workout.schedule.eyebrow')} title={t('workout.schedule.pageTitle')} />
        <PageErrorState message={error} onRetry={loadSessions} />
      </Page>
    )

  return (
    <Page>
      <PageHeader
        eyebrow={t('workout.schedule.eyebrow')}
        title={t('workout.schedule.pageTitle')}
        description={t('workout.schedule.description')}
        actions={
          <Button
            variant="primary"
            onClick={() => setBookModalOpen(true)}
            leftIcon={<CalendarPlus size={16} />}
          >
            {t('workout.schedule.booking.btnBook')}
          </Button>
        }
      />
      <main className="grid gap-5 lg:grid-cols-[65fr_35fr]">
        <CalendarView sessions={all} onSelect={handleSelectSession} />
        <SessionSidebar upcoming={upcoming} past={past} onSelect={handleSelectSession} />
      </main>
      {selectedSessionId && (
        <SessionDetailModal
          session={sessionDetail}
          loading={detailLoading}
          error={detailError}
          onClose={handleCloseSession}
          onStart={handleStartSession}
          onCancel={(session) => setSessionToCancel(session)}
        />
      )}
      <BookPtSessionModal
        open={bookModalOpen}
        onClose={handleCloseBookModal}
        onSuccess={() => {
          handleCloseBookModal()
          loadSessions()
        }}
        scheduledCount={upcoming.length}
      />
      <CancelPtBookingModal
        open={!!sessionToCancel}
        session={sessionToCancel}
        onClose={() => setSessionToCancel(null)}
        onSuccess={() => {
          setSelectedSessionId(null)
          loadSessions()
        }}
      />
    </Page>
  )
}
