import { FormEvent, memo, useCallback, useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate, useParams } from 'react-router-dom'
import {
  Archive,
  ArrowLeft,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Clock,
  Dumbbell,
  Lock,
  Plus,
  Trash2,
  Zap,
} from 'lucide-react'
import {
  DatePickerInput,
  Button,
  Badge,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  Form,
  Page,
  PageHeader,
  PageSkeleton,
  PageErrorState,
} from '@/components/ui'

import { toast } from '@/lib/toast'
import { getApiError, getApiErrorCode } from '@/lib/api-error'
import workoutService, {
  type Exercise,
  type WorkoutPlan,
  type WorkoutPlanDay,
} from '@/services/workout.service'
import { useAuthStore } from '@/stores/authStore'
import { ExerciseSearchPicker } from '@/components/workout/ExerciseSearchPicker'
import { ExerciseTargetFields } from '@/components/workout/PlanBuilderUI'

function formatSec(seconds: number | null | undefined) {
  if (!seconds) return null
  if (seconds < 60) return `${seconds}s`
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return s ? `${m}p${s}s` : `${m} phút`
}

const SuggestedPlanCard = memo(function SuggestedPlanCard({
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
      0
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
      <div className="p-4 sm:p-5">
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

        {/* Stats row */}
        <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-fg-muted">
          <span>
            <span className="font-semibold text-fg-primary">{totalDays}</span> {t('workout.planBuilder.unitDays')}
          </span>
          <span>
            <span className="font-semibold text-fg-primary">{totalExercises}</span> {t('workout.planBuilder.unitExercises')}
          </span>
          {totalEstimated > 0 && (
            <span className="flex items-center gap-1">
              <Clock size={12} />
              <span className="font-semibold text-fg-primary">{totalEstimated}</span> {t('workout.planBuilder.unitMinPerDay')}
            </span>
          )}
        </div>

        {/* Toggle exercises */}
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
      </div>

      {expanded && (
        <div className="border-t border-action-accent/15 bg-bg-surface/50">
          {sortedDays.map((day) => (
            <div key={day.planDayId} className="border-b border-border-subtle/50 px-4 py-3.5 sm:px-5 sm:py-4 last:border-b-0">
              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-action-accent">
                {t('workout.planBuilder.dayLabel', { n: day.dayNumber, name: day.name })}
              </p>
              {[...(day.exercises ?? [])]
                .sort((a, b) => a.orderIndex - b.orderIndex)
                .map((ex, i) => (
                  <div key={ex.planExerciseId} className="flex items-center gap-2.5 py-1.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-bg-elevated text-[10px] font-bold text-fg-primary">
                      {i + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <span className="text-sm font-medium text-fg-primary">{ex.exercise?.name ?? '—'}</span>
                      <span className="ml-2 text-xs text-fg-secondary">
                        {ex.targetSets} sets ·{' '}
                        {ex.targetReps
                          ? `${ex.targetReps} reps`
                          : (formatSec(ex.targetDurationSec) ?? '—')}
                        {ex.targetWeightKg ? ` · ${Number(ex.targetWeightKg)}kg` : ''}
                        {ex.restSeconds ? ` · nghỉ ${ex.restSeconds}s` : ''}
                      </span>
                    </div>
                    {ex.exercise?.targetMuscle && (
                      <span className="shrink-0 text-xs text-fg-muted">
                        {ex.exercise.targetMuscle.name}
                      </span>
                    )}
                  </div>
                ))}
              {!day.exercises?.length && (
                <p className="text-xs text-fg-muted">{t('workout.planBuilder.noExercisesInDay')}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </Card>
  )
})

function todayInput() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export default function MemberPlanBuilderPage() {
  const { t } = useTranslation('member')
  const navigate = useNavigate()
  const { planId: editPlanId } = useParams()
  const isEditMode = Boolean(editPlanId)
  const memberIdValue = useAuthStore((state) => state.user?.memberId)
  const memberId = memberIdValue ? String(memberIdValue) : undefined

  // Phase: 'name' → user enters plan name; 'build' → plan created, user builds days.
  // In edit mode we skip straight to 'build' and load the existing plan.
  const [phase, setPhase] = useState<'name' | 'build'>(editPlanId ? 'build' : 'name')
  const [plan, setPlan] = useState<WorkoutPlan | null>(null)
  const [loadingPlan, setLoadingPlan] = useState(Boolean(editPlanId))
  // Plans that are archived or already have workout logs can't be mutated structurally.
  const [writeBlocked, setWriteBlocked] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  // Suggested plans from PT
  const [suggestedPlans, setSuggestedPlans] = useState<WorkoutPlan[]>([])
  const [loadingSuggested, setLoadingSuggested] = useState(false)

  // Name form
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')

  // Add day form
  const [addingDay, setAddingDay] = useState(false)

  // Add exercise form: key = planDayId being edited
  const [addingExerciseTo, setAddingExerciseTo] = useState<WorkoutPlanDay | null>(null)

  // Delete confirm
  const [deleteDay, setDeleteDay] = useState<WorkoutPlanDay | null>(null)

  // Activate confirm
  const [activateConfirm, setActivateConfirm] = useState(false)

  // Whether member currently has an active PT-assigned plan
  const [hasActivePtPlan, setHasActivePtPlan] = useState(false)

  // Suggested plan pending apply (shown in warning modal)
  const [pendingSuggestedPlan, setPendingSuggestedPlan] = useState<WorkoutPlan | null>(null)

  // Plan metadata (name phase)
  const [startDate, setStartDate] = useState(todayInput())

  // Existing active self-plan (for warning before activate)
  const [existingSelfPlan, setExistingSelfPlan] = useState<{ name: string } | null>(null)

  const loadPlan = useCallback(async (planId: string) => {
    const updated = await workoutService.getPlan(planId)
    setPlan(updated)
    if (updated.status === 'archived') setWriteBlocked(true)
  }, [])

  // Edit mode: load the existing plan on mount
  useEffect(() => {
    if (!editPlanId) return
    setLoadingPlan(true)
    setError(null)
    loadPlan(editPlanId)
      .catch((err) => setError(getApiError(err, t('workout.planBuilder.errorLoadEdit'))))
      .finally(() => setLoadingPlan(false))
  }, [editPlanId, loadPlan, t])

  useEffect(() => {
    // Suggested plans only matter in the create flow (name phase)
    if (isEditMode) return
    setLoadingSuggested(true)
    workoutService
      .getSuggestedPlans()
      .then(setSuggestedPlans)
      .catch(() => {
        /* silent */
      })
      .finally(() => setLoadingSuggested(false))
  }, [isEditMode])

  // Fetch existing active assignments to check for self-plan and PT plan
  useEffect(() => {
    if (!memberId) return
    workoutService
      .getAssignments(memberId, { status: 'active' })
      .then((assignments) => {
        const self = assignments.find((a) => !a.assignedByStaffId)
        const hasPt = assignments.some((a) => !!a.assignedByStaffId)
        setExistingSelfPlan(self ? { name: self.plan?.name ?? t('workout.session.defaultPlanName') } : null)
        setHasActivePtPlan(hasPt)
      })
      .catch(() => {
        /* silent */
      })
  }, [memberId, t])

  const applySuggestedPlan = useCallback(
    async (suggested: WorkoutPlan) => {
      if (!memberId) return
      setPendingSuggestedPlan(null)
      setSubmitting(true)
      setError(null)
      try {
        // PT plans are already active — only activate member-created drafts
        if (suggested.status !== 'active') {
          await workoutService.updatePlan(suggested.planId, { status: 'active' })
        }
        await workoutService.assignPlan(memberId, {
          planId: Number(suggested.planId),
          startDate: startDate || todayInput(),
        })
        navigate('/member/workout/plan')
      } catch {
        setError(t('workout.planBuilder.errorApply'))
      } finally {
        setSubmitting(false)
      }
    },
    [memberId, navigate, startDate, t]
  )

  const handleUseSuggestedPlan = useCallback(
    (suggested: WorkoutPlan) => {
      if (hasActivePtPlan) {
        toast.error(t('workout.planBuilder.errorHasPtPlan'))
        return
      }
      if (existingSelfPlan) {
        setPendingSuggestedPlan(suggested)
      } else {
        void applySuggestedPlan(suggested)
      }
    },
    [applySuggestedPlan, existingSelfPlan, hasActivePtPlan, t]
  )

  function handleMutationError(err: unknown, fallback: string, retryAction?: () => void) {
    const code = getApiErrorCode(err)
    if (code === 'PLAN_WRITE_BLOCKED') {
      setWriteBlocked(true)
      toast.error(t('workout.planBuilder.errorWriteBlocked'))
      return
    }
    const message = getApiError(err, fallback)
    if (retryAction) {
      toast.error(message, {
        action: { label: t('button.retry', { defaultValue: 'Thử lại' }), onClick: retryAction },
      })
    } else {
      toast.error(message)
    }
  }

  async function createPlan(e: FormEvent) {
    e.preventDefault()
    if (!name.trim()) return
    setSubmitting(true)
    setError(null)
    try {
      const created = await workoutService.createPlan({
        name: name.trim(),
        description: description.trim() || undefined,
      })
      setPlan(created)
      setPhase('build')
    } catch {
      toast.error(t('workout.planBuilder.errorCreatePlan'), {
        action: { label: t('button.retry', { defaultValue: 'Thử lại' }), onClick: () => createPlan(e) },
      })
    } finally {
      setSubmitting(false)
    }
  }

  async function addDay(dayName: string) {
    if (!plan || !dayName.trim()) return
    setSubmitting(true)
    setError(null)
    const numbers = plan.days?.map((d) => d.dayNumber) ?? []
    const nextNum = numbers.length ? Math.max(...numbers) + 1 : 1
    try {
      await workoutService.addPlanDay(plan.planId, {
        weekNumber: Math.floor((nextNum - 1) / 7) + 1,
        dayOfWeek: ((nextNum - 1) % 7) + 1,
        dayNumber: nextNum,
        name: dayName.trim(),
      })
      setAddingDay(false)
      await loadPlan(plan.planId)
    } catch (err) {
      handleMutationError(err, t('workout.planBuilder.errorAddDay'), () => addDay(dayName))
    } finally {
      setSubmitting(false)
    }
  }

  async function addExercise(
    day: WorkoutPlanDay,
    selectedExercise: Exercise,
    targets: ExerciseTargets
  ) {
    if (!plan) return
    setSubmitting(true)
    setError(null)
    const nextIdx = day.exercises?.length
      ? Math.max(...day.exercises.map((exercise) => exercise.orderIndex)) + 1
      : 0
    try {
      await workoutService.addPlanExercise(plan.planId, day.planDayId, {
        exerciseId: Number(selectedExercise.exerciseId),
        orderIndex: nextIdx,
        targetSets: targets.sets,
        targetReps: selectedExercise.bodyPart?.name?.toLowerCase() === 'cardio' ? undefined : targets.reps,
        targetDurationSec: selectedExercise.bodyPart?.name?.toLowerCase() === 'cardio' ? targets.duration : undefined,
        targetWeightKg: targets.weight ? Number(targets.weight) : undefined,
        restSeconds: targets.restSeconds,
      })
      setAddingExerciseTo(null)
      await loadPlan(plan.planId)
    } catch (err) {
      handleMutationError(err, t('workout.planBuilder.errorAddExercise'), () => addExercise(day, selectedExercise, targets))
    } finally {
      setSubmitting(false)
    }
  }

  async function removeDay(day: WorkoutPlanDay) {
    if (!plan) return
    setSubmitting(true)
    setError(null)
    try {
      await workoutService.deletePlanDay(plan.planId, day.planDayId)
      setDeleteDay(null)
      await loadPlan(plan.planId)
    } catch (err) {
      handleMutationError(err, t('workout.planBuilder.errorDeleteDay'), () => removeDay(day))
    } finally {
      setSubmitting(false)
    }
  }

  async function removeExercise(dayId: string, planExerciseId: string) {
    if (!plan) return
    setError(null)
    try {
      await workoutService.deletePlanExercise(plan.planId, dayId, planExerciseId)
      await loadPlan(plan.planId)
    } catch (err) {
      handleMutationError(err, t('workout.planBuilder.errorRemoveExercise'), () => removeExercise(dayId, planExerciseId))
    }
  }

  async function activate() {
    if (!plan || !memberId) return
    setSubmitting(true)
    setError(null)
    try {
      await workoutService.updatePlan(plan.planId, { status: 'active' })
      await workoutService.assignPlan(memberId, {
        planId: Number(plan.planId),
        startDate: startDate || todayInput(),
      })
      navigate('/member/workout/plan')
    } catch (err) {
      toast.error(getApiError(err, t('workout.planBuilder.errorActivate')), {
        action: { label: t('button.retry', { defaultValue: 'Thử lại' }), onClick: activate },
      })
    } finally {
      setSubmitting(false)
    }
  }

  // "Lưu" just keeps the plan in the member's personal list. The plan and all its
  // days/exercises are already persisted (as a draft) during building, so we only
  // need to return to the list — no archiving, the plan stays editable.
  function saveToList() {
    navigate('/member/workout/plan')
  }

  const exerciseCount = useMemo(
    () => plan?.days?.reduce((sum, day) => sum + (day.exercises?.length ?? 0), 0) ?? 0,
    [plan?.days]
  )
  const sortedDays = useMemo(
    () => [...(plan?.days ?? [])].sort((a, b) => a.dayNumber - b.dayNumber),
    [plan?.days]
  )
  const canActivate = (plan?.days?.length ?? 0) > 0 && exerciseCount > 0
  const readonly = writeBlocked || plan?.status === 'archived'

  // ─── Edit mode: loading / not-found guards ───────────────────────────
  if (isEditMode && loadingPlan) {
    return (
      <Page>
        <PageHeader eyebrow={t('workout.planBuilder.builderEyebrow')} title={t('workout.planBuilder.editTitle')} />
        <PageSkeleton rows={5} />
      </Page>
    )
  }
  if (isEditMode && !plan) {
    return (
      <Page>
        <PageHeader
          eyebrow={t('workout.planBuilder.builderEyebrow')}
          title={t('workout.planBuilder.editTitle')}
          actions={
            <Button
              variant="outline-white"
              size="sm"
              onClick={() => navigate('/member/workout/plan')}
              leftIcon={<ArrowLeft size={15} />}
            >
              {t('workout.planBuilder.buttonBack')}
            </Button>
          }
        />
        <PageErrorState message={error ?? t('workout.planBuilder.notFound')} />
      </Page>
    )
  }


  // ─── Phase: enter name ───────────────────────────────────────────────
  if (phase === 'name') {
    return (
      <Page>
        <PageHeader
          eyebrow={t('workout.planBuilder.eyebrow')}
          title={t('workout.planBuilder.title')}
          description={t('workout.planBuilder.namePhaseDesc')}
          actions={
            <Button
              variant="secondary"
              size="sm"
              onClick={() => navigate('/member/workout/plan')}
              leftIcon={<ArrowLeft size={15} />}
            >
              {t('workout.planBuilder.buttonBack')}
            </Button>
          }
        />
        <Form onSubmit={(e) => void createPlan(e)} noValidate aria-label={t('workout.planBuilder.createPlanTitle', 'Tạo giáo án mới')} className="space-y-4 rounded-2xl border border-action-accent/10 bg-bg-surface p-6">
          <label className="block space-y-2">
            <span className="text-xs font-semibold text-fg-secondary">{t('workout.planBuilder.fieldName')}</span>
            <input
              className="w-full rounded-lg border border-border-subtle bg-bg-elevated px-3 py-2 text-sm text-fg-primary placeholder:text-fg-muted focus:border-action-accent focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-action-accent"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={100}
              required
              autoFocus
              placeholder={t('workout.planBuilder.fieldNamePlaceholder2')}
            />
          </label>
          <label className="block space-y-2">
            <span className="text-xs font-semibold text-fg-secondary">{t('workout.planBuilder.fieldDesc')}</span>
            <textarea
              className="min-h-20 w-full rounded-lg border border-border-subtle bg-bg-elevated px-3 py-2 text-sm text-fg-primary placeholder:text-fg-muted focus:border-action-accent focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-action-accent"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t('workout.planBuilder.fieldDescPlaceholder')}
            />
          </label>

          {/* Start date */}
          <div className="block space-y-2">
            <span className="text-xs font-semibold text-fg-secondary">{t('workout.planBuilder.fieldStartDate')}</span>
            <DatePickerInput
              value={startDate}
              onChange={setStartDate}
              min={todayInput()}
              placeholder={t('workout.planBuilder.startDatePlaceholder')}
              aria-label={t('workout.planBuilder.fieldStartDate')}
            />
          </div>

          <div className="flex justify-end">
            <Button
              variant="primary"
              type="submit"
              className="w-full sm:w-auto"
              disabled={!name.trim() || submitting}
              loading={submitting}
            >
              {submitting ? t('workout.planBuilder.buttonCreating') : t('workout.planBuilder.buttonNext')}
            </Button>
          </div>
        </Form>

        {/* Suggested plans from PT */}
        <div className="mt-2">
          <div className="mb-4 flex items-center gap-3">
            <BookOpen size={18} className="text-action-accent" />
            <h2 className="text-base font-bold text-fg-primary">{t('workout.planBuilder.suggestedTitle')}</h2>
            <span className="rounded-full bg-bg-elevated/40 px-2 py-0.5 text-xs text-fg-muted">
              {t('workout.planBuilder.suggestedDesc')}
            </span>
          </div>
          {loadingSuggested ? (
            <PageSkeleton rows={2} />
          ) : suggestedPlans.length === 0 ? (
            <div className="rounded-[16px] border border-dashed border-border-subtle/50 bg-bg-surface/50 p-5 text-center text-sm text-fg-muted">
              <Dumbbell size={28} className="mx-auto mb-2 text-fg-muted" />
              {t('workout.planBuilder.noSuggestions')}
            </div>
          ) : (
            <div className="space-y-4">
              {suggestedPlans.map((p) => (
                <SuggestedPlanCard key={p.planId} plan={p} onUse={handleUseSuggestedPlan} />
              ))}
            </div>
          )}
        </div>

        {/* Replace warning modal for suggested plan */}
        {pendingSuggestedPlan && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-bg-backdrop/80 px-4 backdrop-blur-xs">
            <div className="w-full max-w-sm space-y-4 rounded-[20px] border border-status-warning-border bg-bg-surface p-6">
              <p className="text-base font-bold text-fg-primary">{t('workout.planBuilder.replaceModal.title')}</p>
              <p className="text-sm text-fg-secondary">
                {t('workout.planBuilder.replaceModal.body', { name: existingSelfPlan?.name ?? '' })}
              </p>
              <div className="flex justify-end gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setPendingSuggestedPlan(null)}
                >
                  {t('workout.planBuilder.replaceModal.buttonCancel')}
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  disabled={submitting}
                  loading={submitting}
                  onClick={() => void applySuggestedPlan(pendingSuggestedPlan)}
                >
                  {submitting ? t('workout.planBuilder.processingBtn') : t('workout.planBuilder.replaceModal.buttonApply')}
                </Button>
              </div>
            </div>
          </div>
        )}
      </Page>
    )
  }



  // ─── Phase: build plan ───────────────────────────────────────────────
  return (
    <Page>
      <PageHeader
        eyebrow={t('workout.planBuilder.builderEyebrow')}
        title={plan?.name ?? t('workout.session.defaultPlanName')}
        description={
          readonly
            ? t('workout.planBuilder.builderDescReadonly')
            : isEditMode
              ? t('workout.planBuilder.builderDescEdit')
              : t('workout.planBuilder.builderDescBuild')
        }
        actions={
          <Button
            variant="outline-white"
            size="sm"
            onClick={() => navigate('/member/workout/plan')}
            leftIcon={<ArrowLeft size={15} />}
          >
            {isEditMode ? t('workout.planBuilder.buttonBack') : t('workout.planBuilder.buttonCancel')}
          </Button>
        }
      />

      {error && <PageErrorState message={error} />}

      {readonly && (
        <div className="flex items-center gap-3 rounded-2xl border border-status-warning-border bg-status-warning-subtle p-4 text-sm text-status-warning-fg">
          <Lock size={18} className="shrink-0" /> {t('workout.planBuilder.readonlyBanner')}
        </div>
      )}

      {/* Stats mini row */}
      <div className="flex items-center gap-6 rounded-2xl border border-action-accent/10 bg-bg-surface px-5 py-3.5 text-sm">
        <span className="text-fg-secondary">
          <span className="font-semibold text-fg-primary">{plan?.days?.length ?? 0}</span> {t('workout.planBuilder.unitDays')}
        </span>
        <span className="text-fg-secondary">
          <span className="font-semibold text-fg-primary">{exerciseCount}</span> {t('workout.planBuilder.unitExercises')}
        </span>
      </div>

      {/* Days */}
      <div className="space-y-3">
        {sortedDays.map((day) => (
          <div key={day.planDayId} className="overflow-hidden rounded-2xl border border-action-accent/10 bg-bg-surface">
            {/* Day header */}
            <div className="flex items-center justify-between border-b border-border-subtle/50 px-4 py-3">
              <div>
                <p className="font-semibold text-fg-primary">
                  {t('workout.planBuilder.dayHeader', { n: day.dayNumber, name: day.name })}
                </p>
                <p className="text-xs text-fg-muted">{day.exercises?.length ?? 0} {t('workout.planBuilder.unitExercises')}</p>
              </div>
              {readonly ? null : deleteDay?.planDayId === day.planDayId ? (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-status-danger-fg">{t('workout.planBuilder.buttonDeleteDay')}</span>
                  <Button
                    variant="danger"
                    size="sm"
                    disabled={submitting}
                    onClick={() => void removeDay(day)}
                  >
                    {t('workout.planBuilder.buttonDeleteDayConfirm')}
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setDeleteDay(null)}
                  >
                    {t('workout.planBuilder.buttonDeleteDayCancel')}
                  </Button>
                </div>
              ) : (
                <Button
                  variant="icon"
                  size="sm"
                  onClick={() => setDeleteDay(day)}
                  aria-label={t('workout.planBuilder.buttonDeleteDayConfirm')}
                  leftIcon={<Trash2 size={15} />}
                />
              )}
            </div>

            {/* Exercises */}
            <div className="p-4">
              {[...(day.exercises ?? [])]
                .sort((a, b) => a.orderIndex - b.orderIndex)
                .map((ex, idx) => (
                  <div
                    key={ex.planExerciseId}
                    className="flex items-center gap-3 border-b border-border-subtle/40 py-2 last:border-b-0"
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-action-accent/10 text-xs font-bold text-action-accent">
                      {idx + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-fg-primary">
                        {ex.exercise?.name ?? t('workout.session.defaultExerciseName')}
                      </p>
                      <p className="text-xs text-fg-muted">
                        {ex.targetSets} sets ·{' '}
                        {ex.targetReps
                          ? `${ex.targetReps} reps`
                          : `${ex.targetDurationSec ?? 0} ${t('workout.planBuilder.unitSeconds')}`}
                        {ex.targetWeightKg ? ` · ${Number(ex.targetWeightKg)} kg` : ''}
                      </p>
                    </div>
                    {!readonly && (
                      <Button
                        variant="icon"
                        size="sm"
                        onClick={() => void removeExercise(day.planDayId, ex.planExerciseId)}
                        aria-label={t('workout.planBuilder.errorRemoveExercise')}
                        leftIcon={<Trash2 size={13} />}
                      />
                    )}
                  </div>
                ))}

              {/* Add exercise inline */}
              {readonly ? (
                (day.exercises?.length ?? 0) === 0 && (
                  <p className="mt-2 text-xs text-fg-muted">{t('workout.planBuilder.noExercisesInDay')}</p>
                )
              ) : addingExerciseTo?.planDayId === day.planDayId ? (
                <AddExerciseForm
                  day={day}
                  submitting={submitting}
                  onCancel={() => setAddingExerciseTo(null)}
                  onSubmit={addExercise}
                />
              ) : (
                <Button
                  variant="plain"
                  size="compact"
                  type="button"
                  className="mt-3 text-xs font-semibold text-action-accent hover:underline"
                  onClick={() => setAddingExerciseTo(day)}
                >
                  {t('workout.planBuilder.buttonAddExercise')}
                </Button>
              )}
            </div>
          </div>
        ))}

          {/* Add day */}
          {readonly ? (
            sortedDays.length === 0 && (
              <p className="text-center text-sm text-fg-muted">{t('workout.planBuilder.noDays')}</p>
            )
          ) : addingDay ? (
            <AddDayForm
              submitting={submitting}
              onCancel={() => setAddingDay(false)}
              onSubmit={addDay}
            />
          ) : (
            <Button
              variant="secondary"
              fullWidth
              onClick={() => setAddingDay(true)}
              leftIcon={<Plus size={16} />}
            >
              {t('workout.planBuilder.buttonAddDay')}
            </Button>
          )}
        </div>

      {/* Floating action bar — clears the desktop sidebar and mobile bottom navigation. */}
      <div className="fixed bottom-[calc(var(--bottom-nav-height)+var(--bottom-nav-center-action-clearance)+env(safe-area-inset-bottom,0px))] left-0 right-0 z-20 border-t border-action-accent/15 bg-bg-surface/95 px-4 py-3 backdrop-blur-md md:bottom-0 md:left-20 md:z-auto md:px-6 md:py-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between md:gap-4">
          <p className="w-full text-sm text-fg-secondary md:w-auto">
            {t('workout.planBuilder.floatingBar.summary', { days: plan?.days?.length ?? 0, exercises: exerciseCount })}
            {!canActivate && (
              <span className="text-fg-muted"> — {t('workout.planBuilder.floatingBar.validationError')}</span>
            )}
          </p>
          <div className="flex w-full flex-col gap-2 md:w-auto md:flex-row md:items-center">
            {/* Read-only plan: no activate/archive actions */}
            {readonly ? (
              <Button
                variant="secondary"
                className="w-full md:w-auto"
                onClick={() => navigate('/member/workout/plan')}
                leftIcon={<ArrowLeft size={15} />}
              >
                {t('workout.planBuilder.buttonBack')}
              </Button>
            ) : activateConfirm ? (
              <>
                {existingSelfPlan ? (
                  <span className="break-words text-xs text-status-warning-fg">
                    {t('workout.planBuilder.confirmActivateReplace', { name: existingSelfPlan.name })}
                  </span>
                ) : (
                  <span className="break-words text-xs text-fg-muted">{t('workout.planBuilder.confirmActivate')}</span>
                )}
                <Button
                  variant="primary"
                  className="w-full md:w-auto"
                  disabled={submitting}
                  loading={submitting}
                  onClick={() => void activate()}
                >
                  {submitting ? t('workout.planBuilder.processingBtn') : t('workout.planBuilder.floatingBar.buttonConfirm')}
                </Button>
                <Button
                  variant="secondary"
                  className="w-full md:w-auto"
                  onClick={() => setActivateConfirm(false)}
                >
                  {t('workout.planBuilder.floatingBar.buttonCancel')}
                </Button>
              </>
            ) : (
              <>
                <Button
                  variant="secondary"
                  className="w-full md:w-auto"
                  disabled={submitting}
                  onClick={saveToList}
                  leftIcon={<Archive size={15} />}
                >
                  {t('workout.planBuilder.floatingBar.buttonSave')}
                </Button>
                {!hasActivePtPlan && (
                  <Button
                    variant="primary"
                    className="w-full md:w-auto"
                    disabled={!canActivate || submitting}
                    onClick={() => setActivateConfirm(true)}
                    leftIcon={<Zap size={15} />}
                  >
                    {t('workout.planBuilder.floatingBar.buttonActivate')}
                  </Button>
                )}
              </>
            )}
          </div>
        </div>
        {hasActivePtPlan && !readonly && !activateConfirm && (
          <p className="mt-2 text-xs text-status-warning-fg">
            {t('workout.planBuilder.ptPlanWarning')}
          </p>
        )}
      </div>

      {/* Mobile reserves room for the tallest action-bar state above the bottom navigation. */}
      <div className="h-[calc(var(--bottom-nav-height)+var(--bottom-nav-center-action-clearance)+env(safe-area-inset-bottom,0px)+18rem)] md:h-20" />
    </Page>
  )
}

interface ExerciseTargets {
  sets: number
  reps: number
  duration: number
  weight: string
  restSeconds: number
}

function AddExerciseForm({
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
      className="mt-3 space-y-3 rounded-xl border border-border-subtle bg-bg-surface p-4"
    >
      <div className="space-y-2">
        <span className="block text-xs font-semibold text-fg-secondary">{t('workout.planBuilder.addExercise.title')}</span>
        <ExerciseSearchPicker
          selectedExercise={selectedExercise}
          onSelectExercise={setSelectedExercise}
          listMaxHeight="max-h-48"
        />
      </div>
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
      <div className="flex justify-end gap-2">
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
      </div>
    </Form>
  )
}

function AddDayForm({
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
      className="space-y-3 rounded-2xl border border-action-accent/15 bg-bg-surface p-5"
    >
      <p className="text-sm font-semibold text-fg-primary">{t('workout.planBuilder.addDayForm.title')}</p>
      <label className="block space-y-1.5">
        <span className="text-xs font-semibold text-fg-secondary">{t('workout.planBuilder.addDayForm.fieldName')}</span>
        <input
          className="w-full rounded-lg border border-border-subtle bg-bg-elevated px-3 py-2 text-sm text-fg-primary placeholder:text-fg-muted focus:border-action-accent focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-action-accent"
          value={name}
          onChange={(event) => setName(event.target.value)}
          maxLength={100}
          required
          autoFocus
          placeholder={t('workout.planBuilder.addDayForm.namePlaceholder')}
        />
      </label>
      <div className="flex justify-end gap-2">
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
      </div>
    </Form>
  )
}
