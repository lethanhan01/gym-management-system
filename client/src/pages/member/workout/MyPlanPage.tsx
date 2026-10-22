import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Archive,
  ChevronDown,
  ChevronUp,
  Clock,
  ClipboardList,
  Dumbbell,
  Eye,
  List,
  Pencil,
  Play,
  Trash2,
} from 'lucide-react'
import { Button } from '@/components/ui/actions'
import { Badge, Card } from '@/components/ui/data-display'
import { Box, Flex, Grid, HStack, Page, PageEmptyState, PageErrorState, PageHeader, PageSkeleton, VStack } from '@/components/ui/layout'
import { ConfirmDialog, Modal } from '@/components/ui/overlay'
import { Heading, Text } from '@/components/ui/typography'

import workoutService, {
  type WorkoutAssignmentSummary,
  type WorkoutPlan,
  type WorkoutPlanDay,
} from '@/services/workout.service'
import { useAuthStore } from '@/stores/authStore'
import { useTranslation } from 'react-i18next'
import { cn } from '@/utils/cn'

// ── Active plan card (assignments) ────────────────────────────────────────────

function PlanCard({
  assignment,
  plan,
  canEdit,
  isPT,
  onDelete,
}: Readonly<{
  assignment: WorkoutAssignmentSummary
  plan: WorkoutPlan | null
  canEdit: boolean
  isPT: boolean
  onDelete: () => void
}>) {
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
            aria-label="Tạo buổi tập"
            title="Tạo buổi tập"
          >
            <Play size={14} />
          </Button>
          {canEdit ? (
            <Button
              variant="icon"
              size="sm"
              onClick={() => navigate(`/member/workout/builder/${assignment.planId}`)}
              aria-label="Sửa plan"
              title="Sửa plan"
            >
              <Pencil size={14} />
            </Button>
          ) : null}
          {canEdit ? (
            <Button
              variant="icon"
              size="sm"
              onClick={() => setDeleteConfirm(true)}
              aria-label="Xóa plan"
              title="Xóa plan"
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

      {detailDay ? (
        <Modal
          open={Boolean(detailDay)}
          title={detailDay.name}
          size="md"
          onClose={() => setDetailDay(null)}
        >
          <Box>
            <Text size="xs" tone="muted" className="mb-4">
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
                      className="rounded-xl px-4 py-3 border border-border-subtle/40 opacity-75"
                    >
                      <Flex align="center" justify="center" className="h-7 w-7 shrink-0 rounded-lg text-xs font-bold bg-action-accent/10 text-action-accent">
                        {i + 1}
                      </Flex>
                      <Box className="min-w-0 flex-1">
                        <Text size="sm" weight="semibold" tone="default" className="truncate">
                          {ex.exercise?.name ?? t('workout.myPlan.exerciseFallback')}
                        </Text>
                        <Text size="xs" tone="muted" className="mt-0.5">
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
      ) : null}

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

// ── Saved (archived) plan card ─────────────────────────────────────────────────

function SavedPlanCard({
  plan,
  hasPtPlan,
  onApply,
  onDelete,
}: Readonly<{
  plan: WorkoutPlan
  hasPtPlan: boolean
  onApply: (p: WorkoutPlan) => void
  onDelete: () => void
}>) {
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
              aria-label="Sửa plan"
              title="Sửa plan"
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

// ── Main page ──────────────────────────────────────────────────────────────────

export default function MyPlanPage() {
  const navigate = useNavigate()
  const { t } = useTranslation('member')
  const user = useAuthStore((state) => state.user)
  const memberId = user?.memberId ? String(user.memberId) : undefined

  const [assignments, setAssignments] = useState<WorkoutAssignmentSummary[]>([])
  const [fullPlans, setFullPlans] = useState<Map<string, WorkoutPlan>>(new Map())
  const [memberPlans, setMemberPlans] = useState<WorkoutPlan[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [applyingPlan, setApplyingPlan] = useState(false)

  const load = useCallback(async () => {
    if (!memberId) {
      setLoading(false)
      return
    }
    setLoading(true)
    setError(null)
    try {
      const [all, ownPlans] = await Promise.all([
        workoutService.getAssignments(memberId),
        workoutService.getPlans(),
      ])
      setAssignments(all)
      setMemberPlans(ownPlans)

      const active = all.filter((a) => a.status === 'active')
      const pairs = await Promise.all(
        active.map(async (a) => {
          try {
            const plan = await workoutService.getPlan(a.planId)
            return [a.planId, plan] as const
          } catch {
            return null
          }
        })
      )
      const planMap = new Map<string, WorkoutPlan>()
      for (const pair of pairs) {
        if (pair) planMap.set(pair[0], pair[1])
      }
      setFullPlans(planMap)
    } catch {
      setError(t('workout.myPlan.errorLoad'))
    } finally {
      setLoading(false)
    }
  }, [memberId, t])

  useEffect(() => {
    void load()
  }, [load])

  const activeAssignments = useMemo(
    () => assignments.filter((a) => a.status === 'active'),
    [assignments]
  )
  const ptPlans = useMemo(
    () => activeAssignments.filter((a) => !!a.assignedByStaffId),
    [activeAssignments]
  )
  const selfPlans = useMemo(
    () => activeAssignments.filter((a) => !a.assignedByStaffId),
    [activeAssignments]
  )
  const hasPtPlan = ptPlans.length > 0

  // Saved plans: member-created plans NOT currently active as a self-assignment
  const activeSelfPlanIds = useMemo(
    () => new Set(selfPlans.map((a) => a.planId)),
    [selfPlans]
  )
  const savedPlans = useMemo(
    () => memberPlans.filter((p) => !activeSelfPlanIds.has(p.planId)),
    [memberPlans, activeSelfPlanIds]
  )

  async function handleApplySavedPlan(plan: WorkoutPlan) {
    if (!memberId) return
    setApplyingPlan(true)
    try {
      if (plan.status !== 'active') {
        await workoutService.updatePlan(plan.planId, { status: 'active' })
      }
      const today = new Date()
      const startDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
      await workoutService.assignPlan(memberId, {
        planId: Number(plan.planId),
        startDate,
      })
      await load()
    } catch {
      // silently reload - backend will return error if PT plan blocks it
      await load()
    } finally {
      setApplyingPlan(false)
    }
  }

  if (loading)
    return (
      <Page>
        <PageHeader eyebrow={t('workout.myPlan.eyebrow')} title={t('workout.myPlan.pageTitle')} />
        <PageSkeleton rows={6} />
      </Page>
    )

  if (error)
    return (
      <Page>
        <PageHeader eyebrow={t('workout.myPlan.eyebrow')} title={t('workout.myPlan.pageTitle')} />
        <PageErrorState message={error} onRetry={load} />
      </Page>
    )

  const hasAnything = activeAssignments.length > 0 || savedPlans.length > 0

  return (
    <Page>
      <PageHeader
        eyebrow={t('workout.myPlan.eyebrow')}
        title={t('workout.myPlan.pageTitle')}
        description={t('workout.myPlan.description')}
        actions={
          <Button
            variant="primary"
            leftIcon={<Dumbbell size={15} />}
            onClick={() => navigate('/member/workout/builder')}
          >
            {t('workout.myPlan.buttonCreateNew')}
          </Button>
        }
      />

      {!hasAnything ? (
        <PageEmptyState
          title={t('workout.myPlan.emptyTitle')}
          description={t('workout.myPlan.emptyDescription')}
          action={
            <Button
              variant="primary"
              leftIcon={<Dumbbell size={15} />}
              onClick={() => navigate('/member/workout/builder')}
            >
              {t('workout.myPlan.buttonCreatePersonal')}
            </Button>
          }
        />
      ) : (
        <Grid as="main" cols={1} gap={6} className="xl:grid-cols-2">
          {/* PT assigned */}
          <Box as="section">
            <HStack gap={2} className="mb-3">
              <ClipboardList size={16} className="text-action-primary" />
              <Heading as="h2" size="xs">
                {t('workout.myPlan.sectionPtPlans')}
              </Heading>
              <Text as="span" size="xs" tone="muted">
                ({ptPlans.length})
              </Text>
            </HStack>
            {ptPlans.length === 0 ? (
              <Box surface="card" border="subtle" rounded="xl" padding="lg" className="text-center text-sm text-fg-muted">
                {t('workout.myPlan.noPtPlans')}
              </Box>
            ) : (
              <VStack gap={4}>
                {ptPlans.map((a) => (
                  <PlanCard
                    key={a.assignmentId}
                    assignment={a}
                    plan={fullPlans.get(a.planId) ?? null}
                    canEdit={false}
                    isPT={true}
                    onDelete={load}
                  />
                ))}
              </VStack>
            )}
          </Box>

          {/* Self built */}
          <Box as="section">
            <HStack gap={2} className="mb-3">
              <List size={16} className="text-action-accent" />
              <Heading as="h2" size="xs">
                {t('workout.myPlan.sectionPersonalPlans')}
              </Heading>
              <Text as="span" size="xs" tone="muted">
                ({selfPlans.length + savedPlans.length})
              </Text>
            </HStack>

            {selfPlans.length === 0 && savedPlans.length === 0 ? (
              <Box surface="card" border="subtle" rounded="xl" padding="lg" className="text-center text-sm text-fg-muted">
                {t('workout.myPlan.noPersonalPlans')}
                <Button
                  variant="primary"
                  size="sm"
                  className="mt-3 mx-auto flex"
                  leftIcon={<Dumbbell size={14} />}
                  onClick={() => navigate('/member/workout/builder')}
                >
                  {t('workout.myPlan.buttonCreateNow')}
                </Button>
              </Box>
            ) : (
              <VStack gap={4}>
                {/* Active self-assigned */}
                {selfPlans.map((a) => (
                  <PlanCard
                    key={a.assignmentId}
                    assignment={a}
                    plan={fullPlans.get(a.planId) ?? null}
                    canEdit={true}
                    isPT={false}
                    onDelete={load}
                  />
                ))}

                {/* Saved (archived) member plans */}
                {savedPlans.map((p) => (
                  <SavedPlanCard
                    key={p.planId}
                    plan={p}
                    hasPtPlan={hasPtPlan}
                    onApply={handleApplySavedPlan}
                    onDelete={load}
                  />
                ))}

                {applyingPlan ? (
                  <Text as="p" size="xs" tone="muted" className="text-center">
                    {t('workout.myPlan.applying')}
                  </Text>
                ) : null}
              </VStack>
            )}
          </Box>
        </Grid>
      )}
    </Page>
  )
}


