import { useState } from 'react'
import { DayPicker } from 'react-day-picker'
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from 'lucide-react'
import { addMonths, format, type Locale } from 'date-fns'
import { useTranslation } from 'react-i18next'
import { cn } from '@/utils/cn'
import { Button } from '../actions/Button'
import {
  YEAR_GRID_SIZE,
  clampMonthToRange,
  dayPickerClassNames,
  getYearPageStart,
  isDateInRange,
  isMonthDisabled,
  isYearDisabled,
} from './date-picker-helpers'

export type CalendarView = 'day' | 'month' | 'year'

export interface CalendarPanelProps {
  selected?: Date
  onSelect: (date: Date | undefined) => void
  onClear?: () => void
  showClear?: boolean
  initialMonth?: Date
  locale: Locale
  fromDate: Date
  toDate: Date
  view?: CalendarView
  onViewChange?: (view: CalendarView) => void
}

const MONTH_INDICES = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] as const
const NAV_ICON_CLS = 'h-9 w-9 shrink-0 rounded-lg text-fg-secondary hover:bg-action-accent-soft hover:text-fg-primary'
const HEADER_BTN_CLS = 'h-9 rounded-lg px-2 text-sm font-semibold whitespace-nowrap text-fg-primary hover:bg-action-accent-soft'

function EmptyCaption() {
  return null
}

function capitalizeLabel(label: string): string {
  return label ? label.charAt(0).toUpperCase() + label.slice(1) : label
}

function getGridCellClass(isActive: boolean, isCurrent: boolean): string {
  if (isActive) return 'bg-action-primary text-action-primary-fg font-semibold hover:bg-action-primary-hover hover:text-action-primary-fg'
  if (isCurrent) return 'border border-action-accent text-action-accent font-semibold hover:bg-action-accent-soft'
  return 'text-fg-secondary font-normal hover:bg-action-accent-soft hover:text-fg-primary'
}

export function CalendarPanel({
  selected,
  onSelect,
  onClear,
  showClear = false,
  initialMonth,
  locale,
  fromDate,
  toDate,
  view: controlledView,
  onViewChange,
}: Readonly<CalendarPanelProps>) {
  const { t } = useTranslation('common')
  const today = new Date()
  const baseMonth = initialMonth ?? selected ?? today

  const [internalView, setInternalView] = useState<CalendarView>('day')
  const [displayMonth, setDisplayMonth] = useState<Date>(
    () => clampMonthToRange(baseMonth.getFullYear(), baseMonth.getMonth(), fromDate, toDate)
  )
  const [yearPageStart, setYearPageStart] = useState<number>(() => getYearPageStart(baseMonth.getFullYear()))

  // Đồng bộ tháng hiển thị khi người dùng gõ tay ngày hợp lệ ở input bên ngoài
  const selectedKey = selected ? selected.getTime() : null
  const [prevSelectedKey, setPrevSelectedKey] = useState<number | null>(selectedKey)
  if (prevSelectedKey !== selectedKey) {
    setPrevSelectedKey(selectedKey)
    if (selected) setDisplayMonth(new Date(selected.getFullYear(), selected.getMonth(), 1))
  }

  const activeView = controlledView ?? internalView
  function setView(next: CalendarView) {
    if (controlledView === undefined) setInternalView(next)
    onViewChange?.(next)
  }

  const displayYear = displayMonth.getFullYear()
  const displayMonthIndex = displayMonth.getMonth()
  const prevMonth = addMonths(displayMonth, -1)
  const nextMonth = addMonths(displayMonth, 1)
  const isTodayAllowed = isDateInRange(today, fromDate, toDate)
  const monthLabel = capitalizeLabel(format(displayMonth, 'LLLL', { locale }))
  const yearRangeEnd = yearPageStart + YEAR_GRID_SIZE - 1
  const years = Array.from({ length: YEAR_GRID_SIZE }, (_, idx) => yearPageStart + idx)

  function openYearView() {
    setYearPageStart(getYearPageStart(displayYear))
    setView('year')
  }

  function handleTodayClick() {
    if (!isTodayAllowed) return
    const now = new Date()
    setDisplayMonth(new Date(now.getFullYear(), now.getMonth(), 1))
    onSelect(now)
  }

  return (
    <section className="w-64 select-none" aria-label={t('datePicker.open', 'Mở lịch')}>
      {activeView === 'day' ? (
        <>
          <header className="mb-2 flex items-center justify-between gap-1">
            <Button
              type="button" variant="ghost" size="icon" className={NAV_ICON_CLS}
              disabled={isMonthDisabled(prevMonth.getFullYear(), prevMonth.getMonth(), fromDate, toDate)}
              onClick={() => setDisplayMonth(prevMonth)}
              aria-label={t('calendar.prevMonth', 'Tháng trước')}
            >
              <ChevronLeft size={16} />
            </Button>
            <nav className="flex items-center gap-1" aria-label={t('datePicker.selectMonth', 'Chọn tháng')}>
              <Button
                type="button" variant="ghost" size="sm" className={HEADER_BTN_CLS}
                onClick={() => setView('month')}
                aria-label={t('datePicker.selectMonth', 'Chọn tháng')}
              >
                {monthLabel}
              </Button>
              <Button
                type="button" variant="ghost" size="sm" className={HEADER_BTN_CLS}
                onClick={openYearView}
                aria-label={t('datePicker.selectYear', 'Chọn năm')}
              >
                {displayYear}
              </Button>
            </nav>
            <Button
              type="button" variant="ghost" size="icon" className={NAV_ICON_CLS}
              disabled={isMonthDisabled(nextMonth.getFullYear(), nextMonth.getMonth(), fromDate, toDate)}
              onClick={() => setDisplayMonth(nextMonth)}
              aria-label={t('calendar.nextMonth', 'Tháng sau')}
            >
              <ChevronRight size={16} />
            </Button>
          </header>

          <DayPicker
            mode="single"
            selected={selected}
            onSelect={onSelect}
            month={displayMonth}
            onMonthChange={setDisplayMonth}
            locale={locale}
            fromDate={fromDate}
            toDate={toDate}
            showOutsideDays
            components={{ Caption: EmptyCaption }}
            classNames={dayPickerClassNames}
          />

          <footer className="mt-2 flex items-center justify-between border-t border-line-subtle pt-2">
            <Button
              type="button" variant="ghost" size="sm"
              disabled={!isTodayAllowed}
              onClick={handleTodayClick}
              className="h-8 rounded-lg px-2.5 text-xs font-medium text-action-accent hover:bg-action-accent-soft"
            >
              {t('datePicker.today', 'Hôm nay')}
            </Button>
            {showClear && onClear ? (
              <Button
                type="button" variant="ghost" size="sm" onClick={onClear}
                className="h-8 rounded-lg px-2.5 text-xs font-medium text-fg-muted hover:bg-action-accent-soft hover:text-fg-primary"
              >
                {t('datePicker.clear', 'Xóa')}
              </Button>
            ) : null}
          </footer>
        </>
      ) : null}

      {activeView === 'month' ? (
        <>
          <header className="mb-2 flex items-center justify-between gap-1">
            <Button
              type="button" variant="ghost" size="icon" className={NAV_ICON_CLS}
              disabled={displayYear <= fromDate.getFullYear()}
              onClick={() => setDisplayMonth(clampMonthToRange(displayYear - 1, displayMonthIndex, fromDate, toDate))}
              aria-label={t('datePicker.prevYear', 'Năm trước')}
            >
              <ChevronLeft size={16} />
            </Button>
            <Button
              type="button" variant="ghost" size="sm" className={cn(HEADER_BTN_CLS, 'px-3')}
              onClick={openYearView}
              aria-label={t('datePicker.selectYear', 'Chọn năm')}
            >
              {displayYear}
            </Button>
            <Button
              type="button" variant="ghost" size="icon" className={NAV_ICON_CLS}
              disabled={displayYear >= toDate.getFullYear()}
              onClick={() => setDisplayMonth(clampMonthToRange(displayYear + 1, displayMonthIndex, fromDate, toDate))}
              aria-label={t('datePicker.nextYear', 'Năm sau')}
            >
              <ChevronRight size={16} />
            </Button>
          </header>

          <ul className="grid grid-cols-3 gap-1.5">
            {MONTH_INDICES.map((monthIdx) => {
              const isSelected = monthIdx === displayMonthIndex
              const isCurrent = displayYear === today.getFullYear() && monthIdx === today.getMonth()
              return (
                <li key={monthIdx}>
                  <Button
                    type="button" variant="ghost" aria-pressed={isSelected}
                    disabled={isMonthDisabled(displayYear, monthIdx, fromDate, toDate)}
                    onClick={() => { setDisplayMonth(new Date(displayYear, monthIdx, 1)); setView('day') }}
                    className={cn('h-10 w-full rounded-lg text-sm transition-colors', getGridCellClass(isSelected, isCurrent))}
                  >
                    {capitalizeLabel(format(new Date(displayYear, monthIdx, 1), 'LLL', { locale }))}
                  </Button>
                </li>
              )
            })}
          </ul>
        </>
      ) : null}

      {activeView === 'year' ? (
        <>
          <header className="mb-2 flex items-center justify-between gap-1">
            <Button type="button" variant="ghost" size="sm" className={HEADER_BTN_CLS} onClick={() => setView('day')}>
              {yearPageStart} – {yearRangeEnd}
            </Button>
            <nav className="flex items-center gap-1" aria-label={t('datePicker.selectYear', 'Chọn năm')}>
              <Button
                type="button" variant="ghost" size="icon" className={NAV_ICON_CLS}
                disabled={yearPageStart <= fromDate.getFullYear()}
                onClick={() => setYearPageStart((prev) => prev - YEAR_GRID_SIZE)}
                aria-label={t('datePicker.prevYearRange', '12 năm trước')}
              >
                <ChevronUp size={16} />
              </Button>
              <Button
                type="button" variant="ghost" size="icon" className={NAV_ICON_CLS}
                disabled={yearRangeEnd >= toDate.getFullYear()}
                onClick={() => setYearPageStart((prev) => prev + YEAR_GRID_SIZE)}
                aria-label={t('datePicker.nextYearRange', '12 năm sau')}
              >
                <ChevronDown size={16} />
              </Button>
            </nav>
          </header>

          <ul className="grid grid-cols-3 gap-1.5">
            {years.map((year) => {
              const isSelected = year === displayYear
              const isCurrent = year === today.getFullYear()
              return (
                <li key={year}>
                  <Button
                    type="button" variant="ghost" aria-pressed={isSelected}
                    disabled={isYearDisabled(year, fromDate, toDate)}
                    onClick={() => { setDisplayMonth(clampMonthToRange(year, displayMonthIndex, fromDate, toDate)); setView('day') }}
                    className={cn('h-10 w-full rounded-lg text-sm transition-colors', getGridCellClass(isSelected, isCurrent))}
                  >
                    {year}
                  </Button>
                </li>
              )
            })}
          </ul>
        </>
      ) : null}
    </section>
  )
}
