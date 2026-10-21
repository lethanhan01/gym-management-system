import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { getApiError } from '@/lib/api-error'
import workoutService from '@/services/workout.service'
import { trainingSessionService } from '@/services/training-session.service'
import { useAuthStore } from '@/stores/authStore'
import { useWorkoutSessionControlStore } from '@/stores/workoutSessionControlStore'
import {
  clearSessionDraft,
  clearSessionRuntime,
  loadSessionDraft,
  loadSessionRuntime,
  saveSessionRuntime,
  type SessionTimerRuntime,
} from './sessionDraft'
import { makeSessionDayConfig } from './sessionTargets'
import {
  buildSessionTimeline,
  createCompletionKey,
} from './sessionTimer'
import {
  isPositiveId,
  reduceRunningRuntime,
  toOptionalNumber,
  type LoadedSession,
  type TimerStatus,
} from './sessionTimerUtils'

export function useCreateWorkoutDaySession() {
  const { t } = useTranslation('member')
  const navigate = useNavigate()
  const { planDayId } = useParams()
  const [searchParams] = useSearchParams()
  const user = useAuthStore((state) => state.user)
  const setControls = useWorkoutSessionControlStore((state) => state.setControls)
  const memberId = user?.memberId ? String(user.memberId) : null
  const assignmentId = searchParams.get('assignmentId')
  const requestedSessionId = searchParams.get('sessionId')
  const sessionId = isPositiveId(requestedSessionId) ? requestedSessionId : null
  const queryIsValid =
    isPositiveId(planDayId) && isPositiveId(assignmentId) && (requestedSessionId === null || sessionId !== null)

  const [loaded, setLoaded] = useState<LoadedSession | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [status, setStatus] = useState<TimerStatus>('idle')
  const [runtime, setRuntime] = useState<SessionTimerRuntime | null>(null)
  const [isFocusModalOpen, setIsFocusModalOpen] = useState(false)
  const [celebrationSeconds, setCelebrationSeconds] = useState<number | null>(null)
  const [leaveTarget, setLeaveTarget] = useState<string | null>(null)

  const runtimeRef = useRef<SessionTimerRuntime | null>(null)
  const deadlineRef = useRef<number | null>(null)
  const cardRefs = useRef(new Map<string, HTMLElement>())

  const persistRuntime = useCallback(
    (next: SessionTimerRuntime) => {
      runtimeRef.current = next
      setRuntime(next)
      if (loaded && memberId) saveSessionRuntime(memberId, loaded.day, loaded.assignment, sessionId, next)
    },
    [loaded, memberId, sessionId],
  )

  const load = useCallback(async () => {
    if (!queryIsValid || !memberId || !assignmentId || !planDayId) {
      setError(t('workout.createSession.invalidDayLink'))
      setLoading(false)
      return
    }
    setLoading(true)
    setError(null)
    try {
      const assignments = await workoutService.getAssignments(memberId)
      const assignment = assignments.find((item) => item.assignmentId === assignmentId && item.status === 'active')
      if (!assignment) {
        setError(t('workout.createSession.invalidDayLink'))
        return
      }
      if (sessionId) {
        const session = await trainingSessionService.getSession(sessionId)
        if (session.assignmentId !== assignmentId || session.planDayId !== planDayId) {
          setError(t('workout.createSession.invalidDayLink'))
          return
        }
      }
      const plan = await workoutService.getPlan(assignment.planId)
      const day = plan.days?.find((item) => item.planDayId === planDayId)
      if (!day) {
        setError(t('workout.createSession.invalidDayLink'))
        return
      }
      const restored = loadSessionRuntime(memberId, day, assignment, sessionId)
      const nextLoaded = {
        assignment,
        day,
        planName: plan.name,
        config: restored?.config ?? makeSessionDayConfig(day, loadSessionDraft(memberId, day, assignment, sessionId)),
      }
      setLoaded(nextLoaded)
      if (restored) {
        const recovered = restored.status === 'saving' ? { ...restored, status: 'save-error' as const } : restored
        runtimeRef.current = recovered
        setRuntime(recovered)
        setStatus(recovered.status)
        if (recovered.status === 'running') {
          deadlineRef.current = Date.now() + recovered.segmentRemainingSec * 1000
        }
      } else {
        runtimeRef.current = null
        setRuntime(null)
        setStatus('idle')
      }
    } catch (err: unknown) {
      setError(getApiError(err, t('workout.createSession.errorLoad')))
    } finally {
      setLoading(false)
    }
  }, [assignmentId, memberId, planDayId, queryIsValid, sessionId, t])

  useEffect(() => {
    void load()
  }, [load])

  const saveLog = useCallback(
    async (source: SessionTimerRuntime) => {
      if (!loaded || !memberId) return
      const exercises = [...(loaded.day.exercises ?? [])].sort((a, b) => a.orderIndex - b.orderIndex)
      const sets = exercises.flatMap((exercise) =>
        (source.config[exercise.planExerciseId]?.sets ?? []).map((set, index) => ({
          planExerciseId: Number(exercise.planExerciseId),
          setNumber: index + 1,
          actualReps: toOptionalNumber(set.actualReps),
          actualWeightKg: toOptionalNumber(set.actualWeightKg),
          actualDurationSec: toOptionalNumber(set.actualDurationSec),
          completed: true,
        })),
      )
      if (sets.length === 0) {
        setSubmitError(t('workout.createSession.emptyConfiguredSets'))
        setStatus('save-error')
        persistRuntime({ ...source, status: 'save-error' })
        return
      }
      const saving = { ...source, status: 'saving' as const, loggedAt: source.loggedAt ?? new Date().toISOString() }
      setStatus('saving')
      persistRuntime(saving)
      try {
        await workoutService.createLog({
          assignmentId: Number(loaded.assignment.assignmentId),
          planDayId: Number(loaded.day.planDayId),
          loggedAt: saving.loggedAt,
          durationMin: Math.ceil(source.segments.reduce((sum, segment) => sum + segment.durationSec, 0) / 60),
          clientCompletionKey: saving.completionKey,
          sets,
        })
        clearSessionDraft(memberId, loaded.day, loaded.assignment, sessionId)
        clearSessionRuntime(memberId, loaded.day, loaded.assignment, sessionId)
        runtimeRef.current = null
        setRuntime(null)
        setStatus('completed')
        setCelebrationSeconds(5)
        setIsFocusModalOpen(true)
      } catch (error_) {
        const failed = { ...saving, status: 'save-error' as const }
        setSubmitError(getApiError(error_, t('workout.createSession.errorSave')))
        setStatus('save-error')
        persistRuntime(failed)
      }
    },
    [loaded, memberId, persistRuntime, sessionId, t],
  )

  useEffect(() => {
    if (celebrationSeconds === null) return
    if (celebrationSeconds <= 0) {
      setIsFocusModalOpen(false)
      setCelebrationSeconds(null)
      return
    }
    const timer = window.setInterval(() => {
      setCelebrationSeconds((prev) => {
        if (prev === null || prev <= 1) {
          window.clearInterval(timer)
          setIsFocusModalOpen(false)
          return null
        }
        return prev - 1
      })
    }, 1000)

    return () => {
      window.clearInterval(timer)
    }
  }, [celebrationSeconds])

  const handleTimelineComplete = useCallback(
    (completedRuntime: SessionTimerRuntime) => {
      deadlineRef.current = null
      void saveLog(completedRuntime)
    },
    [saveLog],
  )

  useEffect(() => {
    if (status !== 'running') return
    const interval = window.setInterval(() => {
      const current = runtimeRef.current
      const deadline = deadlineRef.current
      if (!current || deadline === null) return
      const reduced = reduceRunningRuntime(current, Date.now(), deadline)
      if (reduced.complete) {
        window.clearInterval(interval)
        persistRuntime(reduced.runtime)
        handleTimelineComplete(reduced.runtime)
        return
      }
      deadlineRef.current = reduced.deadline
      persistRuntime(reduced.runtime)
    }, 250)

    return () => {
      window.clearInterval(interval)
    }
  }, [handleTimelineComplete, persistRuntime, status])

  const startTimer = useCallback(() => {
    if (!loaded) return
    const timeline = buildSessionTimeline(loaded.day, loaded.config)
    if (timeline.segments.length === 0) {
      setSubmitError(t('workout.createSession.emptyConfiguredSets'))
      return
    }
    const started: SessionTimerRuntime = {
      version: 1,
      status: 'running',
      segments: timeline.segments,
      config: timeline.config,
      segmentIndex: 0,
      segmentRemainingSec: timeline.segments[0].durationSec,
      totalRemainingSec: timeline.totalSeconds,
      completionKey: createCompletionKey(),
      loggedAt: null,
    }
    deadlineRef.current = Date.now() + started.segmentRemainingSec * 1000
    setSubmitError(null)
    setStatus('running')
    persistRuntime(started)
    setIsFocusModalOpen(true)
  }, [loaded, persistRuntime, t])

  const pauseTimer = useCallback(() => {
    const current = runtimeRef.current
    if (current?.status !== 'running') return
    deadlineRef.current = null
    setStatus('paused')
    persistRuntime({ ...current, status: 'paused' })
  }, [persistRuntime])

  const resumeTimer = useCallback(() => {
    const current = runtimeRef.current
    if (current?.status !== 'paused') return
    deadlineRef.current = Date.now() + current.segmentRemainingSec * 1000
    setStatus('running')
    persistRuntime({ ...current, status: 'running' })
  }, [persistRuntime])

  const retrySave = useCallback(() => {
    if (runtimeRef.current) void saveLog(runtimeRef.current)
  }, [saveLog])

  const handleCloseFocusModal = useCallback(() => {
    setIsFocusModalOpen(false)
    setCelebrationSeconds(null)
  }, [])

  const skipRest = useCallback(() => {
    const current = runtimeRef.current
    if (!current) return
    const activeSegment = current.segments[current.segmentIndex]
    if (activeSegment?.kind !== 'rest') return

    const nextIndex = current.segmentIndex + 1
    if (nextIndex >= current.segments.length) {
      const finished: SessionTimerRuntime = {
        ...current,
        segmentIndex: nextIndex,
        segmentRemainingSec: 0,
        totalRemainingSec: 0,
      }
      deadlineRef.current = null
      persistRuntime(finished)
      void saveLog(finished)
      return
    }

    const nextSegment = current.segments[nextIndex]
    const followingSeconds = current.segments
      .slice(nextIndex + 1)
      .reduce((sum, segment) => sum + segment.durationSec, 0)
    const nextTotalRemainingSec = nextSegment.durationSec + followingSeconds

    if (current.status === 'running') {
      deadlineRef.current = Date.now() + nextSegment.durationSec * 1000
    } else {
      deadlineRef.current = null
    }

    const updated: SessionTimerRuntime = {
      ...current,
      segmentIndex: nextIndex,
      segmentRemainingSec: nextSegment.durationSec,
      totalRemainingSec: nextTotalRemainingSec,
    }

    persistRuntime(updated)
  }, [persistRuntime, saveLog])

  useEffect(() => {
    if (!loaded) {
      setControls(null)
      return
    }
    setControls({
      status,
      startTimer,
      pauseTimer,
      resumeTimer,
      retrySave,
    })
    return () => {
      setControls(null)
    }
  }, [loaded, pauseTimer, resumeTimer, retrySave, setControls, startTimer, status])

  function requestLeave(target: string) {
    if (status === 'running') setLeaveTarget(target)
    else navigate(target)
  }

  function confirmLeave() {
    const target = leaveTarget
    pauseTimer()
    setLeaveTarget(null)
    if (target) navigate(target)
  }

  return {
    loaded,
    loading,
    error,
    submitError,
    status,
    runtime,
    runtimeRef,
    cardRefs,
    isFocusModalOpen,
    celebrationSeconds,
    leaveTarget,
    setLeaveTarget,
    load,
    navigate,
    t,
    startTimer,
    pauseTimer,
    resumeTimer,
    retrySave,
    handleCloseFocusModal,
    skipRest,
    requestLeave,
    confirmLeave,
    setIsFocusModalOpen,
  }
}
