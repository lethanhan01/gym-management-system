import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  ChevronDown,
  ChevronUp,
  Clock,
  Eye,
  Pencil,
  Play,
  Trash2,
} from 'lucide-react'
import { Button } from '@/components/ui/actions'
import { Badge, Card } from '@/components/ui/data-display'
import { Box, HStack, VStack } from '@/components/ui/layout'
import { ConfirmDialog } from '@/components/ui/overlay'
import { Heading, Text } from '@/components/ui/typography'
import workoutService from '@/services/workout.service'
import type { WorkoutAssignmentSummary, WorkoutPlan, WorkoutPlanDay } from '@/types/workout'
import { cn } from '@/utils/cn'
import { DayDetailModal } from './DayDetailModal'

export interface PlanCardProps {
  assignment: WorkoutAssignmentSummary
  plan: WorkoutPlan | null
  canEdit: boolean
  isPT: boolean
  onDelete: () => void
}

export function PlanCard({
  assignment,
  plan,
  canEdit,
  isPT,
  onDelete,
}: Readonly<PlanCardProps>) {
  const navigate = useNavigate()
  const { t } = useTranslation('member')
  const [expanded, setExpanded] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [detailDay, setDetailDay] = useState<WorkoutPlanDay | null>(null)

  const totalDays = plan?.days?.length ?? assignment.plan?.days?.length ?? 0
  const totalExercises = plan?.days?.reduce((s, d) => s + (d.exercises?.length ?? 0), 0) ?? 0

  const totalEstSec =
    plan?.days?.reduce(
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
    if (!plan) return
    setDeleting(true)
    try {
      await workoutService.deletePlan(plan.planId)
      setDeleteConfirm(false)
      onDelete()
    } catch {
      // deletion error handled silently/by query refresh
    } finally {
      setDeleting(false)
    }
  }

  return (
    <Card variant="compact" className={cn('p-5', isPT ? 'border-status-success-border/40' : '')}>
      <HStack align="start" justify="between" gap={3}>
        <Box className="min-w-0 flex-1">
          <VStack align="start" gap={2}>
            <Badge tone={isPT ? 'success' : 'accent'} size="xs">
              {isPT ? t('workout.myPlan.sourceTrainer') : t('workout.myPlan.sourcePersonal')}
            </Badge>
            <Heading as="h3" size="sm" className="break-words font-bold text-fg-primary">
              {assignment.plan?.name ?? plan?.name ?? '—'}
            </Heading>
          </VStack>
          {plan?.description ? (
            <Text size="xs" tone="muted" className="mt-1">{plan.description}</Text>
          ) : null}
          <HStack gap={3} className="mt-2 text-xs text-fg-muted">
            <Text as="span" size="xs" tone="muted">
              <Text as="span" weight="semibold" tone="default">{totalDays}</Text> {t('workout.myPlan.unitDays')}
            </Text>
            {totalExercises > 0 ? (
              <Text as="span" size="xs" tone="muted">
                <Text as="span" weight="semibold" tone="default">{totalExercises}</Text> {t('workout.myPlan.unitExercises')}
              </Text>
            ) : null}
            {avgMinPerDay > 0 ? (
              <Text as="span" size="xs" tone="muted" className="inline-flex items-center gap-1">
                <Clock size={11} />
                <Text as="span" weight="semibold" tone="default">{avgMinPerDay}</Text> {t('workout.myPlan.unitMinPerDay')}
              </Text>
            ) : null}
          </HStack>
        </Box>

        <HStack gap={1} className="gap-1.5 shrink-0">
          <Button
            variant="icon"
            size="sm"
            onClick={() => navigate('/member/workout/create-session')}
            aria-label={t('workout.myPlan.actionCreateSession')}
            title={t('workout.myPlan.actionCreateSession')}
          >
            <Play size={14} />
          </Button>
          {canEdit ? (
            <Button
              variant="icon"
              size="sm"
              onClick={() => navigate(`/member/workout/builder/${assignment.planId}`)}
              aria-label={t('workout.myPlan.actionEditPlan')}
              title={t('workout.myPlan.actionEditPlan')}
            >
              <Pencil size={14} />
            </Button>
          ) : null}
          {canEdit ? (
            <Button
              variant="icon"
              size="sm"
              onClick={() => setDeleteConfirm(true)}
              aria-label={t('workout.myPlan.actionDeletePlan')}
              title={t('workout.myPlan.actionDeletePlan')}
            >
              <Trash2 size={14} />
            </Button>
          ) : null}
        </HStack>
      </HStack>

      {assignment.progress ? (
        <Box className="mt-4 rounded-xl border border-border-subtle/50 bg-bg-surface p-3.5">
          <HStack justify="between" className="mb-2 text-xs">
            <Text as="span" size="xs" weight="medium" tone="muted">{t('workout.myPlan.progressLabel')}</Text>
            <Text as="span" size="xs" weight="bold" tone="success">{assignment.progress.percentage}%</Text>
          </HStack>
          <Box className="h-2 w-full overflow-hidden rounded-full bg-bg-elevated">
            <Box
              className="h-full rounded-full bg-status-success-solid transition-all duration-500"
              style={{ width: `${Math.min(100, Math.max(0, assignment.progress.percentage))}%` }}
            />
          </Box>
          <HStack justify="between" className="mt-2 text-[11px] text-fg-muted">
            <Text as="span" size="xs" tone="muted" className="text-[11px]">
              {t('workout.myPlan.progressSets', {
                completed: assignment.progress.completedSets,
                total: assignment.progress.totalTargetSets,
              })}
            </Text>
            <Text as="span" size="xs" tone="muted" className="text-[11px]">
              {t('workout.myPlan.progressDays', {
                completed: assignment.progress.completedDays,
                total: assignment.progress.totalDays,
              })}
            </Text>
          </HStack>
        </Box>
      ) : null}

      <Button
        variant="text-accent"
        size="xs"
        className="mt-3"
        leftIcon={expanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
        onClick={() => setExpanded((v) => !v)}
      >
        {expanded ? t('workout.myPlan.buttonHideDetail') : t('workout.myPlan.buttonShowDetail')}
      </Button>

      {expanded && plan?.days ? (
        <Box className="border-t border-border-subtle/50 mt-3">
          {[...plan.days]
            .sort((a, b) => a.dayNumber - b.dayNumber)
            .map((day) => (
              <HStack
                key={day.planDayId}
                justify="between"
                gap={3}
                className="px-3 py-3 border-b border-border-subtle/40 last:border-b-0"
              >
                <Box className="min-w-0 flex-1">
                  <Text size="sm" weight="medium" tone="default" className="break-words">{day.name}</Text>
                  <Text size="xs" tone="muted">{t('workout.myPlan.exerciseCount', { count: day.exercises?.length ?? 0 })}</Text>
                </Box>
                <Button
                  variant="icon"
                  size="xs"
                  onClick={() => setDetailDay(day)}
                  aria-label={t('workout.myPlan.buttonDayDetailAria', { name: day.name })}
                  title={t('workout.myPlan.buttonDayDetailAria', { name: day.name })}
                >
                  <Eye size={14} />
                </Button>
              </HStack>
            ))}
        </Box>
      ) : null}

      <DayDetailModal
        detailDay={detailDay}
        onClose={() => setDetailDay(null)}
      />

      <ConfirmDialog
        open={deleteConfirm}
        title={t('workout.myPlan.buttonDeletePlan')}
        description={t('workout.myPlan.deleteSavedConfirm')}
        variant="danger"
        loading={deleting}
        onClose={() => setDeleteConfirm(false)}
        onConfirm={() => void handleDelete()}
      />
    </Card>
  )
}
