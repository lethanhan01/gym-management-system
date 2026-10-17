import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  CheckCircle2,
  Clock,
  Dumbbell,
  Loader2,
  User,
  AlertCircle,
  CalendarDays,
} from 'lucide-react'
import { Alert, Button, Modal, Skeleton } from '@/components/ui'
import { toast } from '@/lib/toast'
import { getApiError, getApiErrorCode } from '@/lib/api-error'
import {
  trainingSessionService,
  type MemberActivePlanBookingData,
  type TrainerAvailabilityData,
  type TrainerAvailabilitySlot,
} from '@/services/training-session.service'

function formatDateKey(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function getNext7Days(): Array<{ dateStr: string; dateObj: Date }> {
  const days: Array<{ dateStr: string; dateObj: Date }> = []
  const base = new Date()
  for (let i = 0; i < 7; i++) {
    const d = new Date(base)
    d.setDate(base.getDate() + i)
    days.push({
      dateStr: formatDateKey(d),
      dateObj: d,
    })
  }
  return days
}

function formatSlotTime(iso: string): string {
  const d = new Date(iso)
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })
}

function getAvailableDayLabel(
  idx: number,
  dateObj: Date,
  locale: string,
  todayLabel: string,
  tomorrowLabel: string
): string {
  if (idx === 0) return todayLabel
  if (idx === 1) return tomorrowLabel
  return dateObj.toLocaleDateString(locale, { weekday: 'short' })
}

function getSlotButtonClassName(isSelected: boolean, available: boolean, scheduledCount: number): string {
  if (isSelected) {
    return 'border border-action-accent bg-action-accent/20 text-fg-primary shadow-md'
  }
  if (available && scheduledCount < 3) {
    return 'border border-border-subtle bg-bg-surface text-fg-primary hover:border-action-accent/40 hover:bg-bg-elevated'
  }
  return 'cursor-not-allowed border border-border-subtle/50 bg-bg-surface text-fg-muted/40 opacity-50'
}

function renderSlotBadge(
  slot: TrainerAvailabilitySlot,
  isSelected: boolean,
  labels: { available: string; past: string; occupied: string }
) {
  if (slot.available) {
    return (
      <span className={isSelected ? 'font-bold text-action-accent' : 'text-status-success-fg'}>
        {labels.available}
      </span>
    )
  }
  if (slot.reason === 'PAST_TIME') {
    return <span className="text-fg-muted">{labels.past}</span>
  }
  return <span className="text-status-danger-fg">{labels.occupied}</span>
}

interface BookingSlotsSectionProps {
  loadingAvailability: boolean
  slots?: TrainerAvailabilitySlot[]
  selectedSlot: TrainerAvailabilitySlot | null
  scheduledCount: number
  onSelectSlot: (slot: TrainerAvailabilitySlot) => void
}

function BookingSlotsSection({
  loadingAvailability,
  slots,
  selectedSlot,
  scheduledCount,
  onSelectSlot,
}: Readonly<BookingSlotsSectionProps>) {
  const { t } = useTranslation('member')

  if (loadingAvailability) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 py-2">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} height={48} rounded="xl" />
        ))}
      </div>
    )
  }

  if (!slots || slots.length === 0) {
    return (
      <div className="rounded-xl border border-border-subtle bg-bg-surface p-4 text-center text-sm text-fg-muted">
        {t('workout.schedule.noUpcoming')}
      </div>
    )
  }

  const badgeLabels = {
    available: t('workout.schedule.booking.slotAvailable'),
    past: t('workout.schedule.booking.slotPast'),
    occupied: t('workout.schedule.booking.slotOccupied'),
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-2.5">
      {slots.map((slot) => {
        const isSelected =
          selectedSlot?.startTime === slot.startTime &&
          selectedSlot?.endTime === slot.endTime
        const startTimeFmt = formatSlotTime(slot.startTime)
        const endTimeFmt = formatSlotTime(slot.endTime)

        return (
          <Button
            variant="plain"
            size="compact"
            key={slot.slotIndex}
            type="button"
            disabled={!slot.available || scheduledCount >= 3}
            onClick={() => onSelectSlot(slot)}
            className={`relative flex flex-col items-center justify-center rounded-xl p-2.5 text-center transition-all ${getSlotButtonClassName(
              isSelected,
              slot.available,
              scheduledCount
            )}`}
          >
            <div className="flex items-center gap-1 text-xs sm:text-sm font-semibold whitespace-nowrap">
              <Clock size={12} className={isSelected ? 'text-action-accent' : 'text-fg-muted'} />
              <span>
                {startTimeFmt} - {endTimeFmt}
              </span>
            </div>
            <span className="mt-0.5 text-[10px] sm:text-[11px] font-medium whitespace-nowrap">
              {renderSlotBadge(slot, isSelected, badgeLabels)}
            </span>
          </Button>
        )
      })}
    </div>
  )
}

function getPlanDayButtonClassName(
  isSelected: boolean,
  isAvailable: boolean,
  isCompleted: boolean
): string {
  if (isSelected) {
    return 'border border-action-accent bg-action-accent/15 text-fg-primary shadow-md ring-1 ring-action-accent'
  }
  if (isAvailable) {
    return 'border border-border-subtle bg-bg-surface text-fg-primary hover:border-action-accent/40 hover:bg-bg-elevated'
  }
  if (isCompleted) {
    return 'cursor-not-allowed border border-border-subtle/50 bg-bg-surface text-fg-muted/60 opacity-60'
  }
  return 'cursor-not-allowed border border-status-warning-border/50 bg-status-warning-subtle/30 text-fg-muted opacity-75'
}

interface BookingPlanDaysSectionProps {
  loadingPlan: boolean
  planBookingData: MemberActivePlanBookingData
  selectedPlanDayId: string
  onSelectPlanDay: (planDayId: string) => void
}

function BookingPlanDaysSection({
  loadingPlan,
  planBookingData,
  selectedPlanDayId,
  onSelectPlanDay,
}: Readonly<BookingPlanDaysSectionProps>) {
  const { t } = useTranslation('member')
  if (loadingPlan) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 py-1">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} height={68} rounded="xl" />
        ))}
      </div>
    )
  }

  if (!planBookingData.days?.length) {
    return null
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
      {planBookingData.days.map((day) => {
        const isSelected = selectedPlanDayId === day.planDayId
        const isCompleted = day.status === 'completed'
        const isScheduled = day.status === 'scheduled'
        const isAvailable = day.status === 'available'

        return (
          <Button
            variant="plain"
            size="compact"
            key={day.planDayId}
            type="button"
            disabled={!isAvailable}
            onClick={() => onSelectPlanDay(day.planDayId)}
            className={`relative flex flex-col justify-between rounded-xl p-3 text-left transition-all ${getPlanDayButtonClassName(
              isSelected,
              isAvailable,
              isCompleted
            )}`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className={`text-sm font-semibold truncate ${isSelected ? 'text-action-accent' : 'text-fg-primary'}`}>
                {day.name || t('workout.schedule.dayWeek', { day: day.dayNumber, week: day.weekNumber })}
              </span>
              {isCompleted && (
                <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-status-success-border/50 bg-status-success-subtle px-1.5 py-0.5 text-[10px] font-semibold text-status-success-fg">
                  <CheckCircle2 size={11} />
                  {t('workout.schedule.booking.dayStatusCompleted')}
                </span>
              )}
              {isScheduled && (
                <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-status-warning-border/50 bg-status-warning-subtle px-1.5 py-0.5 text-[10px] font-semibold text-status-warning-fg">
                  <Clock size={11} />
                  {t('workout.schedule.booking.dayStatusScheduled')}
                </span>
              )}
              {isAvailable && (
                <span className={`inline-flex shrink-0 items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10px] font-semibold ${
                  isSelected
                    ? 'border-action-accent/40 bg-action-accent/20 text-action-accent font-bold'
                    : 'border-status-info-border bg-status-info-subtle text-status-info-fg'
                }`}>
                  {t('workout.schedule.booking.dayStatusAvailable')}
                </span>
              )}
            </div>

            <div className="mt-2 flex items-center justify-between text-xs text-fg-muted">
              <span>
                {t('workout.schedule.booking.dayExercisesCount', { count: day.exerciseCount })}
              </span>
              {day.notes && (
                <span className="truncate max-w-[130px] italic text-fg-muted/70 text-[11px]">
                  {day.notes}
                </span>
              )}
            </div>
          </Button>
        )
      })}
    </div>
  )
}

export interface BookPtSessionModalProps {
  open: boolean
  onClose: () => void
  onSuccess: () => void
  scheduledCount?: number
}

export function BookPtSessionModal({
  open,
  onClose,
  onSuccess,
  scheduledCount = 0,
}: Readonly<BookPtSessionModalProps>) {
  const { t, i18n } = useTranslation('member')
  const locale = i18n.language
  const navigate = useNavigate()

  const availableDays = useMemo(() => getNext7Days(), [])
  const [selectedDate, setSelectedDate] = useState<string>(() => availableDays[0]?.dateStr ?? '')
  const [availability, setAvailability] = useState<TrainerAvailabilityData | null>(null)
  const [selectedSlot, setSelectedSlot] = useState<TrainerAvailabilitySlot | null>(null)

  const [loadingAvailability, setLoadingAvailability] = useState(false)
  const [noTrainer, setNoTrainer] = useState(false)
  const [noSubscription, setNoSubscription] = useState(false)
  const [bookingLoading, setBookingLoading] = useState(false)

  // Plan linkage state
  const [planBookingData, setPlanBookingData] = useState<MemberActivePlanBookingData | null>(null)
  const [loadingPlan, setLoadingPlan] = useState(false)
  const [selectedPlanDayId, setSelectedPlanDayId] = useState<string>('')

  // Load member active workout plan for booking
  const fetchPlanBookingData = useCallback(async () => {
    setLoadingPlan(true)
    try {
      const data = await trainingSessionService.getActivePlanDaysForBooking()
      setPlanBookingData(data)
      if (!data.hasPtBenefit && data.subscriptionReason === 'NO_ACTIVE_SUBSCRIPTION') {
        setNoSubscription(true)
      }
    } catch {
      // If fetching fails, let the booking check handle it or keep current state
    } finally {
      setLoadingPlan(false)
    }
  }, [])

  // Load trainer availability
  const fetchAvailability = useCallback(async (dateStr: string) => {
    setLoadingAvailability(true)
    setNoTrainer(false)
    try {
      const data = await trainingSessionService.getTrainerAvailability(dateStr)
      setAvailability(data)
    } catch (err: unknown) {
      const code = getApiErrorCode(err)
      if (code === 'NO_PRIMARY_TRAINER') {
        setNoTrainer(true)
      } else {
        toast.error(getApiError(err, t('workout.schedule.errorLoad')))
      }
      setAvailability(null)
    } finally {
      setLoadingAvailability(false)
    }
  }, [t])

  useEffect(() => {
    if (!open) {
      setSelectedSlot(null)
      setSelectedPlanDayId('')
      setNoSubscription(false)
      setPlanBookingData(null)
      return
    }
    void fetchPlanBookingData()
    if (selectedDate) {
      setSelectedSlot(null)
      setNoSubscription(false)
      void fetchAvailability(selectedDate)
    }
  }, [open, selectedDate, fetchAvailability, fetchPlanBookingData])

  const handleBooking = async () => {
    if (!selectedSlot || !selectedPlanDayId || !planBookingData?.assignmentId) return
    setBookingLoading(true)
    setNoSubscription(false)
    try {
      await trainingSessionService.bookSession({
        startTime: selectedSlot.startTime,
        endTime: selectedSlot.endTime,
        assignmentId: planBookingData.assignmentId,
        planDayId: selectedPlanDayId,
      })
      toast.success(t('workout.schedule.booking.successToast'))
      onSuccess()
      onClose()
    } catch (err: unknown) {
      const code = getApiErrorCode(err)
      if (code === 'TRAINER_TIME_OVERLAP' || code === 'MEMBER_TIME_OVERLAP') {
        toast.warning(t('workout.schedule.booking.conflictToast'))
        setSelectedSlot(null)
        void fetchAvailability(selectedDate)
      } else if (code === 'MEMBER_HAS_NO_ACTIVE_SUBSCRIPTION') {
        setNoSubscription(true)
        toast.error(t('workout.schedule.booking.noSubscriptionWarning'))
      } else if (code === 'SUBSCRIPTION_DOES_NOT_INCLUDE_PT') {
        toast.error(t('workout.schedule.booking.noPtBenefitWarning'))
        void fetchPlanBookingData()
      } else if (code === 'WORKOUT_PLAN_DAY_ALREADY_COMPLETED') {
        toast.error(t('workout.schedule.booking.errorDayCompleted'))
        void fetchPlanBookingData()
      } else if (code === 'WORKOUT_PLAN_DAY_ALREADY_SCHEDULED') {
        toast.error(t('workout.schedule.booking.errorDayScheduled'))
        void fetchPlanBookingData()
      } else if (code === 'BOOKING_LIMIT_EXCEEDED') {
        toast.error(t('workout.schedule.booking.bookingLimitWarning'))
      } else {
        toast.error(getApiError(err, t('workout.schedule.errorLoad')))
      }
    } finally {
      setBookingLoading(false)
    }
  }

  const isNoPtBenefit =
    Boolean(planBookingData && !planBookingData.hasPtBenefit && planBookingData.subscriptionReason === 'SUBSCRIPTION_WITHOUT_PT')

  const isNoActiveSubscription =
    noSubscription || Boolean(planBookingData && !planBookingData.hasPtBenefit && planBookingData.subscriptionReason === 'NO_ACTIVE_SUBSCRIPTION')

  const isNoActivePlan =
    Boolean(planBookingData?.hasPtBenefit && !planBookingData.hasActivePlan)

  const isAllDaysCompletedOrScheduled =
    Boolean(planBookingData?.hasPtBenefit && planBookingData.hasActivePlan && planBookingData.allCompletedOrScheduled)

  const canSubmit = Boolean(
    selectedSlot &&
    selectedPlanDayId &&
    !bookingLoading &&
    !noTrainer &&
    scheduledCount < 3 &&
    planBookingData?.hasPtBenefit &&
    planBookingData?.hasActivePlan &&
    !planBookingData?.allCompletedOrScheduled
  )

  return (
    <Modal
      open={open}
      onClose={bookingLoading ? () => { } : onClose}
      title={t('workout.schedule.booking.modalTitle')}
      size="lg"
      footer={
        <>
          <Button
            variant="secondary"
            onClick={onClose}
            disabled={bookingLoading}
          >
            {t('workout.schedule.buttonClose')}
          </Button>
          <Button
            variant="primary"
            onClick={() => void handleBooking()}
            disabled={!canSubmit}
            loading={bookingLoading}
          >
            {t('workout.schedule.booking.confirmBtn')}
          </Button>
        </>
      }
    >
      <div className="space-y-4 sm:space-y-5">
        {/* Trainer & Quota Bar */}
        {availability?.trainer ? (
          <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-border-subtle bg-bg-surface p-3 sm:p-3.5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-action-accent/15 text-action-accent">
                <User size={20} />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-fg-muted">
                  {t('workout.schedule.fieldTrainer')}
                </p>
                <p className="truncate text-sm font-bold text-fg-primary">
                  {availability.trainer.fullName}
                </p>
              </div>
            </div>
            <div className="rounded-lg border border-border-subtle bg-bg-elevated px-2.5 py-1 text-xs font-medium text-fg-secondary">
              {t('workout.schedule.booking.activeQuota', { count: scheduledCount })}
            </div>
          </div>
        ) : null}

        {/* No Trainer Warning */}
        {noTrainer && (
          <Alert tone="warning" description={t('workout.schedule.booking.noTrainer')} />
        )}

        {/* Subscription Without PT Warning */}
        {isNoPtBenefit && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-xl border border-status-danger-border bg-status-danger-subtle p-3.5 sm:p-4">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="h-5 w-5 shrink-0 text-status-danger-fg mt-0.5" />
              <p className="text-xs sm:text-sm font-medium text-status-danger-fg leading-relaxed">
                {t('workout.schedule.booking.noPtBenefitWarning')}
              </p>
            </div>
            <Button
              variant="primary"
              size="sm"
              className="shrink-0 whitespace-nowrap"
              onClick={() => {
                onClose()
                navigate('/member/subscription/current')
              }}
            >
              {t('workout.schedule.booking.upgradePackageBtn')} →
            </Button>
          </div>
        )}

        {/* Inactive Subscription Warning */}
        {isNoActiveSubscription && !isNoPtBenefit && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-xl border border-status-warning-border bg-status-warning-subtle p-3.5 sm:p-4">
            <p className="text-xs sm:text-sm font-medium text-status-warning-fg">
              {t('workout.schedule.booking.noSubscriptionWarning')}
            </p>
            <Button
              variant="primary"
              size="sm"
              className="shrink-0 whitespace-nowrap"
              onClick={() => {
                onClose()
                navigate('/member/subscription/current')
              }}
            >
              {t('workout.schedule.booking.goToPackagesBtn')} →
            </Button>
          </div>
        )}

        {/* No Active Plan Warning */}
        {isNoActivePlan && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-xl border border-status-warning-border bg-status-warning-subtle p-3.5 sm:p-4">
            <div className="flex items-start gap-2.5">
              <CalendarDays className="h-5 w-5 shrink-0 text-status-warning-fg mt-0.5" />
              <p className="text-xs sm:text-sm font-medium text-status-warning-fg leading-relaxed">
                {t('workout.schedule.booking.noActivePlanWarning')}
              </p>
            </div>
            <Button
              variant="secondary"
              size="sm"
              className="shrink-0 whitespace-nowrap"
              onClick={() => {
                onClose()
                navigate('/member/workout/plan')
              }}
            >
              {t('workout.schedule.booking.goToPlanBtn')} →
            </Button>
          </div>
        )}

        {/* All Days Completed / Scheduled Warning */}
        {isAllDaysCompletedOrScheduled && (
          <Alert
            tone="warning"
            description={t('workout.schedule.booking.allDaysCompletedWarning')}
          />
        )}

        {/* Horizontal 7-day Date Picker */}
        {!noTrainer && !isNoPtBenefit && !isNoActiveSubscription && (
          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-fg-secondary">
              {t('workout.schedule.booking.selectDate')}
            </label>
            <div className="flex gap-2 overflow-x-auto pb-1 pt-0.5 no-scrollbar -mx-1 px-1">
              {availableDays.map(({ dateStr, dateObj }, idx) => {
                const isSelected = selectedDate === dateStr
                const dayName = getAvailableDayLabel(
                  idx,
                  dateObj,
                  locale,
                  t('workout.schedule.today'),
                  t('workout.schedule.tomorrow')
                )
                const dayNum = dateObj.toLocaleDateString(locale, { day: '2-digit', month: '2-digit' })

                return (
                  <Button
                    variant="plain"
                    size="compact"
                    key={dateStr}
                    type="button"
                    onClick={() => setSelectedDate(dateStr)}
                    className={`flex min-w-[68px] flex-1 shrink-0 flex-col items-center justify-center rounded-xl py-2 px-2 text-center transition-all ${isSelected
                        ? 'border border-action-accent bg-action-accent/15 text-fg-primary shadow-xs'
                        : 'border border-border-subtle bg-bg-surface text-fg-secondary hover:border-border-default hover:bg-bg-elevated'
                      }`}
                  >
                    <span className="text-[11px] font-medium capitalize text-fg-muted whitespace-nowrap">
                      {dayName}
                    </span>
                    <span className={`mt-0.5 text-sm font-bold whitespace-nowrap ${isSelected ? 'text-action-accent' : 'text-fg-primary'}`}>
                      {dayNum}
                    </span>
                  </Button>
                )
              })}
            </div>
          </div>
        )}

        {/* Slot Grid */}
        {!noTrainer && !isNoPtBenefit && !isNoActiveSubscription && (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-fg-muted">
                {t('workout.schedule.booking.selectSlot')}
              </label>
              {loadingAvailability && (
                <span className="flex items-center gap-1.5 text-xs text-fg-muted">
                  <Loader2 className="animate-spin" size={14} />
                  {t('workout.myPlan.buttonProcessing')}
                </span>
              )}
            </div>

            <BookingSlotsSection
              loadingAvailability={loadingAvailability}
              slots={availability?.slots}
              selectedSlot={selectedSlot}
              scheduledCount={scheduledCount}
              onSelectSlot={setSelectedSlot}
            />
          </div>
        )}

        {/* Required Workout Plan Day Selection */}
        {!noTrainer && !isNoPtBenefit && !isNoActiveSubscription && planBookingData?.hasActivePlan && (
          <div className="space-y-2.5 rounded-xl border border-border-subtle bg-bg-surface p-3 sm:p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-fg-secondary">
                <Dumbbell size={14} className="text-action-accent" />
                <span>{t('workout.schedule.booking.workoutPlanRequired')}</span>
                <span className="text-status-danger-fg font-bold">*</span>
              </div>
              {planBookingData.planName && (
                <span className="truncate max-w-[220px] rounded-md border border-action-accent/20 bg-action-accent/10 px-2 py-0.5 text-[11px] font-semibold text-action-accent">
                  {planBookingData.planName}
                </span>
              )}
            </div>
            <p className="text-xs text-fg-muted">
              {t('workout.schedule.booking.workoutPlanRequiredDesc')}
            </p>

            <BookingPlanDaysSection
              loadingPlan={loadingPlan}
              planBookingData={planBookingData}
              selectedPlanDayId={selectedPlanDayId}
              onSelectPlanDay={setSelectedPlanDayId}
            />
          </div>
        )}
      </div>
    </Modal>
  )
}
