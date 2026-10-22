import { FormEvent, useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ArrowLeft, Calendar as CalendarIcon, Clock3, Dumbbell } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { getApiError } from '@/lib/api-error'
import { localDateTimeInputToIso, toDateTimeLocalInput } from '@/utils/date'
import { facilityService, type GymRoom } from '@/services/facility.service'
import { memberService, type TrainerStudentSummary } from '@/services/member.service'
import { trainingSessionService } from '@/services/training-session.service'
import workoutService, {
  type WorkoutAssignmentSummary,
  type WorkoutPlan,
  type WorkoutPlanDay,
} from '@/services/workout.service'
import { StudentCombobox } from '@/components/trainer/StudentCombobox'
import { Button, ButtonLink, SubmitButton } from '@/components/ui/actions'
import { Badge, Card, CardContent, CardFooter } from '@/components/ui/data-display'
import { Alert, Skeleton } from '@/components/ui/feedback'
import { DatePickerInput, DateTimePickerInput, Form, FormField, Input, Select } from '@/components/ui/forms'
import { Page, PageHeader, PageSkeleton } from '@/components/ui/layout'
import { toast } from '@/lib/toast'
import { cn } from '@/utils/cn'

type PlanDayOption = Pick<
  WorkoutPlanDay,
  'planDayId' | 'dayNumber' | 'weekNumber' | 'dayOfWeek' | 'name'
>

type Slot = {
  slotIndex: number
  startTime: string
  endTime: string
  available: boolean
  reason?: string
}

const DAY_KEYS = ['', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const

interface CreateSessionPlanSectionProps {
  editing: boolean
  linkedPlanName: string | null
  linkedPlanDayName: string | null
  memberId: string
  activeAssignment: WorkoutAssignmentSummary | null
  assignmentLoading: boolean
  assignmentError: string | null
  selectedPlanId: string
  setSelectedPlanId: (id: string) => void
  plans: WorkoutPlan[]
  selectedPlanDayId: string
  setSelectedPlanDayId: (id: string) => void
  planDayOptions: PlanDayOption[]
  formatPlanDayOption: (day: PlanDayOption) => string
}

function CreateSessionPlanSection({
  editing,
  linkedPlanName,
  linkedPlanDayName,
  memberId,
  activeAssignment,
  assignmentLoading,
  assignmentError,
  selectedPlanId,
  setSelectedPlanId,
  plans,
  selectedPlanDayId,
  setSelectedPlanDayId,
  planDayOptions,
  formatPlanDayOption,
}: Readonly<CreateSessionPlanSectionProps>) {
  const { t } = useTranslation(['trainer', 'common'])
  if (editing) {
    return (
      <div className="grid gap-4 md:grid-cols-2">
        <FormField label={t('sessions.create.fieldWorkoutPlan')}>
          <div className="flex items-center gap-2.5 rounded-xl border border-line-subtle bg-surface-sunken px-4 py-3 text-sm text-fg-primary">
            <Dumbbell size={16} className="text-action-accent shrink-0" />
            <span className="truncate">{linkedPlanName ?? t('sessions.create.notLinked')}</span>
          </div>
        </FormField>
        <FormField label={t('sessions.create.fieldPlanDay')}>
          <div className="flex items-center gap-2.5 rounded-xl border border-line-subtle bg-surface-sunken px-4 py-3 text-sm text-fg-primary">
            <CalendarIcon size={16} className="text-action-accent shrink-0" />
            <span className="truncate">{linkedPlanDayName ?? t('sessions.create.noPlanDay')}</span>
          </div>
        </FormField>
      </div>
    )
  }

  if (!memberId) {
    return null
  }

  return (
    <div className="space-y-4 rounded-xl border border-line-subtle bg-surface-sunken p-4">
      <FormField
        label={t('sessions.create.fieldWorkoutPlan')}
        required={!activeAssignment?.plan}
        error={assignmentError ?? undefined}
      >
        {assignmentLoading && <Skeleton className="h-11 w-full rounded-xl" />}
        {!assignmentLoading && activeAssignment?.plan && (
          <Card
            variant="glass"
            padding="sm"
            className="border-line-accent-subtle bg-action-accent/5"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1 min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <Dumbbell size={16} className="text-action-accent shrink-0" />
                  <p className="text-sm font-semibold text-fg-primary truncate">
                    {activeAssignment.plan.name}
                  </p>
                </div>
                {activeAssignment.plan.description && (
                  <p className="text-xs text-fg-secondary line-clamp-2">
                    {activeAssignment.plan.description}
                  </p>
                )}
              </div>
              <Badge tone="accent" size="sm" className="shrink-0">
                {t('sessions.create.assignedPlanBadge')}
              </Badge>
            </div>
          </Card>
        )}
        {!assignmentLoading && !activeAssignment?.plan && (
          <>
            <Select
              value={selectedPlanId}
              onValueChange={setSelectedPlanId}
              required
              options={[
                { value: '', label: t('sessions.create.selectPlan') },
                ...plans.map((plan) => ({
                  value: plan.planId,
                  label: plan.name,
                })),
              ]}
            />
            {plans.length === 0 && (
              <p className="text-xs text-fg-secondary mt-1">
                {t('sessions.create.noActivePlan')}
              </p>
            )}
          </>
        )}
      </FormField>

      <FormField
        label={t('sessions.create.fieldPlanDay')}
        required
      >
        {assignmentLoading ? (
          <Skeleton className="h-11 w-full rounded-xl" />
        ) : (
          <Select
            value={selectedPlanDayId}
            onValueChange={setSelectedPlanDayId}
            disabled={planDayOptions.length === 0}
            required
            options={[
              {
                value: '',
                label:
                  planDayOptions.length > 0
                    ? t('sessions.create.selectPlanDay')
                    : t('sessions.create.selectPlanFirst'),
              },
              ...planDayOptions.map((day) => ({
                value: day.planDayId,
                label: formatPlanDayOption(day),
              })),
            ]}
          />
        )}
      </FormField>
    </div>
  )
}

function getSessionSlotButtonClassName(isSelected: boolean, available: boolean): string {
  if (isSelected) {
    return 'border-2 border-action-accent bg-action-accent/20 text-fg-primary shadow-xs ring-1 ring-action-accent/40'
  }
  if (available) {
    return 'border border-line-subtle bg-surface-sunken text-fg-primary hover:border-action-accent/40 hover:bg-surface-elevated'
  }
  return 'cursor-not-allowed border border-line-subtle bg-surface-sunken text-fg-muted opacity-50'
}

interface CreateSessionTimeSectionProps {
  editing: boolean
  memberId: string
  selectedDate: string
  setSelectedDate: (date: string) => void
  slotsLoading: boolean
  availabilitySlots: Slot[]
  selectedSlot: { startTime: string; endTime: string } | null
  setSelectedSlot: (slot: { startTime: string; endTime: string } | null) => void
  currentLocale: string
  startTime: string
  setStartTime: (time: string) => void
  duration: number
  setDuration: (duration: number) => void
  editBlocked: boolean
}

function CreateSessionTimeSection({
  editing,
  memberId,
  selectedDate,
  setSelectedDate,
  slotsLoading,
  availabilitySlots,
  selectedSlot,
  setSelectedSlot,
  currentLocale,
  startTime,
  setStartTime,
  duration,
  setDuration,
  editBlocked,
}: Readonly<CreateSessionTimeSectionProps>) {
  const { t } = useTranslation(['trainer', 'common'])
  if (editing) {
    return (
      <div className="grid gap-4 md:grid-cols-2">
        <FormField
          label={t('sessions.create.fieldStartTime')}
          required
        >
          <DateTimePickerInput
            value={startTime}
            onChange={setStartTime}
            placeholder={t('sessions.create.startTimePlaceholder')}
            aria-label={t('sessions.create.fieldStartTime')}
            disabled={editBlocked}
          />
        </FormField>

        <FormField
          label={t('sessions.create.fieldDuration')}
          required
          hint={t('sessions.create.durationHint')}
        >
          <Input
            type="number"
            min={15}
            max={360}
            step={15}
            value={duration}
            onChange={(event) => setDuration(Number(event.target.value))}
            disabled={editBlocked}
            required
            trailingIcon={
              <span className="text-xs text-fg-muted">
                {t('sessions.create.minutesUnit')}
              </span>
            }
          />
        </FormField>
      </div>
    )
  }

  if (!memberId) {
    return null
  }

  const formatIsoTime = (iso: string) =>
    new Date(iso).toLocaleTimeString(currentLocale, {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone: 'Asia/Ho_Chi_Minh',
    })

  return (
    <div className="space-y-4">
      <FormField
        label={t('sessions.create.fieldStartTime')}
        required
        hint={t('sessions.create.selectDateHint')}
      >
        <DatePickerInput
          value={selectedDate}
          onChange={setSelectedDate}
          min={new Date().toISOString().slice(0, 10)}
          aria-label={t('sessions.create.fieldStartTime')}
          required
        />
      </FormField>

      <div className="space-y-2">
        <span className="flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-fg-primary select-none">
          <span>{t('sessions.create.availableSlots')}</span>
          <span className="text-status-danger-fg font-bold" aria-hidden="true">*</span>
        </span>

        {slotsLoading && (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 py-1">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-14 rounded-xl" />
            ))}
          </div>
        )}

        {!slotsLoading && availabilitySlots.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {availabilitySlots.map((slot) => {
              const isSelected =
                selectedSlot?.startTime === slot.startTime &&
                selectedSlot?.endTime === slot.endTime
              return (
                <Button
                  variant="plain"
                  key={slot.slotIndex}
                  type="button"
                  disabled={!slot.available}
                  onClick={() => setSelectedSlot(slot)}
                  className={cn(
                    'relative flex flex-col items-center justify-center rounded-xl p-3 text-center text-sm font-semibold transition-all touch-manipulation',
                    getSessionSlotButtonClassName(Boolean(isSelected), slot.available)
                  )}
                >
                  <span>
                    {formatIsoTime(slot.startTime)} - {formatIsoTime(slot.endTime)}
                  </span>
                  {!slot.available && (
                    <Badge
                      tone={slot.reason === 'PAST_TIME' ? 'neutral' : 'danger'}
                      size="sm"
                      className="mt-1.5 text-[10px] py-0 px-1.5 font-normal"
                    >
                      {slot.reason === 'PAST_TIME'
                        ? t('sessions.create.slotPast')
                        : t('sessions.create.slotBusy')}
                    </Badge>
                  )}
                </Button>
              )
            })}
          </div>
        )}

        {!slotsLoading && availabilitySlots.length === 0 && (
          <Alert
            tone="neutral"
            emphasis="subtle"
            className="py-3"
            description={t('sessions.create.noSlots')}
          />
        )}
      </div>
    </div>
  )
}

export default function CreateSessionPage() {
  const { t, i18n } = useTranslation(['trainer', 'common'])
  const { id } = useParams()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const editing = Boolean(id)
  const [students, setStudents] = useState<TrainerStudentSummary[]>([])
  const [rooms, setRooms] = useState<GymRoom[]>([])
  const [plans, setPlans] = useState<WorkoutPlan[]>([])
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
  const [selectedDate, setSelectedDate] = useState(() => {
    const d = new Date()
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  })
  const [availabilitySlots, setAvailabilitySlots] = useState<Slot[]>([])
  const [selectedSlot, setSelectedSlot] = useState<{ startTime: string; endTime: string } | null>(null)
  const [slotsLoading, setSlotsLoading] = useState(false)
  const [loading, setLoading] = useState(true)
  const [editBlocked, setEditBlocked] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const currentLocale = i18n.language === 'ja' ? 'ja-JP' : 'vi-VN'

  function formatPlanDayOption(day: PlanDayOption) {
    const dayKey = DAY_KEYS[day.dayOfWeek]
    const dayName = dayKey
      ? t(`plans.builder.dayLabels.${dayKey}`)
      : String(day.dayOfWeek)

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

  useEffect(() => {
    let active = true
    async function load() {
      setLoading(true)
      setError(null)
      try {
        const [studentResult, roomResult, existingSession, planResult] = await Promise.all([
          memberService.list({ pageSize: 100 }),
          facilityService.listRooms(),
          id ? trainingSessionService.getSession(id) : Promise.resolve(null),
          workoutService.getPlans(),
        ])
        if (!active) return
        setStudents(studentResult.data)
        setRooms(roomResult)
        setPlans(planResult.filter((plan) => plan.status === 'active'))
        if (existingSession) {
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
                (new Date(existingSession.endTime).getTime() -
                  new Date(existingSession.startTime).getTime()) /
                  60000
              )
            )
          )
          if (
            existingSession.status !== 'scheduled' ||
            new Date(existingSession.startTime) <= new Date()
          ) {
            setEditBlocked(true)
            setError(t('sessions.create.error.editBlocked'))
          }
        }
      } catch (err) {
        setError(getApiError(err, t('sessions.create.error.loadFailed')))
      } finally {
        if (active) setLoading(false)
      }
    }
    void load()
    return () => {
      active = false
    }
  }, [id, t])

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

    return () => { active = false }
  }, [editing, memberId, selectedDate])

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
    setError(null)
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
        action: { label: t('common:button.retry'), onClick: handleSubmit },
      })
    } finally {
      setSubmitting(false)
    }
  }

  if (loading)
    return (
      <Page>
        <PageSkeleton rows={5} />
      </Page>
    )

  return (
    <Page className="max-w-3xl">
      <PageHeader
        eyebrow={t('sessions.create.eyebrow')}
        title={editing ? t('sessions.create.titleEdit') : t('sessions.create.title')}
        description={t('sessions.create.description')}
        actions={
          <ButtonLink
            variant="outline"
            to={id ? `/trainer/sessions/${id}` : '/trainer/sessions'}
          >
            <ArrowLeft size={16} /> {t('sessions.create.back')}
          </ButtonLink>
        }
      />

      {editBlocked && (
        <Alert
          tone="warning"
          className="mb-6"
          title={t('sessions.create.error.editBlockedTitle')}
          description={t('sessions.create.error.editBlocked')}
        />
      )}

      {error && !editBlocked && (
        <Alert
          tone="danger"
          className="mb-6"
          title={t('sessions.create.error.generalTitle')}
          description={error}
          onClose={() => setError(null)}
        />
      )}

      <Card variant="compact" className="p-0">
        <Form noValidate onSubmit={handleSubmit}>
          <CardContent noPaddingTop className="p-6 space-y-6">
            {/* 1. Member Selection */}
            <FormField
              label={t('sessions.create.fieldStudent')}
              required
              fullWidth
            >
              <StudentCombobox
                students={students}
                value={memberId}
                onChange={setMemberId}
                disabled={editing}
              />
            </FormField>

            {/* 2. Workout Plan & Plan Day */}
            <CreateSessionPlanSection
              editing={editing}
              linkedPlanName={linkedPlanName}
              linkedPlanDayName={linkedPlanDayName}
              memberId={memberId}
              activeAssignment={activeAssignment}
              assignmentLoading={assignmentLoading}
              assignmentError={assignmentError}
              selectedPlanId={selectedPlanId}
              setSelectedPlanId={setSelectedPlanId}
              plans={plans}
              selectedPlanDayId={selectedPlanDayId}
              setSelectedPlanDayId={setSelectedPlanDayId}
              planDayOptions={planDayOptions}
              formatPlanDayOption={formatPlanDayOption}
            />

            {/* 3. Room Selection */}
            <FormField
              label={t('sessions.create.fieldRoom')}
              required
            >
              <Select
                value={roomId}
                onValueChange={setRoomId}
                required
                options={[
                  { value: '', label: t('sessions.create.selectRoom') },
                  ...rooms.map((room) => ({
                    value: room.roomId,
                    label: `${room.roomCode} - ${room.name} (${room.capacity} ${t('sessions.create.capacityUnit')})`,
                  })),
                ]}
              />
            </FormField>

            {/* 4. Date & Slots (Create Mode) / Start Time & Duration (Edit Mode) */}
            <CreateSessionTimeSection
              editing={editing}
              memberId={memberId}
              selectedDate={selectedDate}
              setSelectedDate={setSelectedDate}
              slotsLoading={slotsLoading}
              availabilitySlots={availabilitySlots}
              selectedSlot={selectedSlot}
              setSelectedSlot={setSelectedSlot}
              currentLocale={currentLocale}
              startTime={startTime}
              setStartTime={setStartTime}
              duration={duration}
              setDuration={setDuration}
              editBlocked={editBlocked}
            />

            {/* 5. Summary Feedback Banner */}
            <Alert
              tone="info"
              emphasis="subtle"
              icon={<Clock3 size={18} className="text-status-info-fg shrink-0" />}
              title={t('sessions.create.summaryTitle')}
              description={
                computedEndTime ? (
                  <span className="font-medium text-fg-primary">
                    {computedStartTime ? formatDisplayDateTime(computedStartTime) : ''}{' '}
                    &rarr; {formatDisplayDateTime(computedEndTime)}{' '}
                    ({effectiveDuration} {t('sessions.create.minutesUnit')})
                  </span>
                ) : (
                  t('sessions.create.endUnknown')
                )
              }
            />
          </CardContent>

          {/* 6. Footer Actions */}
          <CardFooter
            align="end"
            responsiveStack
            className="px-6 py-4 border-t border-line-subtle bg-surface-sunken"
          >
            <ButtonLink
              variant="outline-white"
              to={id ? `/trainer/sessions/${id}` : '/trainer/sessions'}
            >
              {t('sessions.create.cancel')}
            </ButtonLink>
            <SubmitButton
              loading={submitting}
              disabled={
                editBlocked ||
                !memberId ||
                !roomId ||
                (!editing && !selectedSlot) ||
                (editing && !computedEndTime) ||
                !hasWorkoutPlanLink
              }
            >
              {editing ? t('sessions.create.save') : t('sessions.create.submit')}
            </SubmitButton>
          </CardFooter>
        </Form>
      </Card>
    </Page>
  )
}
