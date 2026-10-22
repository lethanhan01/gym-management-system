import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { TrainingSession } from '@/services/training-session.service'
import { Button } from '@/components/ui/actions'
import { Card, Table, TableBody, TableCaption, TableHead, TableHeader, TableRow } from '@/components/ui/data-display'
import { HStack } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'
import {
  dateKey,
  fmtMonthYear,
  getDowLabels,
  todayKey,
} from './workout-schedule-utils'
import { CalendarCell } from './workout-schedule-cells'
import { SelectedDateSection } from './workout-schedule-selected-date'

export function CalendarView({
  sessions,
  onSelect,
}: Readonly<{
  sessions: TrainingSession[]
  onSelect: (session: TrainingSession) => void
}>) {
  const { t, i18n } = useTranslation('member')
  const locale = i18n.language
  const [month, setMonth] = useState(() => new Date())
  const [selectedDate, setSelectedDate] = useState(() => new Date())
  const dowLabels = useMemo(() => getDowLabels(locale), [locale])

  const sessionMap = useMemo(() => {
    const map = new Map<string, TrainingSession[]>()
    for (const s of sessions) {
      const k = dateKey(s.startTime)
      const arr = map.get(k) ?? []
      arr.push(s)
      map.set(k, arr)
    }
    return map
  }, [sessions])

  const grid = useMemo(() => {
    const year = month.getFullYear()
    const mon = month.getMonth()
    const firstDay = new Date(year, mon, 1)
    const startOffset = (firstDay.getDay() + 6) % 7
    const daysInMonth = new Date(year, mon + 1, 0).getDate()
    const cells: Array<{ date: Date | null; key: string | null }> = []
    for (let i = 0; i < startOffset; i++) cells.push({ date: null, key: null })
    for (let d = 1; d <= daysInMonth; d++) {
      const date = new Date(year, mon, d)
      const key = `${year}-${mon}-${d}`
      cells.push({ date, key })
    }
    while (cells.length % 7 !== 0) cells.push({ date: null, key: null })
    const rows: (typeof cells)[] = []
    for (let i = 0; i < cells.length; i += 7) rows.push(cells.slice(i, i + 7))
    return rows
  }, [month])

  const today = todayKey()
  const selectedKey = dateKey(selectedDate)
  const selectedDaySessions = sessionMap.get(selectedKey) ?? []

  return (
    <Card as="article" variant="compact" className="p-3.5 sm:p-5">
      <HStack wrap="wrap" justify="between" gap={3} className="mb-4 text-xs text-fg-muted">
        <HStack wrap="wrap" gap={3} className="sm:gap-4">
          {[
            { status: 'scheduled', label: t('workout.schedule.legendScheduled') },
            { status: 'completed', label: t('workout.schedule.legendCompleted') },
          ].map(({ status, label }) => (
            <HStack key={label} gap={2}>
              <Text
                as="span"
                className={`inline-block h-2.5 w-2.5 rounded-full ${
                  status === 'completed' ? 'bg-fg-muted' : 'bg-action-accent'
                }`}
              />
              <Text as="span" size="xs">{label}</Text>
            </HStack>
          ))}
        </HStack>
      </HStack>

      <HStack justify="between" gap={2} className="mb-4">
        <Text size="md" weight="bold" className="capitalize sm:text-base">
          {fmtMonthYear(month, locale)}
        </Text>
        <HStack gap={2}>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              const now = new Date()
              setMonth(now)
              setSelectedDate(now)
            }}
            className="text-xs px-2.5 py-1"
          >
            {t('workout.schedule.btnToday')}
          </Button>
          <Button
            variant="icon"
            size="sm"
            onClick={() => setMonth((m) => new Date(m.getFullYear(), m.getMonth() - 1, 1))}
            aria-label="Previous month"
            leftIcon={<ChevronLeft size={16} />}
          />
          <Button
            variant="icon"
            size="sm"
            onClick={() => setMonth((m) => new Date(m.getFullYear(), m.getMonth() + 1, 1))}
            aria-label="Next month"
            leftIcon={<ChevronRight size={16} />}
          />
        </HStack>
      </HStack>

      <Table className="w-full border-collapse table-fixed">
        <TableCaption className="sr-only">{fmtMonthYear(month, locale)}</TableCaption>
        <TableHeader>
          <TableRow>
            {dowLabels.map((d) => (
              <TableHead
                key={d}
                scope="col"
                className="py-1 text-center text-[11px] sm:text-xs font-bold uppercase tracking-wider text-fg-dim"
              >
                {d}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {grid.map((row, rIdx) => {
            const rowKey = row.find((c) => c.key)?.key ?? `cal-row-${rIdx + 1}`
            return (
              <TableRow key={rowKey}>
                {row.map((cell, cIdx) => (
                  <CalendarCell
                    key={cell.key ?? `cal-pad-${rowKey}-${cIdx}`}
                    cell={cell}
                    sessions={cell.key ? sessionMap.get(cell.key) ?? [] : []}
                    today={today}
                    selectedKey={selectedKey}
                    locale={locale}
                    colIndex={cIdx}
                    onSelectDate={setSelectedDate}
                    onSelectSession={onSelect}
                  />
                ))}
              </TableRow>
            )
          })}
        </TableBody>
      </Table>

      <SelectedDateSection
        date={selectedDate}
        sessions={selectedDaySessions}
        locale={locale}
        onSelectSession={onSelect}
      />
    </Card>
  )
}
