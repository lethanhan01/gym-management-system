import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Minus, Plus } from 'lucide-react'
import { Button } from '@/components/ui/actions'
import { FormField, Input } from '@/components/ui/forms'
import { Box, Grid, HStack, VStack } from '@/components/ui/layout'
import { Modal } from '@/components/ui/overlay'
import { Heading, Text } from '@/components/ui/typography'
import type { WorkoutPlanDay } from '@/types/workout'
import { makeSessionDayConfig, makeSessionSetConfig } from './sessionTargets'
import type { SessionDayConfig, SessionSetConfig } from './types'

export function SessionConfigModal({
  day,
  initialConfig,
  onClose,
  onSave,
}: Readonly<{
  day: WorkoutPlanDay
  initialConfig?: SessionDayConfig
  onClose: () => void
  onSave: (config: SessionDayConfig) => void
}>) {
  const { t } = useTranslation('member')
  const [config, setConfig] = useState(() => makeSessionDayConfig(day, initialConfig))
  const exercises = day.exercises ? [...day.exercises].sort((a, b) => a.orderIndex - b.orderIndex) : []

  function updateSet(
    planExerciseId: string,
    setIndex: number,
    field: keyof SessionSetConfig,
    value: string,
  ) {
    setConfig((previous) => ({
      ...previous,
      [planExerciseId]: {
        ...previous[planExerciseId],
        sets: previous[planExerciseId].sets.map((set, index) =>
          index === setIndex ? { ...set, [field]: value } : set,
        ),
      },
    }))
  }

  function updateRest(planExerciseId: string, value: string) {
    setConfig((previous) => ({
      ...previous,
      [planExerciseId]: { ...previous[planExerciseId], restSeconds: Number(value) },
    }))
  }

  function addSet(planExerciseId: string, fallback: SessionSetConfig) {
    setConfig((previous) => {
      const exerciseConfig = previous[planExerciseId]
      const source = exerciseConfig.sets[exerciseConfig.sets.length - 1] ?? fallback
      return {
        ...previous,
        [planExerciseId]: { ...exerciseConfig, sets: [...exerciseConfig.sets, { ...source, id: crypto.randomUUID() }] },
      }
    })
  }

  function removeSet(planExerciseId: string, setIndex: number) {
    setConfig((previous) => {
      const exerciseConfig = previous[planExerciseId]
      if (exerciseConfig.sets.length <= 1) return previous
      return {
        ...previous,
        [planExerciseId]: {
          ...exerciseConfig,
          sets: exerciseConfig.sets.filter((_, index) => index !== setIndex),
        },
      }
    })
  }

  return (
    <Modal
      open
      size="xl"
      title={t('workout.createSession.editModalTitle', { name: day.name })}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            {t('workout.createSession.buttonCancelEdit')}
          </Button>
          <Button variant="primary" onClick={() => onSave(config)}>
            {t('workout.createSession.buttonSaveEdit')}
          </Button>
        </>
      }
    >
      <Text as="p" size="sm" tone="muted" className="mb-5">
        {t('workout.createSession.editModalDescription')}
      </Text>
      <VStack gap={5}>
        {exercises.map((exercise) => {
          const currentConfig = config[exercise.planExerciseId]
          const isCardio = exercise.exercise?.bodyPart?.name?.toLowerCase() === 'cardio'
          if (!currentConfig) return null

          return (
            <Box as="section" key={exercise.planExerciseId} className="rounded-xl border border-line-subtle bg-surface-card-inset p-4">
              <Heading as="h3" size="xs" className="mb-4 text-sm font-semibold text-fg-primary">
                {exercise.exercise?.name ?? t('workout.session.defaultExerciseName')}
              </Heading>
              <VStack gap={3}>
                {currentConfig.sets.map((set, setIndex) => (
                  <Box key={`set-${exercise.planExerciseId}-${setIndex}`} className="rounded-lg border border-line-subtle/50 bg-surface-elevated/40 p-3">
                    <HStack justify="between" gap={3} className="mb-3">
                      <Text size="sm" weight="medium" tone="default">
                        {t('workout.createSession.setLabel', { number: setIndex + 1 })}
                      </Text>
                      <Button
                        variant="icon"
                        size="sm"
                        disabled={currentConfig.sets.length <= 1}
                        onClick={() => removeSet(exercise.planExerciseId, setIndex)}
                        aria-label={t('workout.createSession.buttonRemoveSet', { number: setIndex + 1 })}
                        leftIcon={<Minus size={14} />}
                      />
                    </HStack>
                    <Grid cols={1} mdCols={2} gap={3}>
                      <FormField
                        label={isCardio ? t('workout.createSession.fieldDuration') : t('workout.createSession.fieldReps')}
                        htmlFor={`set-${exercise.planExerciseId}-${setIndex}-reps`}
                      >
                        <Input
                          id={`set-${exercise.planExerciseId}-${setIndex}-reps`}
                          aria-label={isCardio ? t('workout.createSession.fieldDuration') : t('workout.createSession.fieldReps')}
                          type="number"
                          min={0}
                          required
                          value={isCardio ? set.actualDurationSec : set.actualReps}
                          onChange={(event) => updateSet(
                            exercise.planExerciseId,
                            setIndex,
                            isCardio ? 'actualDurationSec' : 'actualReps',
                            event.target.value,
                          )}
                        />
                      </FormField>
                      <FormField
                        label={t('workout.createSession.fieldWeight')}
                        htmlFor={`set-${exercise.planExerciseId}-${setIndex}-weight`}
                      >
                        <Input
                          id={`set-${exercise.planExerciseId}-${setIndex}-weight`}
                          aria-label={t('workout.createSession.fieldWeight')}
                          type="number"
                          min={0}
                          step={0.25}
                          placeholder="0"
                          value={set.actualWeightKg}
                          onChange={(event) => updateSet(exercise.planExerciseId, setIndex, 'actualWeightKg', event.target.value)}
                        />
                      </FormField>
                    </Grid>
                  </Box>
                ))}
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => addSet(exercise.planExerciseId, makeSessionSetConfig(exercise))}
                  leftIcon={<Plus size={14} />}
                >
                  {t('workout.createSession.buttonAddSet')}
                </Button>
                <FormField
                  label={t('workout.createSession.fieldRestSeconds')}
                  htmlFor={`exercise-${exercise.planExerciseId}-rest`}
                >
                  <Input
                    id={`exercise-${exercise.planExerciseId}-rest`}
                    aria-label={t('workout.createSession.fieldRestSeconds')}
                    type="number"
                    min={0}
                    required
                    value={String(currentConfig.restSeconds)}
                    onChange={(event) => updateRest(exercise.planExerciseId, event.target.value)}
                  />
                </FormField>
              </VStack>
            </Box>
          )
        })}
      </VStack>
    </Modal>
  )
}
