import { useCallback, useMemo, useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { queryKeys } from '@/lib/query-keys'
import { memberService } from '@/services/member.service'
import { trainingSessionService } from '@/services/training-session.service'
import type { TrainingSession } from '@/types/training-session'
import { todayInput } from '@/utils/date'
import { getApiError } from '@/lib/api-error'
import { toast } from '@/lib/toast'
import type { SessionStatusUpdate } from './TodaySessionRow'

const LOCAL_DAY_FORMATTER = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Ho_Chi_Minh',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

function formatLocalDay(value: string): string {
  return LOCAL_DAY_FORMATTER.format(new Date(value))
}

export function useTrainerDashboard() {
  const { t } = useTranslation('trainer')
  const queryClient = useQueryClient()
  const [openedSessionId, setOpenedSessionId] = useState<string | null>(null)
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null)

  const sessionParams = useMemo(() => {
    const now = new Date()
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString()
    const nextWeek = new Date(Date.now() + 7 * 86400000).toISOString()
    return {
      from: monthStart,
      to: nextWeek,
      pageSize: 100,
      sort: 'start_time:asc',
    }
  }, [])

  const studentsQuery = useQuery({
    queryKey: queryKeys.members.list({ pageSize: 100 }),
    queryFn: () => memberService.list({ pageSize: 100 }),
  })

  const sessionsQuery = useQuery({
    queryKey: queryKeys.sessions.list(sessionParams),
    queryFn: () => trainingSessionService.getSessions(sessionParams),
  })

  const students = useMemo(() => studentsQuery.data?.data ?? [], [studentsQuery.data?.data])
  const sessions = useMemo(() => sessionsQuery.data?.data ?? [], [sessionsQuery.data?.data])
  const loading = studentsQuery.isLoading || sessionsQuery.isLoading
  let error: string | null = null
  if (studentsQuery.error) {
    error = getApiError(studentsQuery.error, t('dashboard.error.loadFailed'))
  } else if (sessionsQuery.error) {
    error = getApiError(sessionsQuery.error, t('dashboard.error.loadFailed'))
  }

  const updateStatusMutation = useMutation({
    mutationFn: ({ sessionId, status }: { sessionId: string; status: SessionStatusUpdate }) =>
      trainingSessionService.updateSessionStatus(sessionId, status),
    onMutate: ({ sessionId }) => {
      setActionLoadingId(sessionId)
    },
    onSuccess: (_, variables) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.sessions.all })
      toast.success(
        variables.status === 'completed'
          ? t('dashboard.success.completed', { defaultValue: 'Đã hoàn thành buổi tập' })
          : t('dashboard.success.started', { defaultValue: 'Đã bắt đầu buổi tập' })
      )
    },
    onError: (err) => {
      toast.error(getApiError(err, t('dashboard.error.updateStatus')))
    },
    onSettled: () => {
      setActionLoadingId(null)
    },
  })

  const {
    todaySessions,
    completedThisMonth,
    upcoming,
    groupedUpcoming,
    expiringStudents,
    visibleExpiringStudents,
  } = useMemo(() => {
    const today = todayInput()
    const now = Date.now()
    const nextTodaySessions: TrainingSession[] = []
    const nextUpcoming: TrainingSession[] = []
    let nextCompletedThisMonth = 0

    for (const session of sessions) {
      if (formatLocalDay(session.startTime) === today) nextTodaySessions.push(session)
      if (session.status === 'completed') nextCompletedThisMonth += 1
      if (session.status === 'scheduled' && new Date(session.startTime).getTime() > now) {
        nextUpcoming.push(session)
      }
    }

    nextUpcoming.sort(
      (a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
    )

    const groupedUpcoming: { date: string; sessions: TrainingSession[] }[] = []
    const seen = new Map<string, TrainingSession[]>()
    for (const s of nextUpcoming.slice(0, 10)) {
      const day = LOCAL_DAY_FORMATTER.format(new Date(s.startTime))
      if (!seen.has(day)) {
        const arr: TrainingSession[] = []
        seen.set(day, arr)
        groupedUpcoming.push({ date: day, sessions: arr })
      }
      seen.get(day)!.push(s)
    }

    const nextExpiringStudents = students
      .filter((student) => {
        const endDate = student.activeSubscription?.endDate
        if (!endDate) return false
        const days = (new Date(endDate).getTime() - now) / 86400000
        return days >= 0 && days <= 14
      })
      .sort(
        (a, b) =>
          new Date(a.activeSubscription!.endDate).getTime() -
          new Date(b.activeSubscription!.endDate).getTime()
      )

    return {
      todaySessions: nextTodaySessions,
      completedThisMonth: nextCompletedThisMonth,
      upcoming: nextUpcoming,
      groupedUpcoming,
      expiringStudents: nextExpiringStudents,
      visibleExpiringStudents: nextExpiringStudents.slice(0, 6),
    }
  }, [sessions, students])

  const handleOpenSession = useCallback((sessionId: string) => setOpenedSessionId(sessionId), [])
  const handleCloseSession = useCallback(() => setOpenedSessionId(null), [])
  const handleSessionUpdated = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: queryKeys.sessions.all })
  }, [queryClient])

  const handleUpdateStatus = useCallback(
    (sessionId: string, status: SessionStatusUpdate) => {
      updateStatusMutation.mutate({ sessionId, status })
    },
    [updateStatusMutation]
  )

  return {
    t,
    students,
    loading,
    error,
    actionLoadingId,
    openedSessionId,
    todaySessions,
    completedThisMonth,
    upcoming,
    groupedUpcoming,
    expiringStudents,
    visibleExpiringStudents,
    handleOpenSession,
    handleCloseSession,
    handleSessionUpdated,
    handleUpdateStatus,
  }
}
