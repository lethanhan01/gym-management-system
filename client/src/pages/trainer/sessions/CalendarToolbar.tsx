import { Button } from '@/components/ui/actions'
import { useTranslation } from 'react-i18next'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { formatDate } from '@/utils/date'

interface CalendarToolbarProps {
  calView: 'week' | 'day'
  setCalView: (v: 'week' | 'day') => void
  setAnchor: (d: Date) => void
  moveCalendar: (direction: number) => void
  calRange: { from: Date; to: Date }
}

export function CalendarToolbar({
  calView,
  setCalView,
  setAnchor,
  moveCalendar,
  calRange,
}: Readonly<CalendarToolbarProps>) {
  const { t } = useTranslation('trainer')
  return (
    <div className="rogym-card rogym-card--compact flex flex-col gap-2 p-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <Button
            variant="icon"
            onClick={() => moveCalendar(-1)}
            aria-label={t('sessions.calendar.prevPeriod')}
          >
            <ChevronLeft size={18} />
          </Button>
          <Button
            variant="outline-white"
            className="px-3 py-1.5 text-sm"
            onClick={() => setAnchor(new Date())}
          >
            {t('sessions.calendar.today')}
          </Button>
          <Button
            variant="icon"
            onClick={() => moveCalendar(1)}
            aria-label={t('sessions.calendar.nextPeriod')}
          >
            <ChevronRight size={18} />
          </Button>
        </div>
        <div className="flex rounded-full bg-surface-sunken border border-line-subtle p-0.5 self-start sm:self-auto">
          <Button
            variant="plain"
            type="button"
            onClick={() => setCalView('day')}
            className={`rounded-full px-3 py-1 text-xs font-medium transition-colors duration-150 sm:px-4 sm:py-1.5 sm:text-sm ${
              calView === 'day'
                ? 'bg-action-primary text-action-primary-fg font-semibold'
                : 'text-fg-secondary hover:text-fg-primary'
            }`}
          >
            {t('sessions.calendar.dayView')}
          </Button>
          <Button
            variant="plain"
            type="button"
            onClick={() => setCalView('week')}
            className={`rounded-full px-3 py-1 text-xs font-medium transition-colors duration-150 sm:px-4 sm:py-1.5 sm:text-sm ${
              calView === 'week'
                ? 'bg-action-primary text-action-primary-fg font-semibold'
                : 'text-fg-secondary hover:text-fg-primary'
            }`}
          >
            {t('sessions.calendar.weekView')}
          </Button>
        </div>
      </div>
      <span className="text-sm font-semibold text-fg-primary">
        {formatDate(calRange.from)}
        {calView === 'week' ? ` – ${formatDate(new Date(calRange.to.getTime() - 1))}` : ''}
      </span>
    </div>
  )
}
