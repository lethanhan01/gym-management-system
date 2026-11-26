import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

import { getApiError } from '@/lib/api-error'
import { formatDate, todayInput } from '@/utils/date'
import { memberService } from '@/services/member.service'
import type { MemberProgress, TrainerStudentDetail } from '@/types/member'
import { trainingSessionService } from '@/services/training-session.service'
import type { TrainingSession } from '@/types/training-session'
import workoutService from '@/services/workout.service'
import type { WorkoutAssignmentSummary, WorkoutPlan } from '@/types/workout'

export type StudentDetailTab = 'overview' | 'sessions' | 'workout'

export function useStudentDetail() {
  const { t } = useTranslation('trainer')
  const { id = '' } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()
  const tab = (searchParams.get('tab') as StudentDetailTab) || 'overview'

  const [student, setStudent] = useState<TrainerStudentDetail | null>(null)
  const [sessions, setSessions] = useState<TrainingSession[]>([])
  const [progress, setProgress] = useState<MemberProgress[]>([])
  const [assignments, setAssignments] = useState<WorkoutAssignmentSummary[]>([])
  const [activePlan, setActivePlan] = useState<WorkoutPlan | null>(null)
  const [plans, setPlans] = useState<WorkoutPlan[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [assignOpen, setAssignOpen] = useState(false)
  const [assignPlanId, setAssignPlanId] = useState('')
  const [assignDate, setAssignDate] = useState(todayInput())
  const [assignNotes, setAssignNotes] = useState('')
  const [assigning, setAssigning] = useState(false)
  const [unassignOpen, setUnassignOpen] = useState(false)
  const [openedSessionId, setOpenedSessionId] = useState<string | null>(null)
  const [unassigning, setUnassigning] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [studentData, sessionResult, progressData, assignmentData, planData] =
        await Promise.all([
          memberService.getById({ memberId: id }),
          trainingSessionService.getSessions({ memberId: id, pageSize: 100, sort: 'start_time:desc' }),
          memberService.getProgress({ memberId: id, limit: 100 }),
          workoutService.getAssignments({ memberId: id, limit: 20 }),
          workoutService.getPlans(),
        ])
      setStudent(studentData)
      setSessions(sessionResult.data)
      setProgress(progressData)
      setAssignments(assignmentData)
      setPlans(planData.filter((plan) => plan.status === 'active'))
      const firstActive = assignmentData.find((item) => item.status === 'active')
      setActivePlan(firstActive ? await workoutService.getPlan({ id: firstActive.planId }) : null)
    } catch (err) {
      setError(getApiError(err, t('students.detail.error.loadFailed')))
    } finally {
      setLoading(false)
    }
  }, [id, t])

  useEffect(() => {
    void load()
  }, [load])

  const chartData = useMemo(
    () =>
      [...progress].reverse().map((item) => ({
        date: formatDate(item.recordedAt),
        weight: item.weight ? Number(item.weight) : null,
        bmi: item.bmi ? Number(item.bmi) : null,
      })),
    [progress],
  )
  const activeSubscription = useMemo(
    () => student?.subscriptions.find((item) => item.status === 'active') ?? null,
    [student?.subscriptions],
  )
  const upcomingSession = useMemo(() => {
    const now = Date.now()
    return sessions.reduce<TrainingSession | undefined>((next, item) => {
      if (item.status !== 'scheduled') return next
      const startTime = new Date(item.startTime).getTime()
      if (startTime <= now) return next
      if (!next || startTime < new Date(next.startTime).getTime()) return item
      return next
    }, undefined)
  }, [sessions])
  const assignmentHistory = useMemo(
    () => assignments.filter((item) => item.status !== 'active'),
    [assignments],
  )
  const activeAssignments = useMemo(
    () => assignments.filter((item) => item.status === 'active'),
    [assignments],
  )
  const latestProgress = progress[0]

  function selectTab(nextTab: StudentDetailTab) {
    const next = new URLSearchParams(searchParams)
    next.set('tab', nextTab)
    setSearchParams(next)
  }

  async function handleAssign(event: FormEvent) {
    event.preventDefault()
    if (!assignPlanId) return
    setAssigning(true)
    setError(null)
    try {
      await workoutService.assignPlan(id, {
        planId: Number(assignPlanId),
        startDate: assignDate,
        notes: assignNotes.trim() || undefined,
      })
      setAssignOpen(false)
      setAssignNotes('')
      await load()
      selectTab('workout')
    } catch (err) {
      setError(getApiError(err, t('students.detail.error.assignFailed')))
    } finally {
      setAssigning(false)
    }
  }

  async function handleUnassign() {
    const target = activeAssignments[0]
    if (!target) return
    setUnassigning(true)
    try {
      await workoutService.unassignMember(target.assignmentId)
      setUnassignOpen(false)
      await load()
    } catch (err) {
      setError(getApiError(err, t('students.detail.error.unassignFailed')))
    } finally {
      setUnassigning(false)
    }
  }

  return {
    id,
    tab,
    selectTab,
    student,
    sessions,
    progress,
    activePlan,
    plans,
    loading,
    error,
    load,
    chartData,
    activeSubscription,
    upcomingSession,
    assignmentHistory,
    activeAssignments,
    latestProgress,
    assignOpen,
    setAssignOpen,
    assignPlanId,
    setAssignPlanId,
    assignDate,
    setAssignDate,
    assignNotes,
    setAssignNotes,
    assigning,
    handleAssign,
    unassignOpen,
    setUnassignOpen,
    unassigning,
    handleUnassign,
    openedSessionId,
    setOpenedSessionId,
  }
}
