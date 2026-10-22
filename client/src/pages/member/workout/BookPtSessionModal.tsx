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
import { Button } from '@/components/ui/actions'
import { Badge } from '@/components/ui/data-display'
import { Alert, Skeleton } from '@/components/ui/feedback'
import { Label } from '@/components/ui/forms'
import { Box, Flex, Grid, HStack, VStack } from '@/components/ui/layout'
import { Modal } from '@/components/ui/overlay'
import { Text } from '@/components/ui/typography'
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
      <Text as="span" size="xs" weight={isSelected ? 'bold' : 'medium'} tone={isSelected ? 'accent' : 'success'}>
        {labels.available}
      </Text>
    )
  }
  if (slot.reason === 'PAST_TIME') {
    return <Text as="span" size="xs" tone="muted">{labels.past}</Text>
  }
  return <Text as="span" size="xs" tone="danger">{labels.occupied}</Text>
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
      <Grid cols={2} smCols={3} gap={2} className="py-2">
        {['slot-skel-a', 'slot-skel-b', 'slot-skel-c', 'slot-skel-d', 'slot-skel-e', 'slot-skel-f'].map((slotKey) => (
          <Skeleton key={slotKey} height={48} rounded="xl" />
        ))}
      </Grid>
    )
  }

  if (!slots || slots.length === 0) {
    return (
      <Box className="rounded-xl border border-border-subtle bg-bg-surface p-4 text-center">
        <Text size="sm" tone="muted">{t('workout.schedule.noUpcoming')}</Text>
      </Box>
    )
  }

  const badgeLabels = {
    available: t('workout.schedule.booking.slotAvailable'),
    past: t('workout.schedule.booking.slotPast'),
    occupied: t('workout.schedule.booking.slotOccupied'),
  }

  return (
    <Grid cols={2} smCols={3} gap={2} className="sm:gap-2.5">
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
            <HStack gap={1} className="text-xs sm:text-sm font-semibold whitespace-nowrap">
              <Clock size={12} className={isSelected ? 'text-action-accent' : 'text-fg-muted'} />
              <Text as="span" size="xs" weight="semibold" tone="default">
                {startTimeFmt} - {endTimeFmt}
              </Text>
            </HStack>
            <Text as="span" size="xs" className="mt-0.5 text-[10px] sm:text-[11px] whitespace-nowrap">
              {renderSlotBadge(slot, isSelected, badgeLabels)}
            </Text>
          </Button>
        )
      })}
    </Grid>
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
      <Grid cols={1} smCols={2} gap={2} className="gap-2.5 py-1">
        {['plan-skel-a', 'plan-skel-b', 'plan-skel-c', 'plan-skel-d'].map((planKey) => (
          <Skeleton key={planKey} height={68} rounded="xl" />
        ))}
      </Grid>
    )
  }

  if (!planBookingData.days?.length) {
    return null
  }

  return (
    <Grid cols={1} smCols={2} gap={2} className="gap-2.5 pt-1">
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
            <HStack justify="between" gap={2} className="w-full">
              <Text as="span" size="sm" weight="semibold" className={`truncate ${isSelected ? 'text-action-accent' : 'text-fg-primary'}`}>
                {day.name || t('workout.schedule.dayWeek', { day: day.dayNumber, week: day.weekNumber })}
              </Text>
              {isCompleted ? (
                <Badge tone="success" size="xs" leftIcon={<CheckCircle2 size={11} />}>
                  {t('workout.schedule.booking.dayStatusCompleted')}
                </Badge>
              ) : null}
              {isScheduled ? (
                <Badge tone="warning" size="xs" leftIcon={<Clock size={11} />}>
                  {t('workout.schedule.booking.dayStatusScheduled')}
                </Badge>
              ) : null}
              {isAvailable ? (
                <Badge tone={isSelected ? 'accent' : 'info'} size="xs">
                  {t('workout.schedule.booking.dayStatusAvailable')}
                </Badge>
              ) : null}
            </HStack>

            <HStack justify="between" className="mt-2 text-xs text-fg-muted w-full">
              <Text as="span" size="xs" tone="muted">
                {t('workout.schedule.booking.dayExercisesCount', { count: day.exerciseCount })}
              </Text>
              {day.notes ? (
                <Text as="span" size="xs" tone="muted" className="truncate max-w-[130px] italic text-[11px]">
                  {day.notes}
                </Text>
              ) : null}
            </HStack>
          </Button>
        )
      })}
    </Grid>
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
      <VStack gap={4} className="sm:gap-5">
        {/* Trainer & Quota Bar */}
        {availability?.trainer ? (
          <HStack justify="between" wrap="wrap" gap={2} className="gap-2.5 rounded-xl border border-border-subtle bg-bg-surface p-3 sm:p-3.5">
            <HStack gap={2} className="gap-2.5">
              <Flex align="center" justify="center" className="h-10 w-10 shrink-0 rounded-lg bg-action-accent/15 text-action-accent">
                <User size={20} />
              </Flex>
              <Box className="min-w-0">
                <Text size="xs" weight="semibold" tone="muted" className="text-[10px] uppercase tracking-wider">
                  {t('workout.schedule.fieldTrainer')}
                </Text>
                <Text size="sm" weight="bold" tone="default" className="truncate">
                  {availability.trainer.fullName}
                </Text>
              </Box>
            </HStack>
            <Box className="rounded-lg border border-border-subtle bg-bg-elevated px-2.5 py-1">
              <Text size="xs" weight="medium" tone="muted">
                {t('workout.schedule.booking.activeQuota', { count: scheduledCount })}
              </Text>
            </Box>
          </HStack>
        ) : null}

        {/* No Trainer Warning */}
        {noTrainer && (
          <Alert tone="warning" description={t('workout.schedule.booking.noTrainer')} />
        )}

        {/* Subscription Without PT Warning */}
        {isNoPtBenefit ? (
          <Flex direction="column" justify="between" align="center" gap={3} className="sm:flex-row rounded-xl border border-status-danger-border bg-status-danger-subtle p-3.5 sm:p-4">
            <HStack align="start" gap={2} className="gap-2.5">
              <AlertCircle className="h-5 w-5 shrink-0 text-status-danger-fg mt-0.5" />
              <Text size="sm" weight="medium" tone="danger" className="text-xs sm:text-sm leading-relaxed">
                {t('workout.schedule.booking.noPtBenefitWarning')}
              </Text>
            </HStack>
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
          </Flex>
        ) : null}

        {/* Inactive Subscription Warning */}
        {isNoActiveSubscription && !isNoPtBenefit ? (
          <Flex direction="column" justify="between" align="center" gap={3} className="sm:flex-row rounded-xl border border-status-warning-border bg-status-warning-subtle p-3.5 sm:p-4">
            <Text size="sm" weight="medium" tone="warning" className="text-xs sm:text-sm">
              {t('workout.schedule.booking.noSubscriptionWarning')}
            </Text>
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
          </Flex>
        ) : null}

        {/* No Active Plan Warning */}
        {isNoActivePlan ? (
          <Flex direction="column" justify="between" align="center" gap={3} className="sm:flex-row rounded-xl border border-status-warning-border bg-status-warning-subtle p-3.5 sm:p-4">
            <HStack align="start" gap={2} className="gap-2.5">
              <CalendarDays className="h-5 w-5 shrink-0 text-status-warning-fg mt-0.5" />
              <Text size="sm" weight="medium" tone="warning" className="text-xs sm:text-sm leading-relaxed">
                {t('workout.schedule.booking.noActivePlanWarning')}
              </Text>
            </HStack>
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
          </Flex>
        ) : null}

        {/* All Days Completed / Scheduled Warning */}
        {isAllDaysCompletedOrScheduled ? (
          <Alert
            tone="warning"
            description={t('workout.schedule.booking.allDaysCompletedWarning')}
          />
        ) : null}

        {/* Horizontal 7-day Date Picker */}
        {!noTrainer && !isNoPtBenefit && !isNoActiveSubscription ? (
          <VStack gap={1} className="gap-1.5">
            <Label className="text-xs font-bold uppercase tracking-wider text-fg-secondary">
              {t('workout.schedule.booking.selectDate')}
            </Label>
            <HStack gap={2} className="overflow-x-auto pb-1 pt-0.5 no-scrollbar -mx-1 px-1">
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
                    <Text as="span" size="xs" weight="medium" tone="muted" className="text-[11px] capitalize whitespace-nowrap">
                      {dayName}
                    </Text>
                    <Text as="span" size="sm" weight="bold" className={`mt-0.5 whitespace-nowrap ${isSelected ? 'text-action-accent' : 'text-fg-primary'}`}>
                      {dayNum}
                    </Text>
                  </Button>
                )
              })}
            </HStack>
          </VStack>
        ) : null}

        {/* Slot Grid */}
        {!noTrainer && !isNoPtBenefit && !isNoActiveSubscription ? (
          <VStack gap={1} className="gap-1.5">
            <HStack justify="between">
              <Label className="text-xs font-bold uppercase tracking-wider text-fg-muted">
                {t('workout.schedule.booking.selectSlot')}
              </Label>
              {loadingAvailability ? (
                <HStack gap={1} className="text-xs text-fg-muted">
                  <Loader2 className="animate-spin" size={14} />
                  <Text as="span" size="xs" tone="muted">{t('workout.myPlan.buttonProcessing')}</Text>
                </HStack>
              ) : null}
            </HStack>

            <BookingSlotsSection
              loadingAvailability={loadingAvailability}
              slots={availability?.slots}
              selectedSlot={selectedSlot}
              scheduledCount={scheduledCount}
              onSelectSlot={setSelectedSlot}
            />
          </VStack>
        ) : null}

        {/* Required Workout Plan Day Selection */}
        {!noTrainer && !isNoPtBenefit && !isNoActiveSubscription && planBookingData?.hasActivePlan ? (
          <Box className="space-y-2.5 rounded-xl border border-border-subtle bg-bg-surface p-3 sm:p-3.5">
            <HStack justify="between" wrap="wrap" gap={1} className="gap-1.5">
              <HStack gap={1} className="gap-1.5 text-xs font-bold uppercase tracking-wider text-fg-secondary">
                <Dumbbell size={14} className="text-action-accent" />
                <Text as="span" size="xs" weight="bold" tone="muted">{t('workout.schedule.booking.workoutPlanRequired')}</Text>
                <Text as="span" tone="danger" weight="bold">*</Text>
              </HStack>
              {planBookingData.planName ? (
                <Badge tone="accent" size="xs" className="truncate max-w-[220px]">
                  {planBookingData.planName}
                </Badge>
              ) : null}
            </HStack>
            <Text size="xs" tone="muted">
              {t('workout.schedule.booking.workoutPlanRequiredDesc')}
            </Text>

            <BookingPlanDaysSection
              loadingPlan={loadingPlan}
              planBookingData={planBookingData}
              selectedPlanDayId={selectedPlanDayId}
              onSelectPlanDay={setSelectedPlanDayId}
            />
          </Box>
        ) : null}
      </VStack>
    </Modal>
  )
}
