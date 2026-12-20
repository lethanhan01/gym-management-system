import { useTranslation } from 'react-i18next'
import { Box, Flex, HStack, VStack } from '@/components/ui/layout'
import { Modal } from '@/components/ui/overlay'
import { Text } from '@/components/ui/typography'
import type { WorkoutPlanDay } from '@/types/workout'

export interface DayDetailModalProps {
  detailDay: WorkoutPlanDay | null
  onClose: () => void
}

export function DayDetailModal({ detailDay, onClose }: Readonly<DayDetailModalProps>) {
  const { t } = useTranslation('member')

  if (!detailDay) return null

  return (
    <Modal
      open={Boolean(detailDay)}
      title={detailDay.name}
      size="md"
      onClose={onClose}
    >
      <Box>
        <Text as="p" size="xs" tone="muted" className="mb-4">
          {t('workout.myPlan.exerciseCount', { count: detailDay.exercises?.length ?? 0 })}
        </Text>
        <VStack gap={2}>
          {[...(detailDay.exercises ?? [])]
            .sort((a, b) => a.orderIndex - b.orderIndex)
            .map((ex, i) => {
              const isCardio = ex.exercise?.bodyPart?.name?.toLowerCase() === 'cardio'
              return (
                <HStack
                  key={ex.planExerciseId}
                  gap={3}
                  className="rounded-xl px-4 py-3 border border-line-subtle/40 opacity-75"
                >
                  <Flex align="center" justify="center" className="h-7 w-7 shrink-0 rounded-lg text-xs font-bold bg-action-accent/10 text-action-accent">
                    {i + 1}
                  </Flex>
                  <Box className="min-w-0 flex-1">
                    <Text as="p" size="sm" weight="semibold" tone="default" className="truncate">
                      {ex.exercise?.name ?? t('workout.myPlan.exerciseFallback')}
                    </Text>
                    <Text as="p" size="xs" tone="muted" className="mt-0.5">
                      {ex.targetSets} sets ·{' '}
                      {isCardio
                        ? `${ex.targetDurationSec ?? 0} ${t('workout.myPlan.unitSeconds')}`
                        : `${ex.targetReps ?? 0} reps`}
                      {ex.targetWeightKg ? ` · ${Number(ex.targetWeightKg)} kg` : ''}
                    </Text>
                  </Box>
                </HStack>
              )
            })}
        </VStack>
      </Box>
    </Modal>
  )
}
