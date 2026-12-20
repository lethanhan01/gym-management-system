import { useCallback, useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from '@/lib/toast'
import { getApiError, getApiErrorCode } from '@/lib/api-error'
import { trainingSessionService } from '@/services/training-session.service'
import type { MemberActivePlanBookingData, TrainerAvailabilityData, TrainerAvailabilitySlot } from '@/types/training-session'
import { getNext7Days } from './booking-utils'

export function useBookPtSession(open: boolean, scheduledCount: number, onSuccess: () => void, onClose: () => void) {
  const { t, i18n } = useTranslation('member')
  const locale = i18n.language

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
      // Keep current state on error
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

  const showInteractiveBooking = !noTrainer && !isNoPtBenefit && !isNoActiveSubscription

  return {
    t,
    locale,
    availableDays,
    selectedDate,
    setSelectedDate,
    availability,
    selectedSlot,
    setSelectedSlot,
    loadingAvailability,
    noTrainer,
    bookingLoading,
    planBookingData,
    loadingPlan,
    selectedPlanDayId,
    setSelectedPlanDayId,
    handleBooking,
    isNoPtBenefit,
    isNoActiveSubscription,
    isNoActivePlan,
    isAllDaysCompletedOrScheduled,
    canSubmit,
    showInteractiveBooking,
  }
}
