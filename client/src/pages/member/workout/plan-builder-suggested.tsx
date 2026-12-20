import { memo, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ChevronDown, ChevronUp, Clock } from 'lucide-react'
import type { WorkoutPlan } from '@/types/workout'
import { Button } from '@/components/ui/actions'
import { Badge, Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/data-display'
import { Box, HStack } from '@/components/ui/layout'
import { Modal } from '@/components/ui/overlay'
import { Text } from '@/components/ui/typography'
import { formatSec } from './plan-builder-utils'

export const SuggestedPlanCard = memo(function SuggestedPlanCard({
  plan,
  onUse,
}: {
  plan: WorkoutPlan
  onUse: (p: WorkoutPlan) => void
}) {
  const { t } = useTranslation('member')
  const [expanded, setExpanded] = useState(false)
  const { totalDays, totalExercises, totalEstimated, sortedDays } = useMemo(() => {
    const days = [...(plan.days ?? [])].sort((a, b) => a.dayNumber - b.dayNumber)
    const exerciseCount = days.reduce((sum, day) => sum + (day.exercises?.length ?? 0), 0)
    const estimatedSeconds = days.reduce(
      (sum, day) =>
        sum +
        (day.exercises?.reduce((exerciseSum, exercise) => {
          const setTime = (exercise.targetDurationSec ?? 30) * exercise.targetSets
          const restTime = (exercise.restSeconds ?? 60) * (exercise.targetSets - 1)
          return exerciseSum + setTime + restTime
        }, 0) ?? 0),
      0,
    )
    return {
      totalDays: days.length,
      totalExercises: exerciseCount,
      totalEstimated: Math.round(estimatedSeconds / 60),
      sortedDays: days,
    }
  }, [plan.days])

  return (
    <Card variant="compact" padding="none" className="overflow-hidden">
      <Box className="p-4 sm:p-5">
        <CardHeader
          responsive
          eyebrow={
            <Badge tone="success" size="xs">
              PT
            </Badge>
          }
          actions={
            <Button
              variant="primary"
              size="sm"
              className="w-full sm:w-auto"
              onClick={() => onUse(plan)}
            >
              {t('workout.planBuilder.buttonUsePlan')}
            </Button>
          }
        >
          <CardTitle size="md" as="h3" className="text-fg-primary">
            {plan.name}
          </CardTitle>
          {plan.description && (
            <CardDescription className="mt-1">
              {plan.description}
            </CardDescription>
          )}
        </CardHeader>

        <HStack wrap="wrap" gap={4} className="mt-4 text-xs text-fg-muted">
          <Text as="span" size="xs">
            <Text as="span" weight="semibold" tone="default">{totalDays}</Text> {t('workout.planBuilder.unitDays')}
          </Text>
          <Text as="span" size="xs">
            <Text as="span" weight="semibold" tone="default">{totalExercises}</Text> {t('workout.planBuilder.unitExercises')}
          </Text>
          {totalEstimated > 0 && (
            <HStack gap={1}>
              <Clock size={12} />
              <Text as="span" size="xs">
                <Text as="span" weight="semibold" tone="default">{totalEstimated}</Text> {t('workout.planBuilder.unitMinPerDay')}
              </Text>
            </HStack>
          )}
        </HStack>

        <Button
          variant="plain"
          size="compact"
          type="button"
          className="mt-3.5 flex items-center gap-1 text-xs font-semibold text-action-accent hover:underline"
          onClick={() => setExpanded((v) => !v)}
        >
          {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          {expanded ? t('workout.planBuilder.buttonHideDetail') : t('workout.planBuilder.buttonShowDetail')}
        </Button>
      </Box>

      {expanded && (
        <Box className="border-t border-action-accent/15 bg-surface-card-inset/50">
          {sortedDays.map((day) => (
            <Box key={day.planDayId} className="border-b border-line-subtle/50 px-4 py-3.5 sm:px-5 sm:py-4 last:border-b-0">
              <Text as="p" size="xs" weight="bold" tone="accent" className="mb-2 uppercase tracking-wider">
                {t('workout.planBuilder.dayLabel', { n: day.dayNumber, name: day.name })}
              </Text>
              {[...(day.exercises ?? [])]
                .sort((a, b) => a.orderIndex - b.orderIndex)
                .map((ex, i) => (
                  <HStack key={ex.planExerciseId} gap={3} className="py-1.5">
                    <Text
                      as="span"
                      className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-surface-elevated text-[10px] font-bold text-fg-primary"
                    >
                      {i + 1}
                    </Text>
                    <Box className="min-w-0 flex-1">
                      <Text size="sm" weight="medium">
                        {ex.exercise?.name ?? '—'}
                      </Text>
                      <Text size="xs" tone="muted" className="ml-2">
                        {ex.targetSets} sets ·{' '}
                        {ex.targetReps
                          ? `${ex.targetReps} reps`
                          : (formatSec(ex.targetDurationSec) ?? '—')}
                        {ex.targetWeightKg ? ` · ${Number(ex.targetWeightKg)}kg` : ''}
                        {ex.restSeconds ? ` · nghỉ ${ex.restSeconds}s` : ''}
                      </Text>
                    </Box>
                    {ex.exercise?.targetMuscle && (
                      <Text size="xs" tone="muted" className="shrink-0">
                        {ex.exercise.targetMuscle.name}
                      </Text>
                    )}
                  </HStack>
                ))}
              {!day.exercises?.length && (
                <Text size="xs" tone="muted">{t('workout.planBuilder.noExercisesInDay')}</Text>
              )}
            </Box>
          ))}
        </Box>
      )}
    </Card>
  )
})

export function SuggestedPlanReplaceModal({
  pendingPlan,
  existingPlanName,
  submitting,
  onCancel,
  onConfirm,
}: Readonly<{
  pendingPlan: WorkoutPlan | null
  existingPlanName: string
  submitting: boolean
  onCancel: () => void
  onConfirm: (plan: WorkoutPlan) => void
}>) {
  const { t } = useTranslation('member')

  return (
    <Modal
      open={Boolean(pendingPlan)}
      onClose={onCancel}
      title={t('workout.planBuilder.replaceModal.title')}
      size="sm"
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onCancel}>
            {t('workout.planBuilder.replaceModal.buttonCancel')}
          </Button>
          <Button
            variant="primary"
            size="sm"
            disabled={submitting}
            loading={submitting}
            onClick={() => pendingPlan && onConfirm(pendingPlan)}
          >
            {submitting ? t('workout.planBuilder.processingBtn') : t('workout.planBuilder.replaceModal.buttonApply')}
          </Button>
        </>
      }
    >
      <Text size="sm" tone="muted">
        {t('workout.planBuilder.replaceModal.body', { name: existingPlanName })}
      </Text>
    </Modal>
  )
}
