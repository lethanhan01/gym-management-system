import { useTranslation } from 'react-i18next'
import { CheckCircle2, Clock } from 'lucide-react'
import type { MemberActivePlanBookingData } from '@/types/training-session'
import { Button } from '@/components/ui/actions'
import { Badge } from '@/components/ui/data-display'
import { Skeleton } from '@/components/ui/feedback'
import { Grid, HStack } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'

function getPlanDayButtonClassName(
  isSelected: boolean,
  isAvailable: boolean,
  isCompleted: boolean
): string {
  if (isSelected) {
    return 'border border-action-accent bg-action-accent/15 text-fg-primary shadow-md ring-1 ring-action-accent'
  }
  if (isAvailable) {
    return 'border border-line-subtle bg-surface-card-inset text-fg-primary hover:border-action-accent/40 hover:bg-surface-elevated'
  }
  if (isCompleted) {
    return 'cursor-not-allowed border border-line-subtle/50 bg-surface-card-inset text-fg-muted/60 opacity-60'
  }
  return 'cursor-not-allowed border border-status-warning-border/50 bg-status-warning-bg/30 text-fg-muted opacity-75'
}

export interface BookingPlanDaysSectionProps {
  loadingPlan: boolean
  planBookingData: MemberActivePlanBookingData
  selectedPlanDayId: string
  onSelectPlanDay: (planDayId: string) => void
}

export function BookingPlanDaysSection({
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
            className={`relative flex w-full min-h-16 flex-col items-stretch justify-between rounded-xl p-3 text-left transition-all ${getPlanDayButtonClassName(
              isSelected,
              isAvailable,
              isCompleted
            )}`}
          >
            <HStack justify="between" gap={2} className="w-full">
              <Text as="span" size="sm" weight="semibold" className={`min-w-0 flex-1 truncate ${isSelected ? 'text-action-accent' : 'text-fg-primary'}`}>
                {day.name || t('workout.schedule.dayWeek', { day: day.dayNumber, week: day.weekNumber })}
              </Text>
              {isCompleted ? (
                <Badge tone="success" size="xs" className="shrink-0 whitespace-nowrap" leftIcon={<CheckCircle2 size={11} />}>
                  {t('workout.schedule.booking.dayStatusCompleted')}
                </Badge>
              ) : null}
              {isScheduled ? (
                <Badge tone="warning" size="xs" className="shrink-0 whitespace-nowrap" leftIcon={<Clock size={11} />}>
                  {t('workout.schedule.booking.dayStatusScheduled')}
                </Badge>
              ) : null}
              {isAvailable ? (
                <Badge tone={isSelected ? 'accent' : 'info'} size="xs" className="shrink-0 whitespace-nowrap">
                  {t('workout.schedule.booking.dayStatusAvailable')}
                </Badge>
              ) : null}
            </HStack>

            <HStack justify="between" className="mt-2 text-xs text-fg-muted w-full">
              <Text as="span" size="xs" tone="muted">
                {t('workout.schedule.booking.dayExercisesCount', { count: day.exerciseCount })}
              </Text>
              {day.notes ? (
                <Text as="span" size="xs" tone="muted" className="truncate max-w-32 italic text-[11px]">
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
