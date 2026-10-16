import { useEffect, useState, type ChangeEvent } from 'react'
import { DayPicker, type DropdownProps } from 'react-day-picker'
import { Popover } from 'radix-ui'
import { Calendar } from 'lucide-react'
import { format, parse, isValid, isAfter, isBefore } from 'date-fns'
import { vi, ja } from 'date-fns/locale'
import { useTranslation } from 'react-i18next'
import { Select } from '@/components/ui/Select'
import { cn } from '@/lib/utils'
import 'react-day-picker/dist/style.css'

const DEFAULT_FROM_YEAR = 1900
const DEFAULT_FUTURE_YEARS = 20

function CalendarDropdown({
  children,
  className,
  name,
  onChange,
  style,
  value,
  'aria-label': ariaLabel,
}: Readonly<DropdownProps>) {
  function handleValueChange(nextValue: string) {
    onChange?.({ target: { value: nextValue } } as ChangeEvent<HTMLSelectElement>)
  }

  return (
    <div className={className} style={style}>
      <Select
        name={name}
        ariaLabel={ariaLabel}
        className="rogym-date-picker__select"
        contentClassName="rogym-date-picker__select-content"
        value={String(value ?? '')}
        onValueChange={handleValueChange}
      >
        {children}
      </Select>
    </div>
  )
}

export interface DatePickerInputProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  disabled?: boolean
  min?: string
  max?: string
  fromYear?: number
  toYear?: number
  'aria-label'?: string
  required?: boolean
  className?: string
  error?: boolean | string
  defaultMonth?: Date
}

const PARSE_FORMATS = [
  'yyyy-MM-dd',
  'yyyy/MM/dd',
  'dd/MM/yyyy',
  'd/M/yyyy',
  'dd-MM-yyyy',
  'd-M-yyyy',
  'dd.MM.yyyy',
  'ddMMyyyy',
  'yyyyMMdd',
  'dd/MM/yy',
]

function tryParseUserInput(text: string): Date | null {
  const trimmed = text.trim()
  if (!trimmed) return null
  for (const fmt of PARSE_FORMATS) {
    const d = parse(trimmed, fmt, new Date())
    if (isValid(d) && d.getFullYear() >= 1900 && d.getFullYear() <= 2100) {
      return d
    }
  }
  return null
}

function resolveCalendarFromDate(fromDate?: Date, fromYear?: number): Date {
  if (fromDate) return fromDate
  return new Date(fromYear ?? DEFAULT_FROM_YEAR, 0, 1)
}

function resolveCalendarToDate(
  toDate?: Date,
  toYear?: number,
  fromDate?: Date,
  currentYear = new Date().getFullYear()
): Date {
  if (toDate) return toDate
  if (toYear) return new Date(toYear, 11, 31)
  const baseYear = fromDate
    ? Math.max(currentYear + DEFAULT_FUTURE_YEARS, fromDate.getFullYear() + DEFAULT_FUTURE_YEARS)
    : currentYear + DEFAULT_FUTURE_YEARS
  return new Date(baseYear, 11, 31)
}

function resolveInitialMonth(
  validSelected?: Date,
  defaultMonth?: Date,
  toDate?: Date
): Date | undefined {
  if (validSelected) return validSelected
  if (defaultMonth) return defaultMonth
  if (toDate && isBefore(toDate, new Date())) return toDate
  return undefined
}

export function DatePickerInput({
  value,
  onChange,
  placeholder = 'DD/MM/YYYY',
  disabled = false,
  min,
  max,
  fromYear,
  toYear,
  'aria-label': ariaLabel,
  required = false,
  className,
  error,
  defaultMonth,
}: Readonly<DatePickerInputProps>) {
  const { t, i18n } = useTranslation('common')
  const calendarLocale = i18n.language === 'ja' ? ja : vi
  const [open, setOpen] = useState(false)
  const [focused, setFocused] = useState(false)
  const [inputText, setInputText] = useState('')

  const selected = value ? parse(value, 'yyyy-MM-dd', new Date()) : undefined
  const validSelected = selected && isValid(selected) ? selected : undefined

  const parsedMin = min ? parse(min, 'yyyy-MM-dd', new Date()) : undefined
  const parsedMax = max ? parse(max, 'yyyy-MM-dd', new Date()) : undefined
  const fromDate = parsedMin && isValid(parsedMin) ? parsedMin : undefined
  const toDate = parsedMax && isValid(parsedMax) ? parsedMax : undefined
  const calendarFromDate = resolveCalendarFromDate(fromDate, fromYear)
  const calendarToDate = resolveCalendarToDate(toDate, toYear, fromDate)
  const initialMonth = resolveInitialMonth(validSelected, defaultMonth, toDate)
  const formattedSelected = validSelected ? format(validSelected, 'dd/MM/yyyy') : ''

  // Sync display text from external value when not actively typing
  useEffect(() => {
    if (!focused) {
      setInputText(formattedSelected)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value])

  function handleSelect(date: Date | undefined) {
    if (!date) return
    onChange(format(date, 'yyyy-MM-dd'))
    setOpen(false)
  }

  function handleTextChange(e: React.ChangeEvent<HTMLInputElement>) {
    const text = e.target.value
    setInputText(text)

    if (text === '') {
      onChange('')
      return
    }

    const parsed = tryParseUserInput(text)
    if (parsed) {
      if (isBefore(parsed, calendarFromDate)) return
      if (isAfter(parsed, calendarToDate)) return
      onChange(format(parsed, 'yyyy-MM-dd'))
    }
  }

  function handleFocus() {
    setFocused(true)
    setOpen(true)
  }

  function handleBlur() {
    setFocused(false)
    const trimmed = inputText.trim()
    if (trimmed) {
      const parsed = tryParseUserInput(trimmed)
      if (parsed && !isBefore(parsed, calendarFromDate) && !isAfter(parsed, calendarToDate)) {
        const formatted = format(parsed, 'yyyy-MM-dd')
        if (formatted !== value) {
          onChange(formatted)
        }
        setInputText(format(parsed, 'dd/MM/yyyy'))
        return
      }
    }
    // Normalize to canonical display format, or clear if input can't be parsed
    setInputText(formattedSelected)
  }

  const displayText = focused ? inputText : formattedSelected

  return (
    <Popover.Root open={open} onOpenChange={disabled ? undefined : setOpen}>
      <Popover.Anchor asChild>
        <div className={cn('relative', className)}>
          <input
            type="text"
            disabled={disabled}
            required={required}
            aria-label={ariaLabel}
            aria-invalid={!!error}
            value={displayText}
            onChange={handleTextChange}
            onFocus={handleFocus}
            onClick={() => setOpen(true)}
            onBlur={handleBlur}
            placeholder={placeholder}
            className={cn(
              'rogym-input pr-10',
              !displayText && 'placeholder:text-fg-disabled',
              error && 'border-status-danger-border focus:border-status-danger-fg focus:ring-1 focus:ring-status-danger-border'
            )}
          />
          <button
            type="button"
            tabIndex={-1}
            disabled={disabled}
            onClick={() => setOpen(!open)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-fg-muted hover:text-fg-primary transition-colors"
            aria-label={t('datePicker.open')}
          >
            <Calendar size={16} className="shrink-0" />
          </button>
        </div>
      </Popover.Anchor>
      <Popover.Portal>
        <Popover.Content
          align="start"
          sideOffset={6}
          className="rogym-date-picker__popover rogym-date-picker__popover--compact"
          onPointerDownOutside={(e) => {
            const target = e.target as HTMLElement | null
            if (
              target?.closest?.('.rogym-date-picker__select-content') ||
              target?.closest?.('[data-radix-select-content]') ||
              target?.closest?.('[data-radix-popper-content-wrapper]')
            ) {
              e.preventDefault()
            }
          }}
          onInteractOutside={(e) => {
            const target = e.target as HTMLElement | null
            if (
              target?.closest?.('.rogym-date-picker__select-content') ||
              target?.closest?.('[data-radix-select-content]') ||
              target?.closest?.('[data-radix-popper-content-wrapper]')
            ) {
              e.preventDefault()
            }
          }}
        >
          <DayPicker
            mode="single"
            selected={validSelected}
            onSelect={handleSelect}
            defaultMonth={initialMonth}
            locale={calendarLocale}
            fromDate={calendarFromDate}
            toDate={calendarToDate}
            captionLayout="dropdown"
            components={{ Dropdown: CalendarDropdown }}
            showOutsideDays
            classNames={{
              root: 'rdp rogym-date-picker',
              months: 'flex flex-col',
              month: 'space-y-1',
              caption: 'rogym-date-picker__caption',
              caption_dropdowns: 'rogym-date-picker__caption-dropdowns',
              caption_label: 'rogym-date-picker__caption-label',
              dropdown_month: 'rogym-date-picker__dropdown is-month',
              dropdown_year: 'rogym-date-picker__dropdown is-year',
              table: 'w-full border-collapse',
              head_row: 'flex',
              head_cell: 'text-fg-muted w-8 text-center text-xs font-normal pb-0.5',
              row: 'flex w-full mt-0.5',
              cell: 'h-8 w-8 text-center text-sm relative',
              day: cn(
                'h-8 w-8 p-0 font-normal rounded-lg',
                'text-fg-secondary',
                'hover:bg-[var(--rogym-green)] hover:rogym-text-green-dark',
                'transition-colors'
              ),
              day_selected: cn(
                'bg-action-primary rogym-text-green-dark',
                'font-semibold',
                'hover:bg-[var(--rogym-green-hover)]'
              ),
              day_today: 'border border-action-accent rogym-text-accent font-semibold',
              day_outside: 'text-white/20',
              day_disabled: 'text-white/15 cursor-not-allowed',
              day_hidden: 'invisible',
            }}
          />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}
