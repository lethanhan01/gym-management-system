import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { Exercise, WorkoutPlanDay } from '@/types/workout'
import { Button } from '@/components/ui/actions'
import { Form, FormField, Input } from '@/components/ui/forms'
import { HStack } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'
import { ExerciseSearchPicker } from '@/components/workout/ExerciseSearchPicker'
import { ExerciseTargetFields } from '@/components/workout/PlanBuilderUI'
import type { ExerciseTargets } from './plan-builder-utils'

export function AddExerciseForm({
  day,
  submitting,
  onCancel,
  onSubmit,
}: Readonly<{
  day: WorkoutPlanDay
  submitting: boolean
  onCancel: () => void
  onSubmit: (day: WorkoutPlanDay, exercise: Exercise, targets: ExerciseTargets) => Promise<void>
}>) {
  const { t } = useTranslation('member')
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null)
  const [sets, setSets] = useState(3)
  const [reps, setReps] = useState(10)
  const [duration, setDuration] = useState(60)
  const [weight, setWeight] = useState('')
  const [restSeconds, setRestSeconds] = useState(60)

  return (
    <Form
      onSubmit={(event) => {
        event.preventDefault()
        if (!selectedExercise) return
        void onSubmit(day, selectedExercise, { sets, reps, duration, weight, restSeconds })
      }}
      noValidate
      aria-label={t('workout.planBuilder.addExerciseTitle', 'Thêm bài tập vào buổi')}
      className="mt-3 space-y-3 rounded-xl border border-line-subtle bg-surface-card-inset p-4"
    >
      <FormField label={t('workout.planBuilder.addExercise.title')} fullWidth required>
        <ExerciseSearchPicker
          selectedExercise={selectedExercise}
          onSelectExercise={setSelectedExercise}
          listMaxHeight="max-h-48"
        />
      </FormField>
      <ExerciseTargetFields
        isCardio={selectedExercise?.bodyPart?.name?.toLowerCase() === 'cardio'}
        gridClassName="grid gap-3 md:grid-cols-3"
        compact
        restOutsideGrid
        weightPlaceholder="Tùy chọn"
        values={{ sets, reps, duration, weight, restSeconds }}
        onChange={{
          sets: setSets,
          reps: setReps,
          duration: setDuration,
          weight: setWeight,
          restSeconds: setRestSeconds,
        }}
      />
      <HStack justify="end" gap={2}>
        <Button variant="secondary" size="sm" onClick={onCancel}>
          {t('workout.planBuilder.addExercise.buttonCancel')}
        </Button>
        <Button
          variant="primary"
          size="sm"
          type="submit"
          disabled={!selectedExercise || submitting}
          loading={submitting}
        >
          {submitting ? t('workout.planBuilder.addExercise.buttonAdding') : t('workout.planBuilder.addExercise.buttonAdd')}
        </Button>
      </HStack>
    </Form>
  )
}

export function AddDayForm({
  submitting,
  onCancel,
  onSubmit,
}: Readonly<{
  submitting: boolean
  onCancel: () => void
  onSubmit: (name: string) => Promise<void>
}>) {
  const { t } = useTranslation('member')
  const [name, setName] = useState('')

  return (
    <Form
      onSubmit={(event) => {
        event.preventDefault()
        void onSubmit(name)
      }}
      noValidate
      aria-label={t('workout.planBuilder.addDayTitle', 'Thêm ngày tập mới')}
      className="space-y-3 rounded-2xl border border-action-accent/15 bg-surface-card p-5"
    >
      <Text size="sm" weight="semibold">
        {t('workout.planBuilder.addDayForm.title')}
      </Text>
      <FormField label={t('workout.planBuilder.addDayForm.fieldName')} htmlFor="plan-builder-day-name" fullWidth required>
        <Input
          id="plan-builder-day-name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          maxLength={100}
          required
          autoFocus
          placeholder={t('workout.planBuilder.addDayForm.namePlaceholder')}
        />
      </FormField>
      <HStack justify="end" gap={2}>
        <Button variant="secondary" size="sm" onClick={onCancel}>
          {t('workout.planBuilder.buttonCancel')}
        </Button>
        <Button
          variant="primary"
          size="sm"
          type="submit"
          disabled={!name.trim() || submitting}
          loading={submitting}
        >
          {submitting ? t('workout.planBuilder.addDayForm.buttonAdding') : t('workout.planBuilder.addDayForm.buttonAdd')}
        </Button>
      </HStack>
    </Form>
  )
}
