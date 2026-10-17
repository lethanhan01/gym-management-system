import { Fragment, useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowLeft, CheckCircle2, Clock, Maximize2, Pause, Play, RotateCcw } from 'lucide-react'
import {
  Alert,
  Button,
  Card,
  Modal,
  Page,
  PageErrorState,
  PageHeader,
  PageSkeleton,
} from '@/components/ui'
import { getApiError } from '@/lib/api-error'
import workoutService, { type WorkoutAssignmentSummary, type WorkoutPlanDay } from '@/services/workout.service'
import { trainingSessionService } from '@/services/training-session.service'
import { useAuthStore } from '@/stores/authStore'
import { useWorkoutSessionControlStore } from '@/stores/workoutSessionControlStore'
import { WorkoutFocusModal } from './create-session/WorkoutFocusModal'
import {
  clearSessionDraft, clearSessionRuntime, loadSessionDraft, loadSessionRuntime, saveSessionRuntime,
  type SessionTimerRuntime,
} from './create-session/sessionDraft'
import { makeSessionDayConfig } from './create-session/sessionTargets'
import { buildSessionTimeline, createCompletionKey, formatTimer, type TimerSegment } from './create-session/sessionTimer'
import type { SessionDayConfig } from './create-session/types'

type LoadedSession = {
  assignment: WorkoutAssignmentSummary
  day: WorkoutPlanDay
  planName: string
  config: SessionDayConfig
}

type TimerStatus = 'idle' | 'running' | 'paused' | 'saving' | 'completed' | 'save-error'

function isPositiveId(value: string | null | undefined) {
  return !!value && /^[1-9]\d*$/.test(value)
}

function toOptionalNumber(value: string) {
  if (value.trim() === '') return undefined
  const number = Number(value)
  return Number.isFinite(number) && number >= 0 ? number : undefined
}

function reduceRunningRuntime(runtime: SessionTimerRuntime, now: number, deadline: number) {
  let segmentIndex = runtime.segmentIndex
  let segmentDeadline = deadline
  while (segmentIndex < runtime.segments.length && now >= segmentDeadline) {
    segmentIndex += 1
    if (segmentIndex < runtime.segments.length) segmentDeadline += runtime.segments[segmentIndex].durationSec * 1000
  }
  if (segmentIndex >= runtime.segments.length) {
    return { runtime: { ...runtime, segmentIndex, segmentRemainingSec: 0, totalRemainingSec: 0 }, deadline: segmentDeadline, complete: true }
  }
  const segmentRemainingSec = Math.max(0, Math.ceil((segmentDeadline - now) / 1000))
  const followingSeconds = runtime.segments.slice(segmentIndex + 1).reduce((sum, segment) => sum + segment.durationSec, 0)
  return {
    runtime: { ...runtime, segmentIndex, segmentRemainingSec, totalRemainingSec: segmentRemainingSec + followingSeconds },
    deadline: segmentDeadline,
    complete: false,
  }
}

function RestBreak({ segment, active, completed }: Readonly<{ segment: TimerSegment; active: boolean; completed: boolean }>) {
  const { t } = useTranslation('member')
  const label = t('workout.createSession.restBreak', { seconds: segment.durationSec })
  return (
    <div className={`my-3 rounded-lg px-3 py-2 ${active ? 'bg-status-warning-subtle ring-1 ring-status-warning-border/50' : 'bg-bg-elevated/40'} ${completed ? 'opacity-55' : ''}`} aria-label={label}>
      <div className="flex items-center justify-between text-xs text-fg-muted">
        <span>{label}</span>
        <Clock size={13} aria-hidden="true" />
      </div>
    </div>
  )
}

export default function CreateWorkoutDaySessionPage() {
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
  const queryIsValid = isPositiveId(planDayId) && isPositiveId(assignmentId)
    && (requestedSessionId === null || sessionId !== null)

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

  const persistRuntime = useCallback((next: SessionTimerRuntime) => {
    runtimeRef.current = next
    setRuntime(next)
    if (loaded && memberId) saveSessionRuntime(memberId, loaded.day, loaded.assignment, sessionId, next)
  }, [loaded, memberId, sessionId])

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
      const nextLoaded = { assignment, day, planName: plan.name, config: restored?.config ?? makeSessionDayConfig(day, loadSessionDraft(memberId, day, assignment, sessionId)) }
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

  const saveLog = useCallback(async (source: SessionTimerRuntime) => {
    if (!loaded || !memberId) return
    const exercises = [...(loaded.day.exercises ?? [])].sort((a, b) => a.orderIndex - b.orderIndex)
    const sets = exercises.flatMap((exercise) => (source.config[exercise.planExerciseId]?.sets ?? []).map((set, index) => ({
      planExerciseId: Number(exercise.planExerciseId),
      setNumber: index + 1,
      actualReps: toOptionalNumber(set.actualReps),
      actualWeightKg: toOptionalNumber(set.actualWeightKg),
      actualDurationSec: toOptionalNumber(set.actualDurationSec),
      completed: true,
    })))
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
  }, [loaded, memberId, persistRuntime, sessionId, t])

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

  const handleTimelineComplete = useCallback((completedRuntime: SessionTimerRuntime) => {
    deadlineRef.current = null
    void saveLog(completedRuntime)
  }, [saveLog])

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

  if (loading) return <Page><PageSkeleton rows={5} /></Page>
  if (error || !loaded) {
    return <Page><PageErrorState message={error ?? t('workout.createSession.invalidDayLink')} onRetry={load} /></Page>
  }
  const exercises = [...(loaded.day.exercises ?? [])].sort((a, b) => a.orderIndex - b.orderIndex)
  const activeSegment = runtime?.segments[runtime.segmentIndex]

  if (status === 'completed') {
    return (
      <Page>
        <Card as="article" variant="compact" className="flex min-h-[300px] flex-col items-center justify-center gap-4 p-8 text-center">
          <CheckCircle2 size={48} className="text-status-success-fg" />
          <h2 className="text-xl font-bold text-fg-primary">{t('workout.createSession.completedTitle')}</h2>
          <p className="text-sm text-fg-secondary">{t('workout.createSession.completedDesc')}</p>
          <div className="flex gap-3">
            <Button variant="secondary" onClick={() => navigate('/member/workout/plan')}>
              {t('workout.createSession.buttonGoToPlan')}
            </Button>
            <Button variant="primary" onClick={() => navigate('/member/workout/history')}>
              {t('workout.createSession.buttonViewHistory')}
            </Button>
          </div>
        </Card>
      </Page>
    )
  }

  return (
    <Page>
      <PageHeader eyebrow={loaded.planName} title={loaded.day.name} description={t('workout.session.descriptionDay', { day: loaded.day.dayNumber, count: exercises.length })} />
      <Button
        variant="secondary"
        size="sm"
        className="mb-5"
        onClick={() => requestLeave('/member/workout/create-session')}
        leftIcon={<ArrowLeft size={15} />}
      >
        {t('workout.createSession.buttonBackToDays')}
      </Button>
      {runtime && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-action-accent/20 bg-action-accent/10 px-5 py-4">
          <div>
            <p className="text-xs uppercase tracking-wider text-fg-muted">{t('workout.createSession.timeRemaining')}</p>
            <p className="mt-1 text-3xl font-bold tabular-nums text-fg-primary" aria-live="polite">{formatTimer(runtime.totalRemainingSec)}</p>
          </div>
          <Button
            variant="primary"
            size="sm"
            onClick={() => setIsFocusModalOpen(true)}
            leftIcon={<Maximize2 size={15} />}
          >
            {t('workout.createSession.focusOpenModal')}
          </Button>
        </div>
      )}
      <main className="space-y-4 pb-20 md:pb-6">
        {exercises.map((exercise, exerciseIndex) => {
          const cardio = exercise.exercise?.bodyPart?.name?.trim().toLowerCase() === 'cardio'
          const config = (runtime?.config ?? loaded.config)[exercise.planExerciseId]
          const sets = config?.sets ?? []
          return (
            <Card as="article" key={exercise.planExerciseId} ref={(node) => { if (node) cardRefs.current.set(exercise.planExerciseId, node); else cardRefs.current.delete(exercise.planExerciseId) }} className="bg-bg-surface border border-action-accent/10 rounded-2xl overflow-hidden" variant="compact" padding="none">
              <div className="flex items-center gap-3 px-4 py-3 border-b border-border-subtle/50"><div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold bg-action-accent/10 text-action-accent">{exerciseIndex + 1}</div><div className="min-w-0 flex-1"><p className="text-sm font-semibold text-fg-primary">{exercise.exercise?.name ?? t('workout.session.defaultExerciseName')}</p><p className="text-xs text-fg-muted">{t('workout.createSession.configuredSets', { count: sets.length })}</p></div></div>
              <div className="p-4"><div className="mb-2 grid grid-cols-[40px_1fr_1fr] gap-2 text-xs font-medium uppercase text-fg-muted"><span>Set</span><span>{cardio ? t('workout.createSession.unitSeconds') : 'Reps'}</span><span>Kg</span></div><div className="space-y-2">
                {sets.map((set, setIndex) => {
                  const setSegmentIndex = runtime?.segments.findIndex((segment) => segment.kind === 'set' && segment.planExerciseId === exercise.planExerciseId && segment.setIndex === setIndex) ?? -1
                  const isActive = activeSegment?.kind === 'set' && activeSegment.planExerciseId === exercise.planExerciseId && activeSegment.setIndex === setIndex
                  const isCompleted = runtime !== null && setSegmentIndex >= 0 && setSegmentIndex < runtime.segmentIndex
                  const nextSegment = runtime?.segments[setSegmentIndex + 1]
                  const upcomingConfig = setIndex < sets.length - 1
                    ? config
                    : (runtime?.config ?? loaded.config)[exercises[exerciseIndex + 1]?.planExerciseId]
                  const initialRest = setIndex < sets.length - 1 || exerciseIndex < exercises.length - 1
                    ? Math.max(0, upcomingConfig?.restSeconds ?? 0)
                    : 0
                  let displayRest: typeof nextSegment | undefined
                  if (nextSegment?.kind === 'rest') {
                    displayRest = nextSegment
                  } else if (!runtime && initialRest > 0) {
                    displayRest = {
                      kind: 'rest' as const,
                      durationSec: initialRest,
                      planExerciseId: exercise.planExerciseId,
                      setIndex,
                    }
                  }
                  const isRestAfter = !!displayRest
                  const restActive = isRestAfter && runtime?.segmentIndex === setSegmentIndex + 1
                  const restCompleted = isRestAfter && (runtime?.segmentIndex ?? -1) > setSegmentIndex + 1
                  return (
                    <Fragment key={`${exercise.planExerciseId}-set-${setIndex + 1}`}>
                      <div
                        className={`grid grid-cols-[40px_1fr_1fr] items-center gap-2 rounded-lg p-2 text-sm ${
                          isActive ? 'bg-action-accent/15 ring-1 ring-action-accent/30' : 'bg-bg-elevated/30'
                        } ${isCompleted ? 'opacity-55' : ''}`}
                      >
                        <span className="text-fg-muted font-medium">{setIndex + 1}</span>
                        <span className="text-fg-primary">{cardio ? set.actualDurationSec : set.actualReps || '—'}</span>
                        <span className="text-fg-primary">{set.actualWeightKg || '—'}</span>
                      </div>
                      {isRestAfter && displayRest && (
                        <RestBreak
                          segment={displayRest}
                          active={!!restActive}
                          completed={!!restCompleted}
                        />
                      )}
                    </Fragment>
                  )
                })}
              </div></div>
            </Card>
          )
        })}
        {submitError && <Alert tone="danger" description={submitError} className="pt-2 text-center" />}
        <div className="hidden md:flex items-center justify-end gap-3 pt-2">
          {status === 'idle' && (
            <Button variant="primary" onClick={startTimer} leftIcon={<Play size={15} />}>
              {t('workout.createSession.buttonStartWorkout')}
            </Button>
          )}
          {status === 'running' && (
            <Button variant="primary" onClick={pauseTimer} leftIcon={<Pause size={15} />}>
              {t('workout.createSession.buttonStopWorkout')}
            </Button>
          )}
          {status === 'paused' && (
            <Button variant="primary" onClick={resumeTimer} leftIcon={<Play size={15} />}>
              {t('workout.createSession.buttonResumeWorkout')}
            </Button>
          )}
          {status === 'saving' && (
            <Button variant="primary" disabled loading>
              {t('workout.createSession.buttonSaving')}
            </Button>
          )}
          {status === 'save-error' && (
            <Button
              variant="primary"
              onClick={() => runtimeRef.current && void saveLog(runtimeRef.current)}
              leftIcon={<RotateCcw size={15} />}
            >
              {t('workout.createSession.buttonRetrySave')}
            </Button>
          )}
        </div>
      </main>
      <WorkoutFocusModal
        open={isFocusModalOpen}
        onClose={handleCloseFocusModal}
        runtime={runtime}
        status={status}
        day={loaded.day}
        onPause={pauseTimer}
        onResume={resumeTimer}
        onSkipRest={skipRest}
        celebrationSeconds={celebrationSeconds}
      />
      <Modal
        open={leaveTarget !== null}
        title={t('workout.createSession.leaveTimerTitle')}
        onClose={() => setLeaveTarget(null)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setLeaveTarget(null)}>
              {t('workout.createSession.buttonContinueWorkout')}
            </Button>
            <Button variant="primary" onClick={confirmLeave}>
              {t('workout.createSession.buttonStopAndLeave')}
            </Button>
          </>
        }
      >
        <p className="text-sm text-fg-secondary">{t('workout.createSession.leaveTimerDescription')}</p>
      </Modal>
    </Page>
  )
}
