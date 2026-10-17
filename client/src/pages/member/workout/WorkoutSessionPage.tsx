import { memo, useCallback, useEffect, useState, type ReactNode } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { CheckCircle2, Circle, ArrowLeft, Info } from 'lucide-react'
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
import workoutService, {
  type WorkoutAssignmentSummary,
  type WorkoutPlan,
  type WorkoutPlanDay,
  type WorkoutPlanExercise,
  type Exercise,
} from '@/services/workout.service'
import { useAuthStore } from '@/stores/authStore'

interface SetState {
  actualReps: string
  actualWeightKg: string
  actualDurationSec: string
  completed: boolean
}

function makeDefaultSets(ex: WorkoutPlanExercise): SetState[] {
  return Array.from({ length: ex.targetSets }, () => ({
    actualReps: ex.targetReps ? String(ex.targetReps) : '',
    actualWeightKg: ex.targetWeightKg ? String(Number(ex.targetWeightKg)) : '',
    actualDurationSec: ex.targetDurationSec ? String(ex.targetDurationSec) : '',
    completed: false,
  }))
}

const WorkoutSessionExercise = memo(function WorkoutSessionExercise({
  ex,
  exIdx,
  exerciseSets,
  updateSet,
  setInfoModalExercise,
}: {
  ex: WorkoutPlanExercise
  exIdx: number
  exerciseSets: SetState[]
  updateSet: (exIdx: number, setIdx: number, field: keyof SetState, value: string | boolean) => void
  setInfoModalExercise: (ex: Exercise) => void
}) {
  const { t } = useTranslation('member')
  const isCardio = ex.exercise?.bodyPart?.name?.toLowerCase() === 'cardio'
  return (
    <Card as="article" variant="compact" className="bg-bg-surface border border-action-accent/10 rounded-2xl overflow-hidden">
      {/* Exercise header */}
      <header className="flex items-center gap-3 px-4 py-3 border-b border-border-subtle/50">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm font-bold bg-action-accent/10 text-action-accent">
          {exIdx + 1}
        </div>
        <div className="flex-1">
          <p className="font-semibold text-fg-primary">{ex.exercise?.name ?? t('workout.session.defaultExerciseName')}</p>
          <p className="text-xs text-fg-muted">
            Target: {ex.targetSets} sets ·{' '}
            {isCardio
              ? `${ex.targetDurationSec ?? 0} giây`
              : `${ex.targetReps ?? 0} reps`}
            {ex.targetWeightKg ? ` · ${Number(ex.targetWeightKg)} kg` : ''}
          </p>
        </div>
        {Boolean(ex.exercise?.instructions?.length) && (
          <Button
            variant="icon"
            size="compact"
            type="button"
            className="flex h-8 w-8 items-center justify-center rounded-full text-fg-secondary hover:bg-bg-elevated hover:text-fg-primary transition-colors"
            onClick={() => setInfoModalExercise(ex.exercise!)}
            aria-label="View instructions"
          >
            <Info size={20} />
          </Button>
        )}
      </header>

      {/* Sets */}
      <div className="p-4">
        {/* Column headers */}
        <div className="mb-2 grid grid-cols-[40px_1fr_1fr_32px] gap-2 text-xs font-medium uppercase text-fg-muted tracking-wider">
          <span>Set</span>
          <span>{isCardio ? 'Giây' : 'Reps'}</span>
          <span>Kg</span>
          <span />
        </div>

        <div className="space-y-2">
          {exerciseSets.map((s, setIdx) => (
            <div
              key={`set-${ex.planExerciseId}-${setIdx + 1}`}
              className={`grid grid-cols-[40px_1fr_1fr_32px] items-center gap-2 ${s.completed ? 'opacity-70' : ''}`}
            >
              <span className={`text-sm font-medium ${s.completed ? 'text-action-primary' : 'text-fg-secondary'}`}>
                {setIdx + 1}
              </span>
              <input
                type="number"
                className="w-full rounded-lg border border-border-subtle bg-bg-elevated px-3 py-1.5 text-sm text-fg-primary focus:border-action-accent focus:outline-none"
                min={0}
                value={isCardio ? s.actualDurationSec : s.actualReps}
                onChange={(e) =>
                  updateSet(
                    exIdx,
                    setIdx,
                    isCardio ? 'actualDurationSec' : 'actualReps',
                    e.target.value
                  )
                }
                placeholder={isCardio ? t('workout.session.unitSeconds') : 'reps'}
              />
              <input
                type="number"
                className="w-full rounded-lg border border-border-subtle bg-bg-elevated px-3 py-1.5 text-sm text-fg-primary focus:border-action-accent focus:outline-none"
                min={0}
                step={0.25}
                value={s.actualWeightKg}
                onChange={(e) =>
                  updateSet(exIdx, setIdx, 'actualWeightKg', e.target.value)
                }
                placeholder="kg"
              />
              <Button
                variant="plain"
                size="compact"
                type="button"
                aria-label={s.completed ? 'Mark incomplete' : 'Mark completed'}
                onClick={() =>
                  updateSet(exIdx, setIdx, 'completed', !s.completed)
                }
                className={`p-1 ${s.completed ? 'text-action-primary' : 'text-fg-muted hover:text-fg-secondary'}`}
              >
                {s.completed ? (
                  <CheckCircle2 size={22} />
                ) : (
                  <Circle size={22} />
                )}
              </Button>
            </div>
          ))}
        </div>
      </div>
    </Card>
  )
})

export default function WorkoutSessionPage() {
  const { t } = useTranslation('member')
  const { id: planDayId = '' } = useParams()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const user = useAuthStore(state => state.user)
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
      const assignments = await workoutService.getAssignments(memberId, {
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
      const fullPlan = await workoutService.getPlan(active.planId)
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

  const updateSet = useCallback((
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
  }, [])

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
        <main className="flex min-h-64 flex-col items-center justify-center gap-4 py-12 text-center">
          <CheckCircle2 size={56} className="text-status-success-fg" />
          <h2 className="text-2xl font-bold text-fg-primary">{t('workout.session.completedTitle')}</h2>
          <p className="text-sm text-fg-secondary">
            {t('workout.session.completedDesc')}
          </p>
          <footer className="flex gap-3">
            <Button
              variant="secondary"
              onClick={() => navigate('/member/workout/plan')}
            >
              {t('workout.session.buttonGoToPlan')}
            </Button>
            <Button
              variant="primary"
              onClick={() => navigate('/member/workout/history')}
            >
              {t('workout.session.buttonViewHistory')}
            </Button>
          </footer>
        </main>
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
      <main className="space-y-4 pb-28">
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
      </main>
    )
  }

  return (
    <Page>
      <PageHeader
        eyebrow={plan?.name ?? t('workout.session.defaultPlanName')}
        title={day ? `${day.name}` : t('workout.session.defaultDayName')}
        description={
          day
            ? t('workout.session.descriptionDay', { day: day.dayNumber, count: sortedExercises.length })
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
        <aside
          aria-label="Workout session actions"
          className="fixed bottom-0 left-0 right-0 flex items-center justify-between gap-4 px-6 py-4 backdrop-blur-md bg-bg-surface/95 border-t border-action-accent/15"
        >
          <p className="text-sm text-fg-secondary">
            {t('workout.session.setsCompleted', {
              done: sets.flat().filter((s) => s.completed).length,
              total: sets.flat().length,
            })}
          </p>
          <Button
            variant="primary"
            disabled={!anyCompleted || submitting}
            loading={submitting}
            onClick={() => void handleFinish()}
          >
            {submitting ? t('workout.session.buttonSaving') : t('workout.session.buttonFinish')}
          </Button>
        </aside>
      )}
      {/* Info Modal */}
      {infoModalExercise && (
        <Modal
          open={!!infoModalExercise}
          onClose={() => setInfoModalExercise(null)}
          title={infoModalExercise.name}
          size="md"
          footer={
            <Button
              variant="primary"
              onClick={() => setInfoModalExercise(null)}
            >
              {t('workout.exercises.buttonClose', 'Close')}
            </Button>
          }
        >
          <div className="max-h-72 overflow-y-auto pr-2">
            <ol className="list-decimal space-y-2 pl-5 text-sm leading-6 text-fg-secondary">
              {infoModalExercise.instructions?.map((step) => (
                <li key={`step-${step}`} className="pl-1">{step}</li>
              ))}
            </ol>
          </div>
        </Modal>
      )}
    </Page>
  )
}


