import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ChevronDown, ChevronUp, Clock, Dumbbell, Pencil, Play } from 'lucide-react'
import { Button } from '@/components/ui/actions'
import { Badge, Card, CardTitle } from '@/components/ui/data-display'
import { Box, HStack, PageEmptyState, PageErrorState, PageSkeleton, VStack } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'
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
      <Box className="p-5">
        <HStack align="start" justify="between" gap={3}>
          <Box className="min-w-0 flex-1">
            <VStack align="start" gap={2}>
              <Badge tone={isPT ? 'success' : 'accent'} size="xs">
                {isPT ? t('workout.createSession.sourceTrainer') : t('workout.createSession.sourcePersonal')}
              </Badge>
              <CardTitle size="md" as="h3" className="break-words">
                {assignment.plan?.name ?? plan?.name ?? '—'}
              </CardTitle>
            </VStack>
            {plan?.description ? (
              <Text size="xs" tone="muted" className="mt-1">
                {plan.description}
              </Text>
            ) : null}
            <HStack gap={3} className="mt-2 text-xs text-fg-muted">
              <Text as="span" size="xs" tone="muted">
                <Text as="span" weight="semibold" tone="default">{totalDays}</Text>{' '}
                {t('workout.createSession.unitDays')}
              </Text>
              {totalExercises > 0 ? (
                <Text as="span" size="xs" tone="muted">
                  <Text as="span" weight="semibold" tone="default">{totalExercises}</Text>{' '}
                  {t('workout.createSession.unitExercises')}
                </Text>
              ) : null}
              {avgMinPerDay > 0 ? (
                <Text as="span" size="xs" tone="muted" className="inline-flex items-center gap-1">
                  <Clock size={11} />
                  <Text as="span" weight="semibold" tone="default">{avgMinPerDay}</Text>{' '}
                  {t('workout.createSession.unitMinPerDay')}
                </Text>
              ) : null}
            </HStack>
          </Box>
        </HStack>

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
      </Box>

      {expanded && plan?.days ? (
        <Box className="border-t border-border-subtle/50">
          {[...plan.days]
            .sort((a, b) => a.dayNumber - b.dayNumber)
            .map((day) => (
              <HStack
                key={day.planDayId}
                justify="between"
                gap={3}
                className="px-5 py-3 border-b border-border-subtle/40 last:border-b-0"
              >
                <Box className="min-w-0 flex-1">
                  <Text size="sm" weight="medium" tone="default" className="break-words">
                    {day.name}
                  </Text>
                  <Text size="xs" tone="muted">
                    {day.exercises?.length ?? 0} {t('workout.createSession.unitExercises')}
                  </Text>
                </Box>
                <HStack gap={2} className="shrink-0">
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
                </HStack>
              </HStack>
            ))}
        </Box>
      ) : null}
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

