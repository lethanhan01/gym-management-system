import { useTranslation } from 'react-i18next'
import { Trash2 } from 'lucide-react'
import type { Exercise, WorkoutPlanDay } from '@/services/workout.service'
import { Button } from '@/components/ui/actions'
import { Box, HStack, VStack } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'
import { AddExerciseForm } from './plan-builder-forms'
import type { ExerciseTargets } from './plan-builder-utils'

export function DayCard({
  day,
  readonly,
  submitting,
  deleteDay,
  addingExercise,
  onDeleteConfirm,
  onCancelDelete,
  onRequestDelete,
  onRemoveExercise,
  onRequestAddExercise,
  onCancelAddExercise,
  onSubmitAddExercise,
}: Readonly<{
  day: WorkoutPlanDay
  readonly: boolean
  submitting: boolean
  deleteDay: WorkoutPlanDay | null
  addingExercise: boolean
  onDeleteConfirm: (day: WorkoutPlanDay) => void
  onCancelDelete: () => void
  onRequestDelete: (day: WorkoutPlanDay) => void
  onRemoveExercise: (dayId: string, planExerciseId: string) => void
  onRequestAddExercise: (day: WorkoutPlanDay) => void
  onCancelAddExercise: () => void
  onSubmitAddExercise: (day: WorkoutPlanDay, ex: Exercise, targets: ExerciseTargets) => Promise<void>
}>) {
  const { t } = useTranslation('member')

  return (
    <Box className="overflow-hidden rounded-2xl border border-action-accent/10 bg-bg-surface">
      <HStack justify="between" className="border-b border-border-subtle/50 px-4 py-3">
        <VStack gap={1}>
          <Text weight="semibold">
            {t('workout.planBuilder.dayHeader', { n: day.dayNumber, name: day.name })}
          </Text>
          <Text size="xs" tone="muted">
            {day.exercises?.length ?? 0} {t('workout.planBuilder.unitExercises')}
          </Text>
        </VStack>
        {readonly ? null : deleteDay?.planDayId === day.planDayId ? (
          <HStack gap={2}>
            <Text size="xs" tone="danger">{t('workout.planBuilder.buttonDeleteDay')}</Text>
            <Button
              variant="danger"
              size="sm"
              disabled={submitting}
              onClick={() => onDeleteConfirm(day)}
            >
              {t('workout.planBuilder.buttonDeleteDayConfirm')}
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={onCancelDelete}
            >
              {t('workout.planBuilder.buttonDeleteDayCancel')}
            </Button>
          </HStack>
        ) : (
          <Button
            variant="icon"
            size="sm"
            onClick={() => onRequestDelete(day)}
            aria-label={t('workout.planBuilder.buttonDeleteDayConfirm')}
            leftIcon={<Trash2 size={15} />}
          />
        )}
      </HStack>

      <Box className="p-4">
        {[...(day.exercises ?? [])]
          .sort((a, b) => a.orderIndex - b.orderIndex)
          .map((ex, idx) => (
            <HStack
              key={ex.planExerciseId}
              gap={3}
              className="border-b border-border-subtle/40 py-2 last:border-b-0"
            >
              <Text
                as="span"
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-action-accent/10 text-xs font-bold text-action-accent"
              >
                {idx + 1}
              </Text>
              <VStack gap={1} className="min-w-0 flex-1">
                <Text size="sm" weight="medium">
                  {ex.exercise?.name ?? t('workout.session.defaultExerciseName')}
                </Text>
                <Text size="xs" tone="muted">
                  {ex.targetSets} sets ·{' '}
                  {ex.targetReps
                    ? `${ex.targetReps} reps`
                    : `${ex.targetDurationSec ?? 0} ${t('workout.planBuilder.unitSeconds')}`}
                  {ex.targetWeightKg ? ` · ${Number(ex.targetWeightKg)} kg` : ''}
                </Text>
              </VStack>
              {!readonly && (
                <Button
                  variant="icon"
                  size="sm"
                  onClick={() => onRemoveExercise(day.planDayId, ex.planExerciseId)}
                  aria-label={t('workout.planBuilder.errorRemoveExercise')}
                  leftIcon={<Trash2 size={13} />}
                />
              )}
            </HStack>
          ))}

        {readonly ? (
          (day.exercises?.length ?? 0) === 0 && (
            <Text size="xs" tone="muted" className="mt-2">
              {t('workout.planBuilder.noExercisesInDay')}
            </Text>
          )
        ) : addingExercise ? (
          <AddExerciseForm
            day={day}
            submitting={submitting}
            onCancel={onCancelAddExercise}
            onSubmit={onSubmitAddExercise}
          />
        ) : (
          <Button
            variant="plain"
            size="compact"
            type="button"
            className="mt-3 text-xs font-semibold text-action-accent hover:underline"
            onClick={() => onRequestAddExercise(day)}
          >
            {t('workout.planBuilder.buttonAddExercise')}
          </Button>
        )}
      </Box>
    </Box>
  )
}
