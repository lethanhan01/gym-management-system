import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ChevronDown, ChevronUp, Clock, Dumbbell, Pencil, Play } from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  CardTitle,
  PageEmptyState,
  PageErrorState,
  PageSkeleton,
} from '@/components/ui'
import type {
  WorkoutAssignmentSummary,
  WorkoutPlan,
  WorkoutPlanDay,
} from '@/services/workout.service'

type DayAction = (day: WorkoutPlanDay, assignment: WorkoutAssignmentSummary) => void

function WorkoutPlanCard({
  assignment,
  plan,
  onStartDay,
  onEditDay,
}: Readonly<{
  assignment: WorkoutAssignmentSummary
  plan: WorkoutPlan | null
  onStartDay: DayAction
  onEditDay: DayAction
}>) {
  const { t } = useTranslation('member')
  const [expanded, setExpanded] = useState(false)
  const isPT = !!assignment.assignedByStaffId
  const totalDays = plan?.days?.length ?? assignment.plan?.days?.length ?? 0
  const totalExercises = plan?.days?.reduce((total, day) => total + (day.exercises?.length ?? 0), 0) ?? 0
  const totalEstSec = plan?.days?.reduce(
    (total, day) => total + (day.exercises?.reduce((exerciseTotal, exercise) => {
      const setTime = (exercise.targetDurationSec ?? 30) * exercise.targetSets
      const restTime = (exercise.restSeconds ?? 60) * (exercise.targetSets - 1)
      return exerciseTotal + setTime + restTime
    }, 0) ?? 0),
    0,
  ) ?? 0
  const avgMinPerDay = totalDays > 0 ? Math.round(totalEstSec / totalDays / 60) : 0

  return (
    <Card
      as="article"
      variant="default"
      tone={isPT ? 'accent' : undefined}
      padding="none"
      className="overflow-hidden"
    >
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex flex-col items-start gap-2">
              <Badge tone={isPT ? 'success' : 'accent'} size="xs">
                {isPT ? t('workout.createSession.sourceTrainer') : t('workout.createSession.sourcePersonal')}
              </Badge>
              <CardTitle size="md" as="h3" className="break-words">
                {assignment.plan?.name ?? plan?.name ?? '—'}
              </CardTitle>
            </div>
            {plan?.description && <p className="mt-1 text-xs text-fg-muted">{plan.description}</p>}
            <div className="mt-2 flex gap-3 text-xs text-fg-muted">
              <span>
                <span className="font-semibold text-fg-primary">{totalDays}</span> {t('workout.createSession.unitDays')}
              </span>
              {totalExercises > 0 && (
                <span>
                  <span className="font-semibold text-fg-primary">{totalExercises}</span>{' '}
                  {t('workout.createSession.unitExercises')}
                </span>
              )}
              {avgMinPerDay > 0 && (
                <span className="flex items-center gap-1">
                  <Clock size={11} />
                  <span className="font-semibold text-fg-primary">{avgMinPerDay}</span>{' '}
                  {t('workout.createSession.unitMinPerDay')}
                </span>
              )}
            </div>
          </div>
        </div>

        <Button
          variant="plain"
          size="compact"
          type="button"
          className="text-action-accent hover:underline mt-3 flex items-center gap-1 text-xs"
          onClick={() => setExpanded((value) => !value)}
        >
          {expanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
          {expanded ? t('workout.createSession.buttonHideDetail') : t('workout.createSession.buttonShowDetail')}
        </Button>
      </div>

      {expanded && plan?.days && (
        <div className="border-t border-border-subtle/50">
          {[...plan.days]
            .sort((a, b) => a.dayNumber - b.dayNumber)
            .map((day) => (
              <div
                key={day.planDayId}
                className="flex items-center justify-between gap-3 px-5 py-3 border-b border-border-subtle/40 last:border-b-0"
              >
                <div className="min-w-0 flex-1">
                  <p className="break-words text-sm font-medium text-fg-primary">{day.name}</p>
                  <p className="text-xs text-fg-muted">
                    {day.exercises?.length ?? 0} {t('workout.createSession.unitExercises')}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => onEditDay(day, assignment)}
                    aria-label={t('workout.createSession.buttonEditDay', { name: day.name })}
                    title={t('workout.createSession.buttonEditDay', { name: day.name })}
                    leftIcon={<Pencil size={14} />}
                  />
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => onStartDay(day, assignment)}
                    aria-label={t('workout.createSession.buttonStartDay', { name: day.name })}
                    title={t('workout.createSession.buttonStartDay', { name: day.name })}
                    leftIcon={<Play size={14} />}
                  />
                </div>
              </div>
            ))}
        </div>
      )}
    </Card>
  )
}

export function WorkoutPlanList({
  assignments,
  fullPlans,
  loading,
  error,
  onRetry,
  onCreatePlan,
  onStartDay,
  onEditDay,
}: Readonly<{
  assignments: WorkoutAssignmentSummary[]
  fullPlans: Map<string, WorkoutPlan>
  loading: boolean
  error: string | null
  onRetry: () => void
  onCreatePlan: () => void
  onStartDay: DayAction
  onEditDay: DayAction
}>) {
  const { t } = useTranslation('member')

  if (loading) return <PageSkeleton rows={5} />
  if (error) return <PageErrorState message={error} onRetry={onRetry} />
  if (assignments.length === 0) {
    return (
      <PageEmptyState
        title={t('workout.createSession.emptyTitle')}
        description={t('workout.createSession.emptyDescription')}
        action={
          <Button variant="primary" onClick={onCreatePlan} leftIcon={<Dumbbell size={14} />}>
            {t('workout.createSession.buttonCreatePlan')}
          </Button>
        }
      />
    )
  }

  return (
    <>
      {assignments.map((assignment) => (
        <WorkoutPlanCard
          key={assignment.assignmentId}
          assignment={assignment}
          plan={fullPlans.get(assignment.planId) ?? null}
          onStartDay={onStartDay}
          onEditDay={onEditDay}
        />
      ))}
    </>
  )
}

