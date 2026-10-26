import type { ReactNode } from 'react'
import { CalendarDays } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type {
  StaffScheduleCalendarEntry,
  StaffScheduleShift,
} from '@/utils/staff-schedule-calendar'

export interface StaffScheduleDetailPanelProps<TSchedule extends StaffScheduleCalendarEntry> {
  selectedDate: string | null
  detailEyebrow: string
  formatSelectedDate: (date: string) => string
  headerAction?: ReactNode
  selectedDaySchedules: Array<{ shift: StaffScheduleShift; entries: TSchedule[] }> | null
  renderEntry: (schedule: TSchedule) => ReactNode
  emptySelectionTitle?: string
  emptySelectionDescription?: string
  emptyDayMessage?: string
  emptyDayAction?: ReactNode
  emptyShiftMessage?: string
}

export function StaffScheduleDetailPanel<TSchedule extends StaffScheduleCalendarEntry>({
  selectedDate,
  detailEyebrow,
  formatSelectedDate,
  headerAction,
  selectedDaySchedules,
  renderEntry,
  emptySelectionTitle,
  emptySelectionDescription,
  emptyDayMessage,
  emptyDayAction,
  emptyShiftMessage,
}: Readonly<StaffScheduleDetailPanelProps<TSchedule>>) {
  const { t } = useTranslation('common')

  return (
    <div className="rogym-card rogym-card--compact p-5">
      {selectedDate === null ? (
        <div className="flex h-full flex-col items-center justify-center py-10 text-center">
          <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-surface-sunken text-fg-dim">
            <CalendarDays size={20} aria-hidden="true" />
          </div>
          <p className="text-sm font-medium text-fg-primary">
            {emptySelectionTitle ?? t('calendar.emptySelectionTitle')}
          </p>
          <p className="mt-1 text-xs text-fg-dim">
            {emptySelectionDescription ?? t('calendar.emptySelectionDescription')}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs text-fg-dim">{detailEyebrow}</p>
              <p className="text-sm font-bold text-fg-primary">{formatSelectedDate(selectedDate)}</p>
            </div>
            {headerAction}
          </div>

          {selectedDaySchedules?.every((shift) => shift.entries.length === 0) ? (
            <div className="rounded-xl border border-line-subtle bg-surface-sunken p-6 text-center">
              <p className="text-sm text-fg-dim">{emptyDayMessage ?? t('calendar.emptyDayMessage')}</p>
              {emptyDayAction && <div className="mt-3">{emptyDayAction}</div>}
            </div>
          ) : (
            <div className="space-y-3">
              {selectedDaySchedules?.map(({ shift, entries }) => (
                <div key={shift}>
                  <p className="mb-1.5 text-xs font-bold uppercase text-fg-dim">
                    {t(`shift.${shift}` as const)}
                  </p>
                  {entries.length === 0 ? (
                    <p className="pl-2 text-xs italic text-fg-dim">
                      {emptyShiftMessage ?? t('calendar.emptyShiftMessage')}
                    </p>
                  ) : (
                    <div className="space-y-1">
                      {entries.map((entry) => (
                        <div key={entry.scheduleId}>{renderEntry(entry)}</div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
