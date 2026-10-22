import { Fragment } from 'react'
import { useTranslation } from 'react-i18next'
import { Clock } from 'lucide-react'
import { Card } from '@/components/ui/data-display'
import { Box, Grid, HStack, VStack } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'
import type { WorkoutPlanDay } from '@/services/workout.service'
import type { SessionTimerRuntime } from './sessionDraft'
import type { TimerSegment } from './sessionTimer'
import type { SessionDayConfig } from './types'

export function RestBreak({
  segment,
  active,
  completed,
}: Readonly<{
  segment: TimerSegment
  active: boolean
  completed: boolean
}>) {
  const { t } = useTranslation('member')
  const label = t('workout.createSession.restBreak', { seconds: segment.durationSec })

  return (
    <Box
      className={`my-3 rounded-lg px-3 py-2 ${
        active ? 'bg-status-warning-subtle ring-1 ring-status-warning-border/50' : 'bg-bg-elevated/40'
      } ${completed ? 'opacity-55' : ''}`}
      aria-label={label}
    >
      <HStack justify="between" className="text-xs text-fg-muted">
        <Text as="span" size="xs">{label}</Text>
        <Clock size={13} aria-hidden="true" />
      </HStack>
    </Box>
  )
}

export function WorkoutDayExerciseList({
  exercises,
  runtime,
  loadedConfig,
  cardRefs,
}: Readonly<{
  exercises: NonNullable<WorkoutPlanDay['exercises']>
  runtime: SessionTimerRuntime | null
  loadedConfig: SessionDayConfig
  cardRefs: React.MutableRefObject<Map<string, HTMLElement>>
}>) {
  const { t } = useTranslation('member')
  const activeSegment = runtime?.segments[runtime.segmentIndex]

  return (
    <>
      {exercises.map((exercise, exerciseIndex) => {
        const cardio = exercise.exercise?.bodyPart?.name?.trim().toLowerCase() === 'cardio'
        const config = (runtime?.config ?? loadedConfig)[exercise.planExerciseId]
        const sets = config?.sets ?? []

        return (
          <Card
            as="article"
            key={exercise.planExerciseId}
            ref={(node) => {
              if (node) cardRefs.current.set(exercise.planExerciseId, node)
              else cardRefs.current.delete(exercise.planExerciseId)
            }}
            className="bg-bg-surface border border-action-accent/10 rounded-2xl overflow-hidden"
            variant="compact"
            padding="none"
          >
            <HStack gap={3} className="px-4 py-3 border-b border-border-subtle/50">
              <Text
                as="span"
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold bg-action-accent/10 text-action-accent"
              >
                {exerciseIndex + 1}
              </Text>
              <VStack gap={1} className="min-w-0 flex-1">
                <Text size="sm" weight="semibold">
                  {exercise.exercise?.name ?? t('workout.session.defaultExerciseName')}
                </Text>
                <Text size="xs" tone="muted">
                  {t('workout.createSession.configuredSets', { count: sets.length })}
                </Text>
              </VStack>
            </HStack>

            <Box className="p-4">
              <Grid cols={3} className="mb-2 grid-cols-[40px_1fr_1fr] gap-2 text-xs font-medium uppercase text-fg-muted">
                <Text as="span">Set</Text>
                <Text as="span">{cardio ? t('workout.createSession.unitSeconds') : 'Reps'}</Text>
                <Text as="span">Kg</Text>
              </Grid>

              <VStack gap={2}>
                {sets.map((set, setIndex) => {
                  const setSegmentIndex =
                    runtime?.segments.findIndex(
                      (segment) =>
                        segment.kind === 'set' &&
                        segment.planExerciseId === exercise.planExerciseId &&
                        segment.setIndex === setIndex,
                    ) ?? -1
                  const isActive =
                    activeSegment?.kind === 'set' &&
                    activeSegment.planExerciseId === exercise.planExerciseId &&
                    activeSegment.setIndex === setIndex
                  const isCompleted = runtime !== null && setSegmentIndex >= 0 && setSegmentIndex < runtime.segmentIndex
                  const nextSegment = runtime?.segments[setSegmentIndex + 1]
                  const upcomingConfig =
                    setIndex < sets.length - 1
                      ? config
                      : (runtime?.config ?? loadedConfig)[exercises[exerciseIndex + 1]?.planExerciseId]
                  const initialRest =
                    setIndex < sets.length - 1 || exerciseIndex < exercises.length - 1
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
                  const isRestAfter = Boolean(displayRest)
                  const restActive = isRestAfter && runtime?.segmentIndex === setSegmentIndex + 1
                  const restCompleted = isRestAfter && (runtime?.segmentIndex ?? -1) > setSegmentIndex + 1

                  return (
                    <Fragment key={`${exercise.planExerciseId}-set-${setIndex + 1}`}>
                      <Grid
                        cols={3}
                        className={`grid-cols-[40px_1fr_1fr] items-center gap-2 rounded-lg p-2 text-sm ${
                          isActive ? 'bg-action-accent/15 ring-1 ring-action-accent/30' : 'bg-bg-elevated/30'
                        } ${isCompleted ? 'opacity-55' : ''}`}
                      >
                        <Text as="span" tone="muted" weight="medium">{setIndex + 1}</Text>
                        <Text as="span">{cardio ? set.actualDurationSec : set.actualReps || '—'}</Text>
                        <Text as="span">{set.actualWeightKg || '—'}</Text>
                      </Grid>
                      {isRestAfter && displayRest && (
                        <RestBreak
                          segment={displayRest}
                          active={Boolean(restActive)}
                          completed={Boolean(restCompleted)}
                        />
                      )}
                    </Fragment>
                  )
                })}
              </VStack>
            </Box>
          </Card>
        )
      })}
    </>
  )
}
