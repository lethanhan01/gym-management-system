import { memo } from 'react'
import type { TFunction } from 'i18next'
import { useTranslation } from 'react-i18next'
import { CheckCircle2, Circle, Info } from 'lucide-react'
import { Button } from '@/components/ui/actions'
import { Card } from '@/components/ui/data-display'
import { Input } from '@/components/ui/forms'
import { Box, Flex } from '@/components/ui/layout'
import { Modal } from '@/components/ui/overlay'
import { Heading, Text } from '@/components/ui/typography'
import type { Exercise, WorkoutPlanExercise } from '@/services/workout.service'

export interface SetState {
  actualReps: string
  actualWeightKg: string
  actualDurationSec: string
  completed: boolean
}

export function makeDefaultSets(ex: WorkoutPlanExercise): SetState[] {
  return Array.from({ length: ex.targetSets }, () => ({
    actualReps: ex.targetReps ? String(ex.targetReps) : '',
    actualWeightKg: ex.targetWeightKg ? String(Number(ex.targetWeightKg)) : '',
    actualDurationSec: ex.targetDurationSec ? String(ex.targetDurationSec) : '',
    completed: false,
  }))
}

export const WorkoutSessionExercise = memo(function WorkoutSessionExercise({
  ex, exIdx, exerciseSets, updateSet, setInfoModalExercise,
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
    <Card as="article" variant="compact" className="bg-surface-card border border-action-accent/10 rounded-2xl overflow-hidden">
      {/* Exercise header */}
      <Box as="header" className="flex items-center gap-3 px-4 py-3 border-b border-border-subtle/50">
        <Box className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm font-bold bg-action-accent/10 text-action-accent">
          {exIdx + 1}
        </Box>
        <Box className="flex-1">
          <Text as="p" weight="semibold">
            {ex.exercise?.name ?? t('workout.session.defaultExerciseName')}
          </Text>
          <Text as="p" size="xs" tone="muted">
            Target: {ex.targetSets} sets ·{' '}
            {isCardio
              ? `${ex.targetDurationSec ?? 0} giây`
              : `${ex.targetReps ?? 0} reps`}
            {ex.targetWeightKg ? ` · ${Number(ex.targetWeightKg)} kg` : ''}
          </Text>
        </Box>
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
      </Box>

      {/* Sets */}
      <Box className="p-4">
        {/* Column headers */}
        <Box className="mb-2 grid grid-cols-[40px_1fr_1fr_32px] gap-2 text-xs font-medium uppercase text-fg-muted tracking-wider">
          <Text size="xs" tone="muted" weight="medium">Set</Text>
          <Text size="xs" tone="muted" weight="medium">{isCardio ? 'Giây' : 'Reps'}</Text>
          <Text size="xs" tone="muted" weight="medium">Kg</Text>
          <Box />
        </Box>

        <Box className="space-y-2">
          {exerciseSets.map((s, setIdx) => (
            <Box
              key={`set-${ex.planExerciseId}-${setIdx + 1}`}
              className={`grid grid-cols-[40px_1fr_1fr_32px] items-center gap-2 ${s.completed ? 'opacity-70' : ''}`}
            >
              <Text size="sm" weight="medium" tone={s.completed ? 'accent' : 'muted'}>
                {setIdx + 1}
              </Text>
              <Input
                type="number"
                size="sm"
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
                aria-label={`Set ${setIdx + 1} ${isCardio ? t('workout.session.unitSeconds') : 'reps'}`}
              />
              <Input
                type="number"
                size="sm"
                min={0}
                step={0.25}
                value={s.actualWeightKg}
                onChange={(e) =>
                  updateSet(exIdx, setIdx, 'actualWeightKg', e.target.value)
                }
                placeholder="kg"
                aria-label={`Set ${setIdx + 1} kg`}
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
            </Box>
          ))}
        </Box>
      </Box>
    </Card>
  )
})

export function WorkoutSessionDoneView({
  onGoToPlan, onViewHistory, t,
}: Readonly<{
  onGoToPlan: () => void
  onViewHistory: () => void
  t: TFunction<'member'>
}>) {
  return (
    <Box as="main" className="flex min-h-64 flex-col items-center justify-center gap-4 py-12 text-center">
      <CheckCircle2 size={56} className="text-status-success-fg" />
      <Heading level={2} size="xl">
        {t('workout.session.completedTitle')}
      </Heading>
      <Text tone="muted" size="sm">
        {t('workout.session.completedDesc')}
      </Text>
      <Flex as="footer" gap={3}>
        <Button variant="secondary" onClick={onGoToPlan}>
          {t('workout.session.buttonGoToPlan')}
        </Button>
        <Button variant="primary" onClick={onViewHistory}>
          {t('workout.session.buttonViewHistory')}
        </Button>
      </Flex>
    </Box>
  )
}

export function WorkoutSessionFinishBar({
  completedCount, totalCount, anyCompleted, submitting, onFinish, t,
}: Readonly<{
  completedCount: number
  totalCount: number
  anyCompleted: boolean
  submitting: boolean
  onFinish: () => void
  t: TFunction<'member'>
}>) {
  return (
    <Box
      as="aside"
      aria-label="Workout session actions"
      className="fixed bottom-0 left-0 right-0 flex items-center justify-between gap-4 px-6 py-4 backdrop-blur-md bg-surface-card/95 border-t border-action-accent/15 z-10"
    >
      <Text tone="muted" size="sm">
        {t('workout.session.setsCompleted', {
          done: completedCount,
          total: totalCount,
        })}
      </Text>
      <Button
        variant="primary"
        disabled={!anyCompleted || submitting}
        loading={submitting}
        onClick={onFinish}
      >
        {submitting ? t('workout.session.buttonSaving') : t('workout.session.buttonFinish')}
      </Button>
    </Box>
  )
}

export function ExerciseInfoModal({
  exercise,
  onClose,
  closeLabel,
}: Readonly<{
  exercise: Exercise | null
  onClose: () => void
  closeLabel: string
}>) {
  if (!exercise) return null
  return (
    <Modal
      open={Boolean(exercise)}
      onClose={onClose}
      title={exercise.name}
      size="md"
      footer={
        <Button variant="primary" onClick={onClose}>
          {closeLabel}
        </Button>
      }
    >
      <Box className="max-h-72 overflow-y-auto pr-2">
        <ol className="list-decimal space-y-2 pl-5 text-sm leading-6 text-fg-secondary">
          {exercise.instructions?.map((step) => (
            <li key={`step-${step}`} className="pl-1">
              <Text size="sm">{step}</Text>
            </li>
          ))}
        </ol>
      </Box>
    </Modal>
  )
}
