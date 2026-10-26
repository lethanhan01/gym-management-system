import { FormEvent, useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { queryKeys } from '@/lib/query-keys'
import { getApiError } from '@/lib/api-error'
import { localDateTimeInputToIso, todayInput, toDateTimeLocalInput } from '@/utils/date'
import { facilityService } from '@/services/facility.service'
import { memberService } from '@/services/member.service'
import { trainingSessionService } from '@/services/training-session.service'
import workoutService from '@/services/workout.service'
import type { WorkoutAssignmentSummary } from '@/types/workout'
import { toast } from '@/lib/toast'
import type { Slot } from './CreateSessionTimeSection'
import type { PlanDayOption } from './CreateSessionPlanSection'

const DAY_KEYS = ['', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const

export function useCreateSession() {
  const { t, i18n } = useTranslation(['trainer', 'common'])
  const { id } = useParams()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const editing = Boolean(id)

  const [activeAssignment, setActiveAssignment] = useState<WorkoutAssignmentSummary | null>(null)
  const [assignmentLoading, setAssignmentLoading] = useState(false)
  const [assignmentError, setAssignmentError] = useState<string | null>(null)
  const [memberId, setMemberId] = useState(searchParams.get('memberId') ?? '')
  const [roomId, setRoomId] = useState('')
  const [selectedPlanId, setSelectedPlanId] = useState('')
  const [selectedPlanDayId, setSelectedPlanDayId] = useState('')
  const [linkedPlanName, setLinkedPlanName] = useState<string | null>(null)
  const [linkedPlanDayName, setLinkedPlanDayName] = useState<string | null>(null)
  const [startTime, setStartTime] = useState('')
  const [duration, setDuration] = useState(60)
  const [selectedDate, setSelectedDate] = useState(() => todayInput())
  const [availabilitySlots, setAvailabilitySlots] = useState<Slot[]>([])
  const [selectedSlot, setSelectedSlot] = useState<{ startTime: string; endTime: string } | null>(null)
  const [slotsLoading, setSlotsLoading] = useState(false)
  const [editBlocked, setEditBlocked] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const currentLocale = i18n.language === 'ja' ? 'ja-JP' : 'vi-VN'

  const membersQuery = useQuery({
    queryKey: queryKeys.members.list({ pageSize: 100 }),
    queryFn: () => memberService.list({ pageSize: 100 }),
  })

  const roomsQuery = useQuery({
    queryKey: queryKeys.facilities.list(),
    queryFn: () => facilityService.listRooms(),
  })

  const plansQuery = useQuery({
    queryKey: queryKeys.workouts.plans(),
    queryFn: () => workoutService.getPlans(),
  })

  const sessionQuery = useQuery({
    queryKey: queryKeys.sessions.detail(id ?? ''),
    queryFn: () => trainingSessionService.getSession(id!),
    enabled: Boolean(id),
  })

  const students = membersQuery.data?.data ?? []
  const rooms = roomsQuery.data ?? []
  const plans = (plansQuery.data ?? []).filter((p) => p.status === 'active')
  const loading = membersQuery.isLoading || roomsQuery.isLoading || plansQuery.isLoading || (editing && sessionQuery.isLoading)
  const loadError = membersQuery.error || roomsQuery.error || plansQuery.error || sessionQuery.error
  const error = submitError || (loadError ? getApiError(loadError, t('sessions.create.error.loadFailed')) : null)

  useEffect(() => {
    const existingSession = sessionQuery.data
    if (!existingSession) return
    setMemberId(existingSession.memberId)
    setRoomId(existingSession.roomId ?? '')
    setSelectedPlanDayId(existingSession.planDayId ?? '')
    setLinkedPlanName(existingSession.workoutPlan?.name ?? null)
    setLinkedPlanDayName(existingSession.planDay?.name ?? null)
    setStartTime(toDateTimeLocalInput(existingSession.startTime))
    setDuration(
      Math.max(
        1,
        Math.round(
          (new Date(existingSession.endTime).getTime() - new Date(existingSession.startTime).getTime()) / 60000
        )
      )
    )
    if (existingSession.status !== 'scheduled' || new Date(existingSession.startTime) <= new Date()) {
      setEditBlocked(true)
      setSubmitError(t('sessions.create.error.editBlocked'))
    }
  }, [sessionQuery.data, t])

  useEffect(() => {
    if (editing || !memberId) {
      setActiveAssignment(null)
      setAssignmentError(null)
      setAssignmentLoading(false)
      if (!editing) {
        setSelectedPlanId('')
        setSelectedPlanDayId('')
      }
      return
    }

    let active = true
    setAssignmentLoading(true)
    setAssignmentError(null)
    setActiveAssignment(null)
    setSelectedPlanId('')
    setSelectedPlanDayId('')

    workoutService
      .getAssignments(memberId, { status: 'active', limit: 1 })
      .then((assignments) => {
        if (!active) return
        setActiveAssignment(assignments[0] ?? null)
      })
      .catch((err) => {
        if (!active) return
        setAssignmentError(getApiError(err, t('sessions.create.error.loadPlanFailed')))
      })
      .finally(() => {
        if (active) setAssignmentLoading(false)
      })

    return () => {
      active = false
    }
  }, [editing, memberId, t])

  useEffect(() => {
    if (editing || !memberId) {
      setAvailabilitySlots([])
      setSelectedSlot(null)
      return
    }

    let active = true
    setSlotsLoading(true)
    setSelectedSlot(null)

    trainingSessionService
      .getTrainerAvailabilityForTrainer(selectedDate, '', memberId)
      .then((data) => {
        if (!active) return
        setAvailabilitySlots(data.slots)
      })
      .catch(() => {
        if (!active) return
        setAvailabilitySlots([])
      })
      .finally(() => {
        if (active) setSlotsLoading(false)
      })

    return () => {
      active = false
    }
  }, [editing, memberId, selectedDate])

  function formatPlanDayOption(day: PlanDayOption) {
    const dayKey = DAY_KEYS[day.dayOfWeek]
    const dayName = dayKey ? t(`plans.builder.dayLabels.${dayKey}`) : String(day.dayOfWeek)
    return t('sessions.create.planDayOptionFormat', {
      dayNumber: day.dayNumber,
      weekNumber: day.weekNumber,
      dayName,
      name: day.name,
    })
  }

  function formatDisplayDateTime(iso: string) {
    if (!iso) return ''
    const d = new Date(iso)
    if (Number.isNaN(d.getTime())) return ''
    return d.toLocaleString(currentLocale, {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone: 'Asia/Ho_Chi_Minh',
    })
  }

  const computedStartTime = useMemo(() => {
    if (selectedSlot) return selectedSlot.startTime
    return localDateTimeInputToIso(startTime) || ''
  }, [selectedSlot, startTime])

  const computedEndTime = useMemo(() => {
    if (selectedSlot) return selectedSlot.endTime
    if (!computedStartTime || !Number.isFinite(duration) || duration <= 0) return ''
    const start = new Date(computedStartTime)
    return new Date(start.getTime() + duration * 60000).toISOString()
  }, [selectedSlot, computedStartTime, duration])

  const effectiveDuration = useMemo(() => {
    if (selectedSlot && computedStartTime && computedEndTime) {
      return Math.max(
        1,
        Math.round(
          (new Date(computedEndTime).getTime() - new Date(computedStartTime).getTime()) / 60000
        )
      )
    }
    return duration
  }, [selectedSlot, computedStartTime, computedEndTime, duration])

  const selectedPlan = useMemo(
    () => plans.find((plan) => plan.planId === selectedPlanId) ?? null,
    [plans, selectedPlanId]
  )

  const planDayOptions: PlanDayOption[] = useMemo(() => {
    if (activeAssignment?.plan?.days) return activeAssignment.plan.days
    return selectedPlan?.days ?? []
  }, [activeAssignment, selectedPlan])

  const hasWorkoutPlanLink = editing
    ? true
    : Boolean(memberId) &&
      !assignmentLoading &&
      !assignmentError &&
      Boolean(selectedPlanDayId) &&
      (Boolean(activeAssignment) || Boolean(selectedPlanId))

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!memberId || !roomId || !computedStartTime || !computedEndTime || !hasWorkoutPlanLink) return
    setSubmitting(true)
    setSubmitError(null)
    try {
      const payload = {
        roomId,
        startTime: computedStartTime,
        endTime: computedEndTime,
      }
      if (editing && id) {
        await trainingSessionService.updateSession(id, payload)
      } else {
        let assignmentId = activeAssignment?.assignmentId ?? ''
        if (!assignmentId) {
          const assignment = await workoutService.assignPlan(memberId, {
            planId: Number(selectedPlanId),
            startDate: selectedDate,
          })
          assignmentId = assignment.assignmentId
        }
        await trainingSessionService.createSession({
          ...payload,
          memberId,
          assignmentId,
          planDayId: selectedPlanDayId,
        })
      }
      navigate('/trainer/sessions')
    } catch (err) {
      toast.error(getApiError(err, t('sessions.create.error.saveFailed')), {
        action: { label: t('common:button.retry'), onClick: () => handleSubmit(event) },
      })
    } finally {
      setSubmitting(false)
    }
  }

  return {
    t,
    id,
    editing,
    students,
    rooms,
    plans,
    activeAssignment,
    assignmentLoading,
    assignmentError,
    memberId,
    setMemberId,
    roomId,
    setRoomId,
    selectedPlanId,
    setSelectedPlanId,
    selectedPlanDayId,
    setSelectedPlanDayId,
    linkedPlanName,
    linkedPlanDayName,
    startTime,
    setStartTime,
    duration,
    setDuration,
    selectedDate,
    setSelectedDate,
    availabilitySlots,
    selectedSlot,
    setSelectedSlot,
    slotsLoading,
    loading,
    editBlocked,
    submitting,
    error,
    setError: setSubmitError,
    currentLocale,
    formatPlanDayOption,
    formatDisplayDateTime,
    computedStartTime,
    computedEndTime,
    effectiveDuration,
    planDayOptions,
    hasWorkoutPlanLink,
    handleSubmit,
  }
}
