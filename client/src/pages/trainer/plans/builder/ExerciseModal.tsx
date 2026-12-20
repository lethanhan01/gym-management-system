import { FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Modal } from '@/components/ui/overlay'
import { Button, SubmitButton } from '@/components/ui/actions'
import { Form, FormField, Textarea } from '@/components/ui/forms'
import { Box } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'
import { ExerciseTargetFields } from '@/components/workout/PlanBuilderUI'
import { ExerciseSearchPicker } from '@/components/workout/ExerciseSearchPicker'
import type { Exercise, WorkoutPlanDay, WorkoutPlanExercise } from '@/types/workout'

interface ExerciseModalProps {
  exerciseDay: WorkoutPlanDay | null
  selectedExercise: Exercise | null
  setSelectedExercise: (ex: Exercise | null) => void
  targetSets: number
  setTargetSets: (n: number) => void
  targetReps: number
  setTargetReps: (n: number) => void
  targetDuration: number
  setTargetDuration: (n: number) => void
  targetWeight: string
  setTargetWeight: (s: string) => void
  restSeconds: number
  setRestSeconds: (n: number) => void
  exerciseNotes: string
  setExerciseNotes: (s: string) => void
  editingPlanExercise: { day: WorkoutPlanDay; exercise: WorkoutPlanExercise } | null
  setEditingPlanExercise: (item: { day: WorkoutPlanDay; exercise: WorkoutPlanExercise } | null) => void
  submitting: boolean
  onCloseAddModal: () => void
  onAddExercise: (event: FormEvent) => void
  onCloseEditModal: () => void
  onUpdateExercise: (event: FormEvent) => void
}

export function ExerciseModal({
  exerciseDay,
  selectedExercise,
  setSelectedExercise,
  targetSets,
  setTargetSets,
  targetReps,
  setTargetReps,
  targetDuration,
  setTargetDuration,
  targetWeight,
  setTargetWeight,
  restSeconds,
  setRestSeconds,
  exerciseNotes,
  setExerciseNotes,
  editingPlanExercise,
  submitting,
  onCloseAddModal,
  onAddExercise,
  onCloseEditModal,
  onUpdateExercise,
}: Readonly<ExerciseModalProps>) {
  const { t } = useTranslation('trainer')

  return (
    <>
      {/* Add exercise to day modal */}
      <Modal
        open={Boolean(exerciseDay)}
        title={t('plans.builder.exerciseModal.title', { dayName: exerciseDay?.name ?? '' })}
        onClose={onCloseAddModal}
        footer={
          <>
            <Button
              variant="outline-white"
              onClick={onCloseAddModal}
            >
              {t('plans.builder.exerciseModal.cancel')}
            </Button>
            <SubmitButton
              form="plan-exercise-form"
              loading={submitting}
              disabled={!selectedExercise || targetSets < 1}
            >
              {t('plans.builder.exerciseModal.submit')}
            </SubmitButton>
          </>
        }
      >
        <Form id="plan-exercise-form" className="space-y-4" noValidate onSubmit={onAddExercise}>
          <Box className="space-y-2">
            <Text className="rogym-field-label">{t('plans.builder.exerciseModal.fieldExercise')}</Text>
            <ExerciseSearchPicker
              selectedExercise={selectedExercise}
              onSelectExercise={setSelectedExercise}
            />
          </Box>

          <ExerciseTargetFields
            isCardio={selectedExercise?.bodyPart?.name?.toLowerCase() === 'cardio'}
            durationMode="always"
            values={{
              sets: targetSets,
              reps: targetReps,
              duration: targetDuration,
              weight: targetWeight,
              restSeconds,
            }}
            onChange={{
              sets: setTargetSets,
              reps: setTargetReps,
              duration: setTargetDuration,
              weight: setTargetWeight,
              restSeconds: setRestSeconds,
            }}
          />
          <FormField label={t('plans.builder.exerciseModal.fieldNotes')} fullWidth>
            <Textarea
              aria-label={t('plans.builder.exerciseModal.fieldNotes')}
              className="min-h-24"
              value={exerciseNotes}
              onChange={(event) => setExerciseNotes(event.target.value)}
            />
          </FormField>
          <p className="text-xs text-fg-dim">
            {t('plans.builder.exerciseModal.hint')}
          </p>
        </Form>
      </Modal>

      {/* Edit exercise target modal */}
      <Modal
        open={Boolean(editingPlanExercise)}
        title={t('plans.builder.editExerciseModal.title', {
          name: editingPlanExercise?.exercise.exercise?.name ?? t('plans.builder.editExerciseModal.defaultName'),
        })}
        onClose={onCloseEditModal}
        footer={
          <>
            <Button
              variant="outline-white"
              onClick={onCloseEditModal}
            >
              {t('plans.builder.editExerciseModal.cancel')}
            </Button>
            <SubmitButton form="edit-plan-exercise-form" loading={submitting}>
              {t('plans.builder.editExerciseModal.submit')}
            </SubmitButton>
          </>
        }
      >
        <Form id="edit-plan-exercise-form" className="space-y-4" noValidate onSubmit={onUpdateExercise}>
          <ExerciseTargetFields
            isCardio={editingPlanExercise?.exercise.exercise?.bodyPart?.name?.toLowerCase() === 'cardio'}
            durationMode="always"
            values={{
              sets: targetSets,
              reps: targetReps,
              duration: targetDuration,
              weight: targetWeight,
              restSeconds,
            }}
            onChange={{
              sets: setTargetSets,
              reps: setTargetReps,
              duration: setTargetDuration,
              weight: setTargetWeight,
              restSeconds: setRestSeconds,
            }}
          />
          <FormField label={t('plans.builder.editExerciseModal.fieldNotes')} fullWidth>
            <Textarea
              aria-label={t('plans.builder.editExerciseModal.fieldNotes')}
              className="min-h-24"
              value={exerciseNotes}
              onChange={(event) => setExerciseNotes(event.target.value)}
            />
          </FormField>
        </Form>
      </Modal>
    </>
  )
}
