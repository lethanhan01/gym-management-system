import {
  useState,
  useRef,
  useEffect,
  type ReactNode,
  useMemo,
} from 'react'
import { Check, ChevronsUpDown, Search, X } from 'lucide-react'
import { Popover as RadixPopover } from 'radix-ui'
import { cn } from '@/lib/utils'
import { useFormField } from './form-field-context'

export interface ComboboxOption {
  value: string
  label: string
  description?: string
  disabled?: boolean
  icon?: ReactNode
  badge?: ReactNode
  searchTerms?: string[]
}

export interface ComboboxProps {
  options: ComboboxOption[]
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  onChange?: (value: string) => void
  placeholder?: string
  searchPlaceholder?: string
  emptyText?: string
  disabled?: boolean
  clearable?: boolean
  error?: boolean | string
  className?: string
  triggerClassName?: string
  name?: string
  ariaLabel?: string
  required?: boolean
  size?: 'sm' | 'md' | 'lg'
}

const sizeClasses = {
  sm: 'min-h-[38px] h-[38px] text-xs px-3',
  md: 'min-h-[44px] h-11 text-sm px-3.5',
  lg: 'min-h-[50px] h-[50px] text-base px-4',
}

export function Combobox({
  options,
  value,
  defaultValue = '',
  onValueChange,
  onChange,
  placeholder = 'Chọn một tùy chọn...',
  searchPlaceholder = 'Tìm kiếm...',
  emptyText = 'Không tìm thấy kết quả phù hợp.',
  disabled = false,
  clearable = true,
  error,
  className,
  triggerClassName,
  name,
  ariaLabel,
  required,
  size = 'md',
}: Readonly<ComboboxProps>) {
  const formField = useFormField()
  const isControlled = value !== undefined
  const [internalValue, setInternalValue] = useState(defaultValue)
  const effectiveValue = isControlled ? value : internalValue
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const searchInputRef = useRef<HTMLInputElement>(null)

  const effectiveDisabled = disabled || formField?.disabled
  const hasError = !!error || formField?.hasError

  const selectedOption = useMemo(
    () => options.find((opt) => opt.value === effectiveValue),
    [options, effectiveValue]
  )

  const filteredOptions = useMemo(() => {
    if (!search.trim()) return options
    const query = search.toLowerCase().trim()
    return options.filter((opt) => {
      const matchLabel = opt.label.toLowerCase().includes(query)
      const matchDesc = opt.description?.toLowerCase().includes(query)
      const matchTerms = opt.searchTerms?.some((term) =>
        term.toLowerCase().includes(query)
      )
      return matchLabel || matchDesc || matchTerms
    })
  }, [options, search])

  useEffect(() => {
    if (open) {
      setTimeout(() => {
        searchInputRef.current?.focus()
      }, 50)
    } else {
      setSearch('')
    }
  }, [open])

  function handleSelect(val: string) {
    if (!isControlled) {
      setInternalValue(val)
    }
    onValueChange?.(val)
    onChange?.(val)
    setOpen(false)
  }

  function handleClear(e: React.MouseEvent) {
    e.stopPropagation()
    handleSelect('')
  }

  return (
    <RadixPopover.Root open={open} onOpenChange={effectiveDisabled ? undefined : setOpen}>
      <div className={cn('relative w-full', className)}>
        {name && <input type="hidden" name={name} value={effectiveValue} required={required} />}
        <RadixPopover.Trigger asChild>
          <button
            type="button"
            role="combobox"
            aria-expanded={open}
            aria-label={ariaLabel}
            aria-invalid={hasError}
            id={formField?.id}
            disabled={effectiveDisabled}
            className={cn(
              'group flex w-full items-center justify-between gap-2 rounded-xl border border-line-subtle bg-surface-sunken font-normal text-fg-primary transition-colors duration-150',
              'hover:border-line-accent-subtle hover:bg-surface-card-hover',
              'focus:border-line-focus focus:outline-hidden focus:ring-1 focus:ring-line-focus',
              'disabled:pointer-events-none disabled:opacity-40 disabled:bg-surface-sunken',
              hasError &&
                'border-status-danger-border focus:border-status-danger-fg focus:ring-1 focus:ring-status-danger-border',
              sizeClasses[size],
              triggerClassName
            )}
          >
            <div className="flex items-center gap-2.5 min-w-0 flex-1 text-left">
              {selectedOption?.icon && (
                <span className="shrink-0 text-fg-dim">{selectedOption.icon}</span>
              )}
              {selectedOption ? (
                <span className="truncate text-fg-primary font-medium">
                  {selectedOption.label}
                </span>
              ) : (
                <span className="truncate text-fg-dim">{placeholder}</span>
              )}
              {selectedOption?.badge && (
                <span className="shrink-0">{selectedOption.badge}</span>
              )}
            </div>

            <div className="flex items-center gap-1 shrink-0 text-fg-dim">
              {clearable && selectedOption && !effectiveDisabled && (
                <span
                  onClick={handleClear}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      handleClear(e as unknown as React.MouseEvent)
                    }
                  }}
                  className="p-0.5 rounded-md hover:bg-surface-card-hover hover:text-fg-primary transition-colors cursor-pointer"
                  aria-label="Xóa lựa chọn"
                >
                  <X size={14} />
                </span>
              )}
              <ChevronsUpDown size={15} className="opacity-60 group-hover:opacity-100 transition-opacity" />
            </div>
          </button>
        </RadixPopover.Trigger>

        <RadixPopover.Portal>
          <RadixPopover.Content
            sideOffset={6}
            align="start"
            className="z-[95] w-[var(--radix-popover-trigger-width)] min-w-[220px] max-w-[95vw] overflow-hidden rounded-2xl border border-line-accent-subtle bg-surface-card p-2 text-fg-primary shadow-[0_12px_40px_rgba(0,0,0,0.65)] backdrop-blur-xl duration-150 animate-in fade-in-0 zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95"
          >
            <div className="relative mb-2 flex items-center border-b border-line-subtle pb-2 px-1">
              <Search size={15} className="absolute left-2.5 text-fg-dim" />
              <input
                ref={searchInputRef}
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={searchPlaceholder}
                className="w-full rounded-lg bg-surface-sunken py-1.5 pl-8 pr-3 text-xs text-fg-primary placeholder:text-fg-disabled focus:outline-hidden focus:ring-1 focus:ring-line-focus"
              />
            </div>

            <div className="max-h-60 overflow-y-auto space-y-1 pr-1">
              {filteredOptions.length === 0 ? (
                <p className="py-6 text-center text-xs text-fg-dim">{emptyText}</p>
              ) : (
                filteredOptions.map((option) => {
                  const isSelected = option.value === effectiveValue
                  return (
                    <button
                      key={option.value}
                      type="button"
                      disabled={option.disabled}
                      onClick={() => handleSelect(option.value)}
                      className={cn(
                        'flex w-full items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-left text-xs transition-colors',
                        isSelected
                          ? 'bg-action-accent/15 text-action-accent font-semibold'
                          : 'text-fg-secondary hover:bg-surface-card-hover hover:text-fg-primary',
                        option.disabled &&
                          'pointer-events-none opacity-40 cursor-not-allowed'
                      )}
                    >
                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                        {option.icon && <span className="shrink-0">{option.icon}</span>}
                        <div className="min-w-0 flex-1">
                          <p className="truncate">{option.label}</p>
                          {option.description && (
                            <p className="text-[10px] text-fg-dim truncate">
                              {option.description}
                            </p>
                          )}
                        </div>
                        {option.badge && <span className="shrink-0">{option.badge}</span>}
                      </div>

                      {isSelected && (
                        <Check size={14} className="text-action-accent shrink-0" />
                      )}
                    </button>
                  )
                })
              )}
            </div>
          </RadixPopover.Content>
        </RadixPopover.Portal>
      </div>
    </RadixPopover.Root>
  )
}
