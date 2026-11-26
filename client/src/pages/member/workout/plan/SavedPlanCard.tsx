import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  Archive,
  ChevronDown,
  ChevronUp,
  Clock,
  Eye,
  Pencil,
  Trash2,
} from 'lucide-react'
import { Button } from '@/components/ui/actions'
import { Badge, Card } from '@/components/ui/data-display'
import { Box, HStack, VStack } from '@/components/ui/layout'
import { ConfirmDialog } from '@/components/ui/overlay'
import { Heading, Text } from '@/components/ui/typography'
import workoutService from '@/services/workout.service'
import type { WorkoutPlan } from '@/types/workout'

export interface SavedPlanCardProps {
  plan: WorkoutPlan
  hasPtPlan: boolean
  onApply: (p: WorkoutPlan) => void
  onDelete: () => void
}

export function SavedPlanCard({
  plan,
  hasPtPlan,
  onApply,
  onDelete,
}: Readonly<SavedPlanCardProps>) {
  const navigate = useNavigate()
  const { t } = useTranslation('member')
  const [expanded, setExpanded] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const isArchived = plan.status === 'archived'
  const totalDays = plan.days?.length ?? 0
  const totalExercises = plan.days?.reduce((s, d) => s + (d.exercises?.length ?? 0), 0) ?? 0
  const totalEstSec =
    plan.days?.reduce(
      (s, d) =>
        s +
        (d.exercises?.reduce((es, ex) => {
          const setTime = (ex.targetDurationSec ?? 30) * ex.targetSets
          const restTime = (ex.restSeconds ?? 60) * (ex.targetSets - 1)
          return es + setTime + restTime
        }, 0) ?? 0),
      0
    ) ?? 0
  const avgMinPerDay = totalDays > 0 ? Math.round(totalEstSec / totalDays / 60) : 0

  async function handleDelete() {
    setDeleting(true)
    try {
      await workoutService.deletePlan(plan.planId)
      setDeleteConfirm(false)
      onDelete()
    } catch {
      // handled
    } finally {
      setDeleting(false)
    }
  }

  let planStatusLabel = t('workout.myPlan.savedPlanPaused')
  if (isArchived) {
    planStatusLabel = t('workout.myPlan.savedPlanArchived')
  } else if (plan.status === 'draft') {
    planStatusLabel = t('workout.myPlan.savedPlanDraft')
  }

  return (
    <Card variant="compact" className="p-5">
      <HStack align="start" justify="between" gap={3}>
        <Box className="min-w-0 flex-1">
          <VStack align="start" gap={2}>
            <Badge tone="neutral" size="xs" leftIcon={<Archive size={10} />}>
              {planStatusLabel}
            </Badge>
            <Heading as="h3" size="sm" className="break-words font-bold text-fg-primary">
              {plan.name}
            </Heading>
          </VStack>
          {plan.description ? (
            <Text size="xs" tone="muted" className="mt-1">
              {plan.description}
            </Text>
          ) : null}
          <HStack gap={3} className="mt-2 text-xs text-fg-muted">
            <Text as="span" size="xs" tone="muted">
              <Text as="span" weight="semibold" tone="default">
                {totalDays}
              </Text>{' '}
              {t('workout.myPlan.unitDays')}
            </Text>
            {totalExercises > 0 ? (
              <Text as="span" size="xs" tone="muted">
                <Text as="span" weight="semibold" tone="default">
                  {totalExercises}
                </Text>{' '}
                {t('workout.myPlan.unitExercises')}
              </Text>
            ) : null}
            {avgMinPerDay > 0 ? (
              <Text as="span" size="xs" tone="muted" className="inline-flex items-center gap-1">
                <Clock size={11} />
                <Text as="span" weight="semibold" tone="default">
                  {avgMinPerDay}
                </Text>{' '}
                {t('workout.myPlan.unitMinPerDay')}
              </Text>
            ) : null}
          </HStack>
        </Box>

        <HStack wrap="wrap" justify="end" gap={1} className="gap-1.5 shrink-0">
          {!hasPtPlan ? (
            <Button
              variant="primary"
              size="xs"
              onClick={() => onApply(plan)}
            >
              {t('workout.myPlan.buttonApply')}
            </Button>
          ) : null}
          {isArchived ? (
            <Button
              variant="secondary"
              size="xs"
              leftIcon={<Eye size={13} />}
              onClick={() => navigate(`/member/workout/builder/${plan.planId}`)}
            >
              {t('workout.myPlan.buttonView')}
            </Button>
          ) : (
            <Button
              variant="icon"
              size="sm"
              onClick={() => navigate(`/member/workout/builder/${plan.planId}`)}
              aria-label={t('workout.myPlan.actionEditPlan')}
              title={t('workout.myPlan.actionEditPlan')}
            >
              <Pencil size={14} />
            </Button>
          )}
          <Button
            variant="icon"
            size="sm"
            onClick={() => setDeleteConfirm(true)}
            aria-label={t('workout.myPlan.buttonDelete')}
            title={t('workout.myPlan.buttonDelete')}
          >
            <Trash2 size={14} />
          </Button>
        </HStack>
      </HStack>

      <Button
        variant="text-accent"
        size="xs"
        className="mt-3"
        leftIcon={expanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
        onClick={() => setExpanded((v) => !v)}
      >
        {expanded ? t('workout.myPlan.buttonHideDetail') : t('workout.myPlan.buttonShowDetail')}
      </Button>

      {expanded && plan.days ? (
        <Box className="border-t border-border-subtle/50 mt-3">
          {[...plan.days]
            .sort((a, b) => a.dayNumber - b.dayNumber)
            .map((day) => (
              <Box key={day.planDayId} className="px-3 py-3 border-b border-border-subtle/40 last:border-b-0">
                <Text as="p" size="sm" weight="medium" tone="default">
                  {day.name}
                </Text>
                <Text as="p" size="xs" tone="muted">
                  {t('workout.myPlan.exerciseCount', { count: day.exercises?.length ?? 0 })}
                </Text>
                {[...(day.exercises ?? [])]
                  .sort((a, b) => a.orderIndex - b.orderIndex)
                  .map((ex, exIdx) => {
                    const isCardio = ex.exercise?.bodyPart?.name?.toLowerCase() === 'cardio'
                    return (
                      <HStack key={ex.planExerciseId} gap={2} className="mt-1 py-1">
                        <Text
                          as="span"
                          className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-[10px] font-bold bg-action-accent/10 text-action-accent"
                        >
                          {exIdx + 1}
                        </Text>
                        <Text size="sm" tone="default">
                          {ex.exercise?.name ?? '—'}
                        </Text>
                        <Text size="xs" tone="muted">
                          {ex.targetSets}×
                          {isCardio
                            ? `${ex.targetDurationSec ?? 0}s`
                            : `${ex.targetReps ?? 0} reps`}
                        </Text>
                      </HStack>
                    )
                  })}
              </Box>
            ))}
        </Box>
      ) : null}

      <ConfirmDialog
        open={deleteConfirm}
        title={t('workout.myPlan.buttonDelete')}
        description={t('workout.myPlan.deleteSavedConfirm')}
        variant="danger"
        loading={deleting}
        onClose={() => setDeleteConfirm(false)}
        onConfirm={() => void handleDelete()}
      />
    </Card>
  )
}
