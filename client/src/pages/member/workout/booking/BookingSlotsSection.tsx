import { useTranslation } from 'react-i18next'
import { Clock } from 'lucide-react'
import type { TrainerAvailabilitySlot } from '@/types/training-session'
import { Button } from '@/components/ui/actions'
import { Skeleton } from '@/components/ui/feedback'
import { Box, Grid, HStack } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'
import { formatSlotTime } from './booking-utils'

function getSlotButtonClassName(isSelected: boolean, available: boolean, scheduledCount: number): string {
  if (isSelected) {
    return 'border border-action-accent bg-action-accent/20 text-fg-primary shadow-md'
  }
  if (available && scheduledCount < 3) {
    return 'border border-line-subtle bg-surface-card-inset text-fg-primary hover:border-action-accent/40 hover:bg-surface-elevated'
  }
  return 'cursor-not-allowed border border-line-subtle/50 bg-surface-card-inset text-fg-muted/40 opacity-50'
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

export interface BookingSlotsSectionProps {
  loadingAvailability: boolean
  slots?: TrainerAvailabilitySlot[]
  selectedSlot: TrainerAvailabilitySlot | null
  scheduledCount: number
  onSelectSlot: (slot: TrainerAvailabilitySlot) => void
}

export function BookingSlotsSection({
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
      <Box className="rounded-xl border border-line-subtle bg-surface-card-inset p-4 text-center">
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
            className={`relative flex w-full min-h-14 flex-col items-center justify-center gap-0.5 rounded-xl p-2.5 text-center transition-all ${getSlotButtonClassName(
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
