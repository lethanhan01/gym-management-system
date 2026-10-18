import {
  forwardRef,
  type ReactNode,
  startTransition,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react'
import { Search, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'
import type { InputSize } from './Input'
import { normalizeInputSize } from './input-utils'

export interface SearchInputProps {
  value: string
  onChange: (value: string) => void
  onSearch?: (value: string) => void
  placeholder?: string
  debounceMs?: number
  loading?: boolean
  inputSize?: InputSize
  size?: InputSize
  fullWidth?: boolean
  mobileFull?: boolean
  disabled?: boolean
  autoFocus?: boolean
  className?: string
  'aria-label'?: string
}

type NormalizedSize = 'sm' | 'md' | 'lg'

const SEARCH_ICON_SIZE: Record<NormalizedSize, number> = {
  sm: 14,
  md: 16,
  lg: 18,
}

const CLEAR_ICON_SIZE: Record<NormalizedSize, number> = {
  sm: 13,
  md: 15,
  lg: 15,
}

const SIZE_CLASSES: Record<NormalizedSize, string> = {
  sm: 'min-h-[38px] py-1.5 pl-8.5 pr-8 text-xs',
  md: 'min-h-[44px] py-2.5 pl-10 pr-9 text-sm',
  lg: 'min-h-[50px] py-3.5 pl-11 pr-10 text-base',
}

export const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(
  (
    {
      value,
      onChange,
      onSearch,
      placeholder,
      debounceMs = 300,
      loading = false,
      inputSize = 'md',
      size,
      fullWidth = true,
      mobileFull,
      disabled,
      autoFocus,
      className,
      'aria-label': ariaLabel,
    },
    ref
  ) => {
    const { t } = useTranslation('common')
    const effectivePlaceholder = placeholder ?? t('search.placeholder')
    const effectiveAriaLabel = ariaLabel ?? t('button.search')
    const [localValue, setLocalValue] = useState(value)
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
    const inputRef = useRef<HTMLInputElement | null>(null)
    const effectiveSize = normalizeInputSize(size ?? inputSize)

    useImperativeHandle(ref, () => inputRef.current as HTMLInputElement)

    useEffect(() => {
      setLocalValue(value)
    }, [value])

    useEffect(() => {
      if (autoFocus) {
        inputRef.current?.focus()
      }
    }, [autoFocus])

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const next = e.target.value
      setLocalValue(next)
      if (timerRef.current) clearTimeout(timerRef.current)
      if (debounceMs <= 0) {
        onChange(next)
        startTransition(() => {
          onSearch?.(next)
        })
        return
      }
      timerRef.current = setTimeout(() => {
        onChange(next)
        startTransition(() => {
          onSearch?.(next)
        })
      }, debounceMs)
    }

    const handleClear = () => {
      setLocalValue('')
      if (timerRef.current) clearTimeout(timerRef.current)
      onChange('')
      startTransition(() => {
        onSearch?.('')
      })
    }

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter') {
        if (timerRef.current) clearTimeout(timerRef.current)
        onChange(localValue)
        startTransition(() => {
          onSearch?.(localValue)
        })
      } else if (e.key === 'Escape' && localValue) {
        handleClear()
      }
    }

    let trailingAdornment: ReactNode = null
    if (loading) {
      trailingAdornment = (
        <div
          className="pointer-events-none absolute right-3.5 flex items-center justify-center text-fg-muted shrink-0"
          aria-hidden="true"
        >
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
        </div>
      )
    } else if (localValue) {
      trailingAdornment = (
        <button
          type="button"
          tabIndex={-1}
          onClick={handleClear}
          disabled={disabled}
          className="absolute right-2.5 flex h-8 w-8 items-center justify-center rounded-lg text-fg-muted transition-colors hover:text-fg-primary focus:outline-hidden focus:ring-2 focus:ring-action-accent/50 touch-manipulation active:scale-95"
          aria-label={t('search.clear')}
        >
          <X size={CLEAR_ICON_SIZE[effectiveSize]} />
        </button>
      )
    }

    return (
      <div
        className={cn(
          'relative flex items-center',
          fullWidth && 'w-full',
          mobileFull && 'w-full sm:w-auto',
          !fullWidth && !mobileFull && 'w-full',
          className
        )}
      >
        <Search
          size={SEARCH_ICON_SIZE[effectiveSize]}
          className="pointer-events-none absolute left-3.5 text-fg-dim shrink-0"
          aria-hidden="true"
        />

        <input
          ref={inputRef}
          type="search"
          disabled={disabled}
          value={localValue}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          aria-label={effectiveAriaLabel}
          placeholder={effectivePlaceholder}
          className={cn(
            'rogym-input block font-body transition-colors duration-200',
            fullWidth && 'w-full',
            mobileFull && 'w-full sm:w-auto',
            !fullWidth && !mobileFull && 'w-full',
            SIZE_CLASSES[effectiveSize],
            disabled && 'cursor-not-allowed opacity-50'
          )}
        />

        {trailingAdornment}
      </div>
    )
  }
)
SearchInput.displayName = 'SearchInput'
