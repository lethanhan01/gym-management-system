import { useTranslation } from 'react-i18next'
import { Dumbbell } from 'lucide-react'
import { Button } from '@/components/ui/actions'
import { DescriptionList, Image } from '@/components/ui/data-display'
import { Box } from '@/components/ui/layout'
import { Modal } from '@/components/ui/overlay'
import { Text } from '@/components/ui/typography'
import { type Exercise } from '@/services/workout.service'

interface ExerciseDetailModalProps {
  exercise: Exercise | null
  onClose: () => void
  onAddToBuilder: () => void
}

export function ExerciseDetailModal({
  exercise,
  onClose,
  onAddToBuilder,
}: ExerciseDetailModalProps) {
  const { t } = useTranslation('member')

  if (!exercise) return null

  return (
    <Modal
      open={Boolean(exercise)}
      onClose={onClose}
      title={exercise.name}
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            {t('workout.exercises.buttonClose')}
          </Button>
          <Button
            variant="primary"
            onClick={onAddToBuilder}
            leftIcon={<Dumbbell size={14} />}
          >
            {t('workout.exercises.buttonAddToBuilder')}
          </Button>
        </>
      }
    >
      {exercise.gifUrl || exercise.imageUrl ? (
        <Image
          src={exercise.gifUrl || exercise.imageUrl}
          alt={t('workout.exercises.imageAlt', { name: exercise.name })}
          aspectRatio="16/9"
          fit="contain"
          radius="xl"
          className="max-h-64 sm:max-h-80 p-2 sm:p-3"
          containerClassName="mb-4 border border-border-subtle"
        />
      ) : null}

      <Text as="p" variant="overline" tone="accent" className="mb-2">
        {exercise.targetMuscle?.name ?? '—'}
      </Text>

      {exercise.description ? (
        <Text as="p" variant="body" size="sm" tone="neutral" className="mb-4 leading-7">
          {exercise.description}
        </Text>
      ) : null}

      {exercise.instructions && exercise.instructions.length > 0 ? (
        <Box className="max-h-48 overflow-y-auto pr-2 mb-4">
          <Text as="p" size="sm" weight="semibold" className="mb-2 text-fg-primary">
            {t('workout.exercises.fieldInstructions', 'Instructions')}
          </Text>
          <ol className="list-decimal space-y-1.5 pl-5 text-sm leading-6 text-fg-secondary">
            {exercise.instructions.map((step) => (
              <li key={step} className="pl-1">
                {step}
              </li>
            ))}
          </ol>
        </Box>
      ) : null}

      <DescriptionList
        layout="grid"
        columns={2}
        gap="md"
        className="mt-2"
        items={[
          {
            id: 'detail-body-part',
            term: t('workout.exercises.fieldBodyPart', 'Body Part'),
            details: exercise.bodyPart?.name ?? '—',
          },
          {
            id: 'detail-equipment',
            term: t('workout.exercises.fieldEquipment', 'Equipment'),
            details: exercise.equipment?.name ?? t('workout.exercises.equipmentNone', 'None'),
          },
        ]}
      />
    </Modal>
  )
}
