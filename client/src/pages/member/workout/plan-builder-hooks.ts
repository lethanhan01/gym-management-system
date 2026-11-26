import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from '@/lib/toast'
import { getApiError, getApiErrorCode } from '@/lib/api-error'
import workoutService from '@/services/workout.service'
import type { Exercise, WorkoutPlan, WorkoutPlanDay } from '@/types/workout'
import { useAuthStore } from '@/stores/authStore'
import { todayInput, type ExerciseTargets } from './plan-builder-utils'

export function useMemberPlanBuilder() {
  const { t } = useTranslation('member')
  const navigate = useNavigate()
  const { planId: editPlanId } = useParams()
  const isEditMode = Boolean(editPlanId)
  const memberIdValue = useAuthStore((state) => state.user?.memberId)
  const memberId = memberIdValue ? String(memberIdValue) : undefined

  const [phase, setPhase] = useState<'name' | 'build'>(editPlanId ? 'build' : 'name')
  const [plan, setPlan] = useState<WorkoutPlan | null>(null)
  const [loadingPlan, setLoadingPlan] = useState(Boolean(editPlanId))
  const [writeBlocked, setWriteBlocked] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const [suggestedPlans, setSuggestedPlans] = useState<WorkoutPlan[]>([])
  const [loadingSuggested, setLoadingSuggested] = useState(false)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [addingDay, setAddingDay] = useState(false)
  const [addingExerciseTo, setAddingExerciseTo] = useState<WorkoutPlanDay | null>(null)
  const [deleteDay, setDeleteDay] = useState<WorkoutPlanDay | null>(null)
  const [activateConfirm, setActivateConfirm] = useState(false)
  const [hasActivePtPlan, setHasActivePtPlan] = useState(false)
  const [pendingSuggestedPlan, setPendingSuggestedPlan] = useState<WorkoutPlan | null>(null)
  const [startDate, setStartDate] = useState(todayInput())
  const [existingSelfPlan, setExistingSelfPlan] = useState<{ name: string } | null>(null)

  const loadPlan = useCallback(async (planId: string) => {
    const updated = await workoutService.getPlan({ id: planId })
    setPlan(updated)
    if (updated.status === 'archived') setWriteBlocked(true)
  }, [])

  useEffect(() => {
    if (!editPlanId) return
    setLoadingPlan(true)
    setError(null)
    loadPlan(editPlanId)
      .catch((err) => setError(getApiError(err, t('workout.planBuilder.errorLoadEdit'))))
      .finally(() => setLoadingPlan(false))
  }, [editPlanId, loadPlan, t])

  useEffect(() => {
    if (isEditMode) return
    setLoadingSuggested(true)
    workoutService
      .getSuggestedPlans()
      .then(setSuggestedPlans)
      .catch(() => {})
      .finally(() => setLoadingSuggested(false))
  }, [isEditMode])

  useEffect(() => {
    if (!memberId) return
    workoutService
      .getAssignments({ memberId, status: 'active' })
      .then((assignments) => {
        const self = assignments.find((a) => !a.assignedByStaffId)
        const hasPt = assignments.some((a) => Boolean(a.assignedByStaffId))
        setExistingSelfPlan(self ? { name: self.plan?.name ?? t('workout.session.defaultPlanName') } : null)
        setHasActivePtPlan(hasPt)
      })
      .catch(() => {})
  }, [memberId, t])

  const applySuggestedPlan = useCallback(
    async (suggested: WorkoutPlan) => {
      if (!memberId) return
      setPendingSuggestedPlan(null)
      setSubmitting(true)
      setError(null)
      try {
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
    [memberId, navigate, startDate, t],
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
    [applySuggestedPlan, existingSelfPlan, hasActivePtPlan, t],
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

  async function addExercise(day: WorkoutPlanDay, selectedExercise: Exercise, targets: ExerciseTargets) {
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

  const exerciseCount = useMemo(
    () => plan?.days?.reduce((sum, day) => sum + (day.exercises?.length ?? 0), 0) ?? 0,
    [plan?.days],
  )
  const sortedDays = useMemo(
    () => [...(plan?.days ?? [])].sort((a, b) => a.dayNumber - b.dayNumber),
    [plan?.days],
  )
  const canActivate = (plan?.days?.length ?? 0) > 0 && exerciseCount > 0
  const readonly = writeBlocked || plan?.status === 'archived'

  return {
    phase,
    plan,
    loadingPlan,
    readonly,
    error,
    submitting,
    suggestedPlans,
    loadingSuggested,
    name,
    setName,
    description,
    setDescription,
    startDate,
    setStartDate,
    addingDay,
    setAddingDay,
    addingExerciseTo,
    setAddingExerciseTo,
    deleteDay,
    setDeleteDay,
    activateConfirm,
    setActivateConfirm,
    hasActivePtPlan,
    pendingSuggestedPlan,
    setPendingSuggestedPlan,
    existingSelfPlan,
    createPlan,
    addDay,
    addExercise,
    removeDay,
    removeExercise,
    activate,
    applySuggestedPlan,
    handleUseSuggestedPlan,
    exerciseCount,
    sortedDays,
    canActivate,
    isEditMode,
    navigate,
    t,
  }
}
