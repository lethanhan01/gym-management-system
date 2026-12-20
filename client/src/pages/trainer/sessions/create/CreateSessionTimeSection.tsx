import { useTranslation } from 'react-i18next'
import { toDateInput } from '@/utils/date'
import { Button } from '@/components/ui/actions'
import { Badge } from '@/components/ui/data-display'
import { Alert, Skeleton } from '@/components/ui/feedback'
import { DatePickerInput, DateTimePickerInput, FormField, Input } from '@/components/ui/forms'
import { Box, Grid } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'
import { cn } from '@/utils/cn'

export type Slot = {
  slotIndex: number
  startTime: string
  endTime: string
  available: boolean
  reason?: string
}

const SKELETON_SLOT_KEYS = ['skel-a', 'skel-b', 'skel-c', 'skel-d', 'skel-e', 'skel-f'] as const

function getSessionSlotButtonClassName(isSelected: boolean, available: boolean): string {
  if (isSelected) {
    return 'border border-action-accent bg-action-accent/20 text-fg-primary shadow-xs ring-1 ring-action-accent'
  }
  if (available) {
    return 'border border-line-subtle bg-surface-sunken text-fg-primary hover:border-action-accent/40 hover:bg-surface-elevated'
  }
  return 'cursor-not-allowed border border-line-subtle bg-surface-sunken text-fg-muted opacity-50'
}

export interface CreateSessionTimeSectionProps {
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

export function CreateSessionTimeSection({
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
      <Grid mdCols={2} gap={4}>
        <FormField
          label={t('sessions.create.fieldStartTime')}
          required
        >
          <DateTimePickerInput
            aria-label={t('sessions.create.fieldStartTime')}
            value={startTime}
            onChange={setStartTime}
            placeholder={t('sessions.create.startTimePlaceholder')}
            disabled={editBlocked}
          />
        </FormField>

        <FormField
          label={t('sessions.create.fieldDuration')}
          required
          hint={t('sessions.create.durationHint')}
        >
          <Input
            aria-label={t('sessions.create.fieldDuration')}
            type="number"
            min={15}
            max={360}
            step={15}
            value={duration}
            onChange={(event) => setDuration(Number(event.target.value))}
            disabled={editBlocked}
            required
            trailingIcon={
              <Text as="span" size="xs" tone="neutral">
                {t('sessions.create.minutesUnit')}
              </Text>
            }
          />
        </FormField>
      </Grid>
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
    <Box className="space-y-4">
      <FormField
        label={t('sessions.create.fieldStartTime')}
        required
        hint={t('sessions.create.selectDateHint')}
      >
        <DatePickerInput
          aria-label={t('sessions.create.fieldStartTime')}
          value={selectedDate}
          onChange={setSelectedDate}
          min={toDateInput(new Date())}
          required
        />
      </FormField>

      <Box className="space-y-2">
        <Text
          as="p"
          className="flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-fg-primary select-none"
        >
          <Text as="span">{t('sessions.create.availableSlots')}</Text>
          <Text as="span" tone="danger" weight="bold" aria-hidden="true">*</Text>
        </Text>

        {slotsLoading && (
          <Grid cols={2} smCols={3} className="gap-2.5 py-1">
            {SKELETON_SLOT_KEYS.map((key) => (
              <Skeleton key={key} className="h-14 rounded-xl" />
            ))}
          </Grid>
        )}

        {!slotsLoading && availabilitySlots.length > 0 && (
          <Grid cols={2} smCols={3} className="gap-2.5">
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
                  <Text as="span">
                    {formatIsoTime(slot.startTime)} - {formatIsoTime(slot.endTime)}
                  </Text>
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
          </Grid>
        )}

        {!slotsLoading && availabilitySlots.length === 0 && (
          <Alert
            tone="neutral"
            emphasis="subtle"
            className="py-3"
            description={t('sessions.create.noSlots')}
          />
        )}
      </Box>
    </Box>
  )
}
