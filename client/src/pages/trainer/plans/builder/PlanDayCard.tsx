import { memo, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Pencil, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/actions'
import { Image } from '@/components/ui/data-display'
import { Box, Flex } from '@/components/ui/layout'
import type { WorkoutPlanDay, WorkoutPlanExercise } from '@/types/workout'

interface PlanDayCardProps {
  day: WorkoutPlanDay
  dayLabels: string[]
  readonly: boolean
  onEditDay: (day: WorkoutPlanDay) => void
  onDeleteDay: (day: WorkoutPlanDay) => void
  onAddExercise: (day: WorkoutPlanDay) => void
  onEditExercise: (day: WorkoutPlanDay, exercise: WorkoutPlanExercise) => void
  onDeleteExercise: (day: WorkoutPlanDay, exercise: WorkoutPlanExercise) => void
}

export const PlanDayCard = memo(function PlanDayCard({
  day,
  dayLabels,
  readonly,
  onEditDay,
  onDeleteDay,
  onAddExercise,
  onEditExercise,
  onDeleteExercise,
}: PlanDayCardProps) {
  const { t } = useTranslation('trainer')
  const sortedExercises = useMemo(
    () => [...(day.exercises ?? [])].sort((a, b) => a.orderIndex - b.orderIndex),
    [day.exercises]
  )

  function formatDuration(seconds: number | null): string {
    if (!seconds) return t('plans.builder.dayCard.durationUnset')
    if (seconds < 60) return t('plans.builder.dayCard.durationSeconds', { s: seconds })
    const minutes = Math.floor(seconds / 60)
    const remaining = seconds % 60
    return remaining
      ? t('plans.builder.dayCard.durationMinutesSeconds', { m: minutes, s: remaining })
      : t('plans.builder.dayCard.durationMinutes', { m: minutes })
  }

  return (
    <section className="rounded-2xl border border-border-default bg-surface-card p-5">
      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-line-subtle pb-4">
        <Box>
          <p className="text-xs font-semibold uppercase tracking-wider text-action-accent">
            {t('plans.builder.dayCard.dayLabel', { dayName: dayLabels[day.dayOfWeek], dayNumber: day.dayNumber })}
          </p>
          <h3 className="mt-1 text-lg font-bold text-fg-primary">{day.name}</h3>
          {day.notes && <p className="mt-2 text-sm text-fg-secondary">{day.notes}</p>}
        </Box>
        {!readonly && (
          <Flex gap={2}>
            <Button
              variant="outline-white"
              onClick={() => onEditDay(day)}
            >
              <Pencil size={15} /> {t('plans.builder.dayCard.edit')}
            </Button>
            <Button
              variant="danger"
              onClick={() => onDeleteDay(day)}
            >
              <Trash2 size={15} /> {t('plans.builder.dayCard.delete')}
            </Button>
          </Flex>
        )}
      </header>
      <Box className="mt-4 space-y-3">
        {sortedExercises.map((item, index) => (
          <article
            key={item.planExerciseId}
            className="flex flex-col gap-3 rounded-xl border border-line-subtle bg-surface-sunken p-4 md:flex-row md:items-center"
          >
            <Flex
              align="center"
              justify="center"
              className="h-8 w-8 shrink-0 rounded-lg bg-action-accent-soft text-sm font-bold text-action-accent"
            >
              {index + 1}
            </Flex>
            {(item.exercise?.gifUrl || item.exercise?.imageUrl) && (
              <figure className="h-20 w-24 shrink-0 overflow-hidden rounded-xl border border-line-subtle bg-surface-elevated p-1 flex items-center justify-center">
                <Image
                  src={item.exercise.gifUrl || item.exercise.imageUrl}
                  alt={t('plans.builder.exerciseModal.illustrationAlt', { name: item.exercise.name })}
                  fit="contain"
                  className="h-full w-full"
                  containerClassName="h-full w-full"
                />
              </figure>
            )}
            <Box className="min-w-0 flex-1">
              <p className="font-semibold text-fg-primary">
                {item.exercise?.name ?? t('plans.builder.editExerciseModal.defaultName')}
              </p>
              <p className="mt-1 text-xs text-fg-dim">
                {item.targetReps
                  ? t('plans.builder.dayCard.setRepSummary', {
                      sets: item.targetSets,
                      reps: item.targetReps,
                      duration: formatDuration(item.targetDurationSec ?? null),
                      rest: item.restSeconds ?? 0,
                    })
                  : t('plans.builder.dayCard.setTimeSummary', {
                      sets: item.targetSets,
                      duration: formatDuration(item.targetDurationSec ?? null),
                      rest: item.restSeconds ?? 0,
                    })}
                {item.targetWeightKg
                  ? t('plans.builder.dayCard.setWeightSummary', { weight: Number(item.targetWeightKg) })
                  : ''}
              </p>
              <p className="mt-1 text-xs text-fg-secondary">
                {item.exercise?.targetMuscle?.name ?? t('plans.builder.dayCard.bodyPart')} ·{' '}
                {item.exercise?.equipment?.name ?? t('plans.builder.dayCard.noEquipment')}
              </p>
              {item.notes && <p className="mt-2 text-xs text-fg-secondary">{item.notes}</p>}
            </Box>
            {!readonly && (
              <Flex gap={2}>
                <Button
                  variant="icon"
                  onClick={() => onEditExercise(day, item)}
                  aria-label={t('plans.builder.dayCard.editAriaLabel')}
                >
                  <Pencil size={15} />
                </Button>
                <Button
                  variant="icon"
                  onClick={() => onDeleteExercise(day, item)}
                  aria-label={t('plans.builder.dayCard.deleteAriaLabel')}
                >
                  <Trash2 size={15} />
                </Button>
              </Flex>
            )}
          </article>
        ))}
        {sortedExercises.length === 0 && (
          <p className="py-3 text-sm text-fg-dim">{t('plans.builder.dayCard.noDayExercise')}</p>
        )}
        {!readonly && (
          <Button
            variant="text-accent"
            onClick={() => onAddExercise(day)}
          >
            {t('plans.builder.dayCard.addExercise')}
          </Button>
        )}
      </Box>
    </section>
  )
})
