import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/actions'
import { Alert } from '@/components/ui/feedback'
import { Box, Page, PageErrorState, PageHeader, PageSkeleton } from '@/components/ui/layout'
import workoutService from '@/services/workout.service'
import type { WorkoutAssignmentSummary, WorkoutPlan, WorkoutPlanDay, Exercise } from '@/types/workout'
import { useAuthStore } from '@/stores/authStore'
import { makeDefaultSets, type SetState } from './workout-session-helpers'
import {
  ExerciseInfoModal,
  WorkoutSessionDoneView,
  WorkoutSessionExercise,
  WorkoutSessionFinishBar,
} from './workout-session-subcomponents'

export default function WorkoutSessionPage() {
  const { t } = useTranslation('member')
  const { id: planDayId = '' } = useParams()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)
  const memberId = user?.memberId ? String(user.memberId) : undefined
  const requestedAssignmentId = searchParams.get('assignmentId')

  const [assignment, setAssignment] = useState<WorkoutAssignmentSummary | null>(null)
  const [plan, setPlan] = useState<WorkoutPlan | null>(null)
  const [day, setDay] = useState<WorkoutPlanDay | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(false)
  const [infoModalExercise, setInfoModalExercise] = useState<Exercise | null>(null)

  // sets[exerciseIdx][setIdx]
  const [sets, setSets] = useState<SetState[][]>([])

  const load = useCallback(async () => {
    if (!memberId || !planDayId) return
    setLoading(true)
    setError(null)
    try {
      const assignments = await workoutService.getAssignments({
        memberId,
        status: 'active',
        limit: requestedAssignmentId ? 10 : 1,
      })
      if (!assignments.length) {
        setError(t('workout.session.noActivePlan'))
        return
      }
      const active = requestedAssignmentId
        ? assignments.find((item) => item.assignmentId === requestedAssignmentId)
        : assignments[0]
      if (!active) {
        setError(t('workout.session.planNotActive'))
        return
      }
      setAssignment(active)
      const fullPlan = await workoutService.getPlan({ id: active.planId })
      setPlan(fullPlan)
      const found = fullPlan.days?.find((d) => d.planDayId === planDayId) ?? null
      setDay(found)
      if (found?.exercises) {
        setSets(
          [...found.exercises]
            .sort((a, b) => a.orderIndex - b.orderIndex)
            .map(makeDefaultSets)
        )
      }
    } catch (err: unknown) {
      if ((err as { response?: { status?: number } })?.response?.status !== 403)
        setError(t('workout.session.errorLoad'))
    } finally {
      setLoading(false)
    }
  }, [memberId, planDayId, requestedAssignmentId, t])

  useEffect(() => {
    void load()
  }, [load])

  const updateSet = useCallback(
    (
      exIdx: number,
      setIdx: number,
      field: keyof SetState,
      value: string | boolean
    ) => {
      setSets((prev) => {
        const next = [...prev]
        const nextExSets = [...next[exIdx]]
        nextExSets[setIdx] = { ...nextExSets[setIdx], [field]: value }
        next[exIdx] = nextExSets
        return next
      })
    },
    []
  )

  const anyCompleted = sets.some((exSets) => exSets.some((s) => s.completed))

  async function handleFinish() {
    if (!assignment || !day) return
    setSubmitting(true)
    setSubmitError(null)
    const exercises = day.exercises
      ? [...day.exercises].sort((a, b) => a.orderIndex - b.orderIndex)
      : []

    const logSets = exercises.flatMap((ex, exIdx) =>
      (sets[exIdx] ?? []).map((s, setIdx) => ({
        planExerciseId: Number(ex.planExerciseId),
        setNumber: setIdx + 1,
        actualReps: s.actualReps ? Number(s.actualReps) : undefined,
        actualWeightKg: s.actualWeightKg ? Number(s.actualWeightKg) : undefined,
        actualDurationSec: s.actualDurationSec ? Number(s.actualDurationSec) : undefined,
        completed: s.completed,
      }))
    )

    try {
      await workoutService.createLog({
        assignmentId: Number(assignment.assignmentId),
        planDayId: Number(planDayId),
        loggedAt: new Date().toISOString(),
        sets: logSets,
      })
      setDone(true)
    } catch {
      setSubmitError(t('workout.session.errorSave'))
    } finally {
      setSubmitting(false)
    }
  }

  if (done) {
    return (
      <Page>
        <WorkoutSessionDoneView
          onGoToPlan={() => navigate('/member/workout/plan')}
          onViewHistory={() => navigate('/member/workout/history')}
          t={t}
        />
      </Page>
    )
  }

  const sortedExercises = day?.exercises
    ? [...day.exercises].sort((a, b) => a.orderIndex - b.orderIndex)
    : []

  let mainContent: ReactNode
  if (loading) {
    mainContent = <PageSkeleton rows={5} />
  } else if (error) {
    mainContent = <PageErrorState message={error} onRetry={load} />
  } else if (!day) {
    mainContent = <PageErrorState message={t('workout.session.errorNotFound')} />
  } else {
    mainContent = (
      <Box as="main" className="space-y-4 pb-28">
        {sortedExercises.map((ex, exIdx) => (
          <WorkoutSessionExercise
            key={ex.planExerciseId}
            ex={ex}
            exIdx={exIdx}
            exerciseSets={sets[exIdx] ?? []}
            updateSet={updateSet}
            setInfoModalExercise={setInfoModalExercise}
          />
        ))}

        {submitError && <Alert tone="danger" description={submitError} />}
      </Box>
    )
  }

  return (
    <Page>
      <PageHeader
        eyebrow={plan?.name ?? t('workout.session.defaultPlanName')}
        title={day ? `${day.name}` : t('workout.session.defaultDayName')}
        description={
          day
            ? t('workout.session.descriptionDay', {
                day: day.dayNumber,
                count: sortedExercises.length,
              })
            : t('workout.session.descriptionDefault')
        }
        actions={
          <Button
            variant="secondary"
            size="sm"
            onClick={() => navigate('/member/workout/plan')}
            leftIcon={<ArrowLeft size={15} />}
          >
            {t('workout.session.buttonGoBack')}
          </Button>
        }
      />

      {mainContent}

      {/* Floating finish bar */}
      {!loading && !error && day && (
        <WorkoutSessionFinishBar
          completedCount={sets.flat().filter((s) => s.completed).length}
          totalCount={sets.flat().length}
          anyCompleted={anyCompleted}
          submitting={submitting}
          onFinish={() => void handleFinish()}
          t={t}
        />
      )}

      {/* Info Modal */}
      <ExerciseInfoModal
        exercise={infoModalExercise}
        onClose={() => setInfoModalExercise(null)}
        closeLabel={t('workout.exercises.buttonClose', 'Close')}
      />
    </Page>
  )
}
