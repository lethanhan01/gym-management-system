import { Dumbbell } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { Exercise } from '@/types/workout'
import { Image } from '@/components/ui/data-display'
import { Box, Flex } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'

export interface ExercisePickerPreviewProps {
  selectedExercise: Exercise
}

export function ExercisePickerPreview({
  selectedExercise,
}: Readonly<ExercisePickerPreviewProps>) {
  const { t } = useTranslation(['trainer', 'member', 'common'])

  return (
    <Flex
      as="article"
      align="center"
      className="gap-3.5 rounded-xl border border-line-accent-subtle bg-action-accent-soft p-3 text-xs"
    >
      {selectedExercise.gifUrl || selectedExercise.imageUrl ? (
        <Flex
          align="center"
          justify="center"
          className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-surface-card p-1 border border-line-subtle"
        >
          <Image
            src={selectedExercise.gifUrl || selectedExercise.imageUrl}
            alt={selectedExercise.name}
            aspectRatio="1/1"
            fit="contain"
            className="h-full w-full"
            containerClassName="h-full w-full"
            fallbackIcon={<Dumbbell size={24} className="text-fg-subtle" />}
          />
        </Flex>
      ) : (
        <Flex
          align="center"
          justify="center"
          className="h-16 w-16 shrink-0 rounded-lg bg-surface-sunken border border-line-subtle"
        >
          <Dumbbell size={24} className="text-fg-subtle" aria-hidden="true" />
        </Flex>
      )}

      <Box className="min-w-0 flex-1 space-y-1">
        <Flex align="center" justify="between" gap={2}>
          <p className="font-bold text-fg-primary truncate">{selectedExercise.name}</p>
          <Text className="shrink-0 rounded-md bg-action-accent-soft px-1.5 py-0.5 text-[10px] font-semibold text-status-success-fg">
            {t('plans.builder.exerciseModal.selected', { defaultValue: 'Đã chọn' })}
          </Text>
        </Flex>
        <p className="text-[11px] text-fg-subtle">
          {selectedExercise.targetMuscle?.name ?? '—'} ·{' '}
          {selectedExercise.bodyPart?.name ?? '—'} ·{' '}
          {selectedExercise.equipment?.name ??
            t('workout.exercises.equipmentNone', { defaultValue: 'Không thiết bị' })}
        </p>
        {selectedExercise.description && (
          <p className="line-clamp-2 text-[11px] text-fg-secondary">
            {selectedExercise.description}
          </p>
        )}
      </Box>
    </Flex>
  )
}
