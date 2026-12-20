import { FormEvent, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useTrainerPlansQuery } from '@/hooks/queries/useTrainerPlansQuery'
import { useTrainerStudentsQuery } from '@/hooks/queries/useTrainerStudentsQuery'
import { getApiError } from '@/lib/api-error'
import { todayInput } from '@/utils/date'
import workoutService from '@/services/workout.service'
import type { PlanAssignment, WorkoutPlan } from '@/types/workout'
import { toast } from '@/lib/toast'

export type PlanAction = { type: 'archive' | 'delete'; plan: WorkoutPlan } | null

export function useWorkoutPlans() {
  const { t } = useTranslation('trainer')
  const navigate = useNavigate()
  const { data: plansData, isLoading: loading, error: queryError, refetch: reload } = useTrainerPlansQuery()
  const error = queryError ? getApiError(queryError, 'Không thể tải kế hoạch tập.') : null
  const { data: studentsResponse } = useTrainerStudentsQuery({ pageSize: 100 })
  const students = studentsResponse?.data ?? []

  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<string>('')
  const [filterOpen, setFilterOpen] = useState(false)
  const [draftStatus, setDraftStatus] = useState<string>('')
  const [createOpen, setCreateOpen] = useState(false)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [assignPlan, setAssignPlan] = useState<WorkoutPlan | null>(null)
  const [memberId, setMemberId] = useState('')
  const [startDate, setStartDate] = useState(todayInput())
  const [assignNotes, setAssignNotes] = useState('')
  const [action, setAction] = useState<PlanAction>(null)
  const [submitting, setSubmitting] = useState(false)
  const [expandedPlan, setExpandedPlan] = useState<string | null>(null)
  const [planAssignments, setPlanAssignments] = useState<Record<string, PlanAssignment[]>>({})
  const [loadingExpand, setLoadingExpand] = useState<string | null>(null)
  const [unassignTarget, setUnassignTarget] = useState<PlanAssignment | null>(null)
  const [confirmingUnassign, setConfirmingUnassign] = useState(false)

  const plans = useMemo(() => {
    const query = search.trim().toLocaleLowerCase('vi')
    return (plansData ?? []).filter(
      (plan) =>
        (!status || plan.status === status) &&
        (!query || plan.name.toLocaleLowerCase('vi').includes(query))
    )
  }, [plansData, search, status])

  async function createPlan(event: FormEvent) {
    event.preventDefault()
    setSubmitting(true)
    try {
      const plan = await workoutService.createPlan({
        name: name.trim(),
        description: description.trim() || undefined,
      })
      toast.success(t('plans.workout.success.created', { defaultValue: 'Tạo giáo án thành công' }))
      setCreateOpen(false)
      navigate(`/trainer/plans/${plan.planId}/builder`)
    } catch (err) {
      toast.error(getApiError(err, t('plans.workout.error.createFailed')), {
        action: { label: t('common.retry', { defaultValue: 'Thử lại' }), onClick: () => createPlan(event) },
      })
    } finally {
      setSubmitting(false)
    }
  }

  async function activate(plan: WorkoutPlan) {
    const exerciseCount =
      plan.days?.reduce((sum, day) => sum + (day.exercises?.length ?? 0), 0) ?? 0
    if (!plan.days?.length || exerciseCount === 0) {
      toast.error(t('plans.workout.error.activateEmpty'))
      return
    }
    try {
      await workoutService.updatePlan(plan.planId, { status: 'active' })
      toast.success(t('plans.workout.success.activated', { defaultValue: 'Giáo án đã được kích hoạt' }))
      await reload()
    } catch (err) {
      toast.error(getApiError(err, t('plans.workout.error.activateFailed')))
    }
  }

  async function confirmAction() {
    if (!action) return
    setSubmitting(true)
    try {
      if (action.type === 'archive') {
        await workoutService.updatePlan(action.plan.planId, { status: 'archived' })
      } else {
        await workoutService.deletePlan(action.plan.planId)
      }
      toast.success(
        action.type === 'archive'
          ? t('plans.workout.success.archived', { defaultValue: 'Đã lưu trữ giáo án' })
          : t('plans.workout.success.deleted', { defaultValue: 'Đã xóa giáo án' })
      )
      setAction(null)
      await reload()
    } catch (err) {
      toast.error(
        getApiError(
          err,
          action.type === 'archive'
            ? t('plans.workout.error.archiveFailed')
            : t('plans.workout.error.deleteFailed')
        )
      )
    } finally {
      setSubmitting(false)
    }
  }

  async function assign(event: FormEvent) {
    event.preventDefault()
    if (!assignPlan || !memberId) return
    setSubmitting(true)
    try {
      await workoutService.assignPlan(memberId, {
        planId: Number(assignPlan.planId),
        startDate,
        notes: assignNotes.trim() || undefined,
      })
      toast.success(t('plans.workout.success.assigned', { defaultValue: 'Giao giáo án thành công' }))
      navigate(`/trainer/students/${memberId}?tab=workout`)
    } catch (err) {
      toast.error(getApiError(err, t('plans.workout.error.assignFailed')))
    } finally {
      setSubmitting(false)
    }
  }

  async function toggleExpand(planId: string) {
    if (expandedPlan === planId) {
      setExpandedPlan(null)
      return
    }
    if (planAssignments[planId]) {
      setExpandedPlan(planId)
      return
    }
    setLoadingExpand(planId)
    try {
      const fetched = await workoutService.getPlanAssignments({ planId })
      setPlanAssignments((prev) => ({ ...prev, [planId]: fetched }))
      setExpandedPlan(planId)
    } catch (err) {
      toast.error(getApiError(err, t('plans.workout.error.loadStudentsFailed')))
    } finally {
      setLoadingExpand(null)
    }
  }

  async function confirmUnassign() {
    if (!unassignTarget) return
    setConfirmingUnassign(true)
    try {
      await workoutService.unassignMember(unassignTarget.assignmentId)
      const planId = unassignTarget.planId
      setPlanAssignments((prev) => ({
        ...prev,
        [planId]: (prev[planId] ?? []).filter(
          (a) => a.assignmentId !== unassignTarget.assignmentId
        ),
      }))
      toast.success(t('plans.workout.success.unassigned', { defaultValue: 'Đã hủy giao giáo án' }))
      setUnassignTarget(null)
    } catch (err) {
      toast.error(getApiError(err, t('plans.workout.error.unassignFailed')))
    } finally {
      setConfirmingUnassign(false)
    }
  }

  return {
    t,
    plans,
    loading,
    error,
    reload,
    students,
    search,
    setSearch,
    status,
    setStatus,
    filterOpen,
    setFilterOpen,
    draftStatus,
    setDraftStatus,
    createOpen,
    setCreateOpen,
    name,
    setName,
    description,
    setDescription,
    assignPlan,
    setAssignPlan,
    memberId,
    setMemberId,
    startDate,
    setStartDate,
    assignNotes,
    setAssignNotes,
    action,
    setAction,
    submitting,
    expandedPlan,
    planAssignments,
    loadingExpand,
    unassignTarget,
    setUnassignTarget,
    confirmingUnassign,
    createPlan,
    activate,
    confirmAction,
    assign,
    toggleExpand,
    confirmUnassign,
  }
}
