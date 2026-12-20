import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { toast } from '@/lib/toast'
import { getApiError, getApiErrorCode, isApiConflict } from '@/lib/api-error'
import workoutService from '@/services/workout.service'
import type { Exercise, WorkoutPlan, WorkoutPlanDay, WorkoutPlanExercise } from '@/types/workout'
import type { DeleteTarget } from './DeleteTargetModal'

export function usePlanBuilder() {
  const { t } = useTranslation('trainer')
  const { id = '' } = useParams()
  const [plan, setPlan] = useState<WorkoutPlan | null>(null)
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [writeBlocked, setWriteBlocked] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [dayOpen, setDayOpen] = useState(false)
  const [editingDay, setEditingDay] = useState<WorkoutPlanDay | null>(null)
  const [weekNumber, setWeekNumber] = useState(1)
  const [dayOfWeek, setDayOfWeek] = useState(1)
  const [dayNumber, setDayNumber] = useState(1)
  const [dayName, setDayName] = useState('')
  const [dayNotes, setDayNotes] = useState('')
  const [exerciseDay, setExerciseDay] = useState<WorkoutPlanDay | null>(null)
  const [targetSets, setTargetSets] = useState(3)
  const [targetReps, setTargetReps] = useState(10)
  const [targetDuration, setTargetDuration] = useState(60)
  const [targetWeight, setTargetWeight] = useState('')
  const [restSeconds, setRestSeconds] = useState(60)
  const [exerciseNotes, setExerciseNotes] = useState('')
  const [editingPlanExercise, setEditingPlanExercise] = useState<{
    day: WorkoutPlanDay
    exercise: WorkoutPlanExercise
  } | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget>(null)
  const dayNameInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (dayOpen) dayNameInputRef.current?.focus()
  }, [dayOpen])

  const DAY_LABELS = useMemo(() => [
    '',
    t('plans.builder.dayLabels.mon'),
    t('plans.builder.dayLabels.tue'),
    t('plans.builder.dayLabels.wed'),
    t('plans.builder.dayLabels.thu'),
    t('plans.builder.dayLabels.fri'),
    t('plans.builder.dayLabels.sat'),
    t('plans.builder.dayLabels.sun'),
  ], [t])

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const planData = await workoutService.getPlan({ id })
      setPlan(planData)
      if (planData.status === 'archived') setWriteBlocked(true)
    } catch (err) {
      setError(getApiError(err, t('plans.builder.error.loadFailed')))
    } finally {
      setLoading(false)
    }
  }, [id, t])

  useEffect(() => {
    void load()
  }, [load])

  const readonly = writeBlocked || plan?.status === 'archived'
  const exerciseCount = useMemo(
    () => plan?.days?.reduce((sum, day) => sum + (day.exercises?.length ?? 0), 0) ?? 0,
    [plan?.days]
  )
  const groupedWeeks = useMemo(() => {
    const groups = new Map<number, WorkoutPlanDay[]>()
    for (const day of plan?.days ?? []) {
      const weekDays = groups.get(day.weekNumber) ?? []
      weekDays.push(day)
      groups.set(day.weekNumber, weekDays)
    }
    return [...groups.entries()]
      .sort(([weekA], [weekB]) => weekA - weekB)
      .map(([week, days]) => ({
        week,
        days: [...days].sort((a, b) => a.dayOfWeek - b.dayOfWeek),
      }))
  }, [plan?.days])

  function handleMutationError(err: unknown, fallback: string, retryAction?: () => void) {
    const message = getApiError(err, fallback)
    if (
      getApiErrorCode(err) === 'PLAN_WRITE_BLOCKED' ||
      (isApiConflict(err) && message.toLocaleLowerCase('vi').includes('workout log'))
    ) {
      setWriteBlocked(true)
      toast.error(t('plans.builder.error.readonly'))
      return
    }

    if (retryAction) {
      toast.error(message, {
        action: {
          label: t('button.retry', { defaultValue: 'Thử lại' }),
          onClick: retryAction,
        },
      })
    } else {
      toast.error(message)
    }
  }

  async function saveMetadata(name: string, description: string) {
    setSubmitting(true)
    setError(null)
    try {
      await workoutService.updatePlan(id, {
        name: name.trim(),
        description: description.trim() || undefined,
      })
      await load()
    } catch (err) {
      handleMutationError(err, t('plans.builder.error.saveMetaFailed'), () => saveMetadata(name, description))
    } finally {
      setSubmitting(false)
    }
  }

  function openCreateDay() {
    const numbers = plan?.days?.map((day) => day.dayNumber) ?? []
    const nextDayNumber = numbers.length ? Math.max(...numbers) + 1 : 1
    setEditingDay(null)
    setWeekNumber(Math.floor((nextDayNumber - 1) / 7) + 1)
    setDayOfWeek(((nextDayNumber - 1) % 7) + 1)
    setDayNumber(nextDayNumber)
    setDayName('')
    setDayNotes('')
    setDayOpen(true)
  }

  const openEditDay = useCallback((day: WorkoutPlanDay) => {
    setEditingDay(day)
    setWeekNumber(day.weekNumber)
    setDayOfWeek(day.dayOfWeek)
    setDayNumber(day.dayNumber)
    setDayName(day.name)
    setDayNotes(day.notes ?? '')
    setDayOpen(true)
  }, [])

  async function saveDay(event: FormEvent) {
    event.preventDefault()
    setSubmitting(true)
    setError(null)
    const payload = {
      weekNumber,
      dayOfWeek,
      dayNumber,
      name: dayName.trim(),
      notes: dayNotes.trim() || undefined,
    }
    try {
      if (editingDay) await workoutService.updatePlanDay(id, editingDay.planDayId, payload)
      else await workoutService.addPlanDay(id, payload)
      setDayOpen(false)
      await load()
    } catch (err) {
      handleMutationError(err, t('plans.builder.error.saveDayFailed'), () => saveDay(event))
    } finally {
      setSubmitting(false)
    }
  }

  const openAddExercise = useCallback((day: WorkoutPlanDay) => {
    setExerciseDay(day)
    setSelectedExercise(null)
    setTargetSets(3)
    setTargetReps(10)
    setTargetDuration(60)
    setTargetWeight('')
    setRestSeconds(60)
    setExerciseNotes('')
  }, [])

  const openEditExercise = useCallback((day: WorkoutPlanDay, exercise: WorkoutPlanExercise) => {
    setEditingPlanExercise({ day, exercise })
    setTargetSets(exercise.targetSets)
    setTargetReps(exercise.targetReps ?? 1)
    setTargetDuration(exercise.targetDurationSec ?? 60)
    setTargetWeight(exercise.targetWeightKg ?? '')
    setRestSeconds(exercise.restSeconds ?? 60)
    setExerciseNotes(exercise.notes ?? '')
  }, [])

  const requestDeleteDay = useCallback(
    (day: WorkoutPlanDay) => setDeleteTarget({ type: 'day', day }),
    []
  )
  const requestDeleteExercise = useCallback(
    (day: WorkoutPlanDay, exercise: WorkoutPlanExercise) =>
      setDeleteTarget({ type: 'exercise', day, exercise }),
    []
  )

  async function addExercise(event: FormEvent) {
    event.preventDefault()
    if (!exerciseDay || !selectedExercise) return
    setSubmitting(true)
    setError(null)
    const nextIndex = exerciseDay.exercises?.length
      ? Math.max(...exerciseDay.exercises.map((item) => item.orderIndex)) + 1
      : 0
    try {
      await workoutService.addPlanExercise(id, exerciseDay.planDayId, {
        exerciseId: Number(selectedExercise.exerciseId),
        orderIndex: nextIndex,
        targetSets,
        targetReps: selectedExercise.bodyPart?.name?.toLowerCase() === 'cardio' ? undefined : targetReps,
        targetDurationSec: targetDuration,
        targetWeightKg: targetWeight ? Number(targetWeight) : undefined,
        restSeconds,
        notes: exerciseNotes.trim() || undefined,
      })
      setExerciseDay(null)
      setSelectedExercise(null)
      await load()
    } catch (err) {
      handleMutationError(err, t('plans.builder.error.addExerciseFailed'), () => addExercise(event))
    } finally {
      setSubmitting(false)
    }
  }

  async function updateExerciseTarget(event: FormEvent) {
    event.preventDefault()
    if (!editingPlanExercise) return
    setSubmitting(true)
    setError(null)
    try {
      await workoutService.updatePlanExercise(
        id,
        editingPlanExercise.day.planDayId,
        editingPlanExercise.exercise.planExerciseId,
        {
          targetSets,
          targetReps:
            editingPlanExercise.exercise.exercise?.bodyPart?.name?.toLowerCase() === 'cardio' ? undefined : targetReps,
          targetDurationSec: targetDuration,
          targetWeightKg: targetWeight ? Number(targetWeight) : 0,
          restSeconds,
          notes: exerciseNotes.trim() || '',
        }
      )
      setEditingPlanExercise(null)
      await load()
    } catch (err) {
      handleMutationError(err, t('plans.builder.error.updateExerciseFailed'))
    } finally {
      setSubmitting(false)
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return
    setSubmitting(true)
    setError(null)
    try {
      if (deleteTarget.type === 'day') {
        await workoutService.deletePlanDay(id, deleteTarget.day.planDayId)
      } else {
        await workoutService.deletePlanExercise(
          id,
          deleteTarget.day.planDayId,
          deleteTarget.exercise.planExerciseId
        )
      }
      setDeleteTarget(null)
      await load()
    } catch (err) {
      handleMutationError(err, t('plans.builder.error.deleteFailed'), confirmDelete)
    } finally {
      setSubmitting(false)
    }
  }

  async function changeStatus(status: 'active' | 'archived') {
    if (status === 'active') {
      if (!plan?.days?.length || exerciseCount === 0) {
        toast.error(t('plans.builder.error.activateEmpty'))
        return
      }

      const emptyDay = plan.days.find((day) => !day.exercises?.length)
      if (emptyDay) {
        toast.error(t('plans.builder.error.activateEmptyDay', { day: emptyDay.name }))
        return
      }

      const hasIncompleteExercise = plan.days.some((day) =>
        day.exercises?.some(
          (exercise) =>
            (exercise.targetReps == null && exercise.targetDurationSec == null) ||
            exercise.restSeconds == null
        )
      )
      if (hasIncompleteExercise) {
        toast.error(t('plans.builder.error.activateIncompleteExercise'))
        return
      }
    }

    setSubmitting(true)
    setError(null)
    try {
      await workoutService.updatePlan(id, { status })
      await load()
    } catch (err) {
      handleMutationError(
        err,
        status === 'active'
          ? t('plans.builder.error.activateFailed')
          : t('plans.builder.error.archiveFailed'),
        () => changeStatus(status)
      )
    } finally {
      setSubmitting(false)
    }
  }

  return {
    t,
    id,
    plan,
    selectedExercise,
    setSelectedExercise,
    loading,
    error,
    readonly,
    submitting,
    exerciseCount,
    groupedWeeks,
    DAY_LABELS,
    load,
    saveMetadata,
    dayOpen,
    setDayOpen,
    editingDay,
    weekNumber,
    setWeekNumber,
    dayOfWeek,
    setDayOfWeek,
    dayNumber,
    setDayNumber,
    dayName,
    setDayName,
    dayNotes,
    setDayNotes,
    dayNameInputRef,
    openCreateDay,
    openEditDay,
    saveDay,
    exerciseDay,
    setExerciseDay,
    targetSets,
    setTargetSets,
    targetReps,
    setTargetReps,
    targetDuration,
    setTargetDuration,
    targetWeight,
    setTargetWeight,
    restSeconds,
    setRestSeconds,
    exerciseNotes,
    setExerciseNotes,
    editingPlanExercise,
    setEditingPlanExercise,
    openAddExercise,
    openEditExercise,
    addExercise,
    updateExerciseTarget,
    deleteTarget,
    setDeleteTarget,
    requestDeleteDay,
    requestDeleteExercise,
    confirmDelete,
    changeStatus,
  }
}
