import { Button } from '@/components/ui/actions'
import { Card } from '@/components/ui/data-display'
import { Flex } from '@/components/ui/layout'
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
    <Card as="section" variant="compact" padding="sm" className="flex flex-col gap-2">
      <Flex direction="column" gap={2} className="sm:flex-row sm:items-center sm:justify-between">
        <Flex align="center" gap={2}>
          <Button
            variant="icon"
            className="min-h-11 min-w-11 sm:min-h-9 sm:min-w-9"
            onClick={() => moveCalendar(-1)}
            aria-label={t('sessions.calendar.prevPeriod')}
          >
            <ChevronLeft size={18} />
          </Button>
          <Button
            variant="outline-white"
            className="min-h-11 px-3 py-1.5 text-sm sm:min-h-9"
            onClick={() => setAnchor(new Date())}
          >
            {t('sessions.calendar.today')}
          </Button>
          <Button
            variant="icon"
            className="min-h-11 min-w-11 sm:min-h-9 sm:min-w-9"
            onClick={() => moveCalendar(1)}
            aria-label={t('sessions.calendar.nextPeriod')}
          >
            <ChevronRight size={18} />
          </Button>
        </Flex>
        <Flex className="rounded-full bg-surface-sunken border border-line-subtle p-0.5 self-start sm:self-auto">
          <Button
            variant="plain"
            type="button"
            onClick={() => setCalView('day')}
            className={`min-h-11 rounded-full px-3 py-1 text-xs font-medium transition-colors duration-150 sm:min-h-0 sm:px-4 sm:py-1.5 sm:text-sm ${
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
            className={`min-h-11 rounded-full px-3 py-1 text-xs font-medium transition-colors duration-150 sm:min-h-0 sm:px-4 sm:py-1.5 sm:text-sm ${
              calView === 'week'
                ? 'bg-action-primary text-action-primary-fg font-semibold'
                : 'text-fg-secondary hover:text-fg-primary'
            }`}
          >
            {t('sessions.calendar.weekView')}
          </Button>
        </Flex>
      </Flex>
      <p className="text-sm font-semibold text-fg-primary">
        {formatDate(calRange.from)}
        {calView === 'week' ? ` – ${formatDate(new Date(calRange.to.getTime() - 1))}` : ''}
      </p>
    </Card>
  )
}
