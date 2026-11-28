import { Dumbbell, Loader2, User } from 'lucide-react'
import { Button } from '@/components/ui/actions'
import { Badge } from '@/components/ui/data-display'
import { Label } from '@/components/ui/forms'
import { Box, Flex, HStack, VStack } from '@/components/ui/layout'
import { Modal } from '@/components/ui/overlay'
import { Text } from '@/components/ui/typography'
import { getAvailableDayLabel } from './booking/booking-utils'
import { BookingSlotsSection } from './booking/BookingSlotsSection'
import { BookingPlanDaysSection } from './booking/BookingPlanDaysSection'
import { BookingWarnings } from './booking/BookingWarnings'
import { useBookPtSession } from './booking/useBookPtSession'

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
  const {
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
  } = useBookPtSession(open, scheduledCount, onSuccess, onClose)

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
          <HStack justify="between" wrap="wrap" gap={2} className="gap-2.5 rounded-xl border border-line-subtle bg-surface-card-inset p-3 sm:p-3.5">
            <HStack gap={2} className="gap-2.5">
              <Flex align="center" justify="center" className="h-10 w-10 shrink-0 rounded-lg bg-action-accent/15 text-action-accent">
                <User size={20} />
              </Flex>
              <VStack gap={0} className="min-w-0 gap-0.5">
                <Text as="span" size="xs" weight="semibold" tone="muted" className="text-[10px] uppercase tracking-wider leading-tight">
                  {t('workout.schedule.fieldTrainer')}
                </Text>
                <Text as="span" size="sm" weight="bold" tone="default" className="truncate">
                  {availability.trainer.fullName}
                </Text>
              </VStack>
            </HStack>
            <Box className="rounded-lg border border-line-subtle bg-surface-elevated px-2.5 py-1">
              <Text size="xs" weight="medium" tone="muted">
                {t('workout.schedule.booking.activeQuota', { count: scheduledCount })}
              </Text>
            </Box>
          </HStack>
        ) : null}

        {/* Warnings */}
        <BookingWarnings
          noTrainer={noTrainer}
          isNoPtBenefit={isNoPtBenefit}
          isNoActiveSubscription={isNoActiveSubscription}
          isNoActivePlan={isNoActivePlan}
          isAllDaysCompletedOrScheduled={isAllDaysCompletedOrScheduled}
          onClose={onClose}
        />

        {/* Horizontal 7-day Date Picker */}
        {showInteractiveBooking ? (
          <VStack gap={1} className="gap-1.5">
            <Label className="text-xs font-bold uppercase tracking-wider text-fg-secondary">
              {t('workout.schedule.booking.selectDate')}
            </Label>
            <Box className="flex gap-2 overflow-x-auto snap-x snap-mandatory pb-1 pt-0.5 no-scrollbar sm:grid sm:grid-cols-7 sm:gap-1.5 sm:overflow-visible">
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
                    className={`flex min-w-16 sm:min-w-0 min-h-14 shrink-0 snap-start flex-col items-center justify-center rounded-xl py-2 px-1.5 text-center transition-all ${isSelected
                        ? 'border border-action-accent bg-action-accent/15 text-fg-primary shadow-xs'
                        : 'border border-line-subtle bg-surface-card-inset text-fg-secondary hover:border-line-default hover:bg-surface-elevated'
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
            </Box>
          </VStack>
        ) : null}

        {/* Slot Grid */}
        {showInteractiveBooking ? (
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
        {showInteractiveBooking && planBookingData?.hasActivePlan ? (
          <Box className="space-y-2.5 rounded-xl border border-line-subtle bg-surface-card-inset p-3 sm:p-3.5">
            <HStack justify="between" wrap="wrap" gap={1} className="gap-1.5">
              <HStack gap={1} className="gap-1.5 text-xs font-bold uppercase tracking-wider text-fg-secondary">
                <Dumbbell size={14} className="text-action-accent" />
                <Text as="span" size="xs" weight="bold" tone="muted">{t('workout.schedule.booking.workoutPlanRequired')}</Text>
                <Text as="span" tone="danger" weight="bold">*</Text>
              </HStack>
              {planBookingData.planName ? (
                <Badge tone="accent" size="xs" className="truncate max-w-56">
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
