import {
  forwardRef,
  type InputHTMLAttributes,
  type ReactNode,
  startTransition,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
} from 'react'
import { Search, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useFormField } from './form-field-context'
import { Button } from './Button'
import type { InputSize } from './Input'
import {
  type SearchInputSize,
  searchContainerVariants,
  searchFieldVariants,
  SEARCH_ICON_SIZES,
  CLEAR_ICON_SIZES,
  SearchInputContext,
  useSearchInputContext,
  normalizeSearchInputSize,
  resolveSearchAriaLabel,
} from './search-input-utils'

export type { SearchInputSize } from './search-input-utils'

// ─── SearchInput.Icon (top-level sub-component) ──────────────────────────────

export const SearchIcon = ({ className }: Readonly<{ className?: string }>) => {
  const ctx = useSearchInputContext()
  const size = ctx?.effectiveSize ?? 'md'

  return (
    <Search
      size={SEARCH_ICON_SIZES[size]}
      className={cn('pointer-events-none absolute left-3.5 text-fg-muted shrink-0', className)}
      aria-hidden="true"
    />
  )
}
SearchIcon.displayName = 'SearchInput.Icon'

// ─── SearchInput.ClearButton (top-level sub-component) ───────────────────────

export const SearchClearButton = ({
  className,
  'aria-label': ariaLabel = 'Xóa tìm kiếm',
}: Readonly<{ className?: string; 'aria-label'?: string }>) => {
  const ctx = useSearchInputContext()
  const size = ctx?.effectiveSize ?? 'md'

  if (!ctx?.value || ctx.loading) return null

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      tabIndex={-1}
      onClick={ctx.onClear}
      disabled={ctx.disabled}
      aria-label={ariaLabel}
      className={cn(
        'relative flex items-center justify-center p-1.5 text-fg-muted hover:text-fg-primary cursor-pointer shrink-0 rounded-lg transition-colors bg-transparent hover:bg-transparent h-auto min-h-0 min-w-0',
        "after:content-[''] after:absolute after:left-1/2 after:top-1/2 after:-translate-x-1/2 after:-translate-y-1/2",
        'after:min-h-[44px] after:min-w-[44px] after:w-full after:h-full sm:after:hidden',
        'absolute right-2.5 z-10 touch-manipulation active:scale-95',
        className
      )}
    >
      <X size={CLEAR_ICON_SIZES[size]} />
    </Button>
  )
}
SearchClearButton.displayName = 'SearchInput.ClearButton'

// ─── SearchInput.Spinner (top-level sub-component) ───────────────────────────

export const SearchSpinner = ({ className }: Readonly<{ className?: string }>) => {
  const ctx = useSearchInputContext()
  if (!ctx?.loading) return null

  return (
    <div
      className={cn(
        'pointer-events-none absolute right-3.5 flex items-center justify-center text-fg-muted shrink-0',
        className
      )}
      aria-hidden="true"
    >
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
    </div>
  )
}
SearchSpinner.displayName = 'SearchInput.Spinner'

// ─── SearchInput.Field (top-level sub-component) ─────────────────────────────

export interface SearchFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  className?: string
}

export const SearchField = forwardRef<HTMLInputElement, SearchFieldProps>(
  ({ className, placeholder = 'Tìm kiếm...', 'aria-label': ariaLabel, onChange: propOnChange, ...props }, ref) => {
    const ctx = useSearchInputContext()
    const formField = useFormField()
    const size = ctx?.effectiveSize ?? 'md'
    const resolvedAriaLabel = resolveSearchAriaLabel(ariaLabel, placeholder)

    function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
      propOnChange?.(e)
      ctx?.onChange(e.target.value)
    }

    return (
      <input
        ref={ref ?? (ctx?.inputRef as React.RefObject<HTMLInputElement>)}
        type="search"
        disabled={ctx?.disabled}
        value={ctx?.value ?? ''}
        id={formField?.id}
        onChange={handleChange}
        aria-label={resolvedAriaLabel}
        placeholder={placeholder}
        className={cn(searchFieldVariants({ size, hasError: ctx?.hasError }), className)}
        {...props}
      />
    )
  }
)
SearchField.displayName = 'SearchInput.Field'

// ─── SearchInput Root Component ──────────────────────────────────────────────

export interface SearchInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value' | 'size'> {
  value: string
  onChange: (value: string) => void
  onSearch?: (value: string) => void
  placeholder?: string
  debounceMs?: number
  loading?: boolean
  inputSize?: InputSize
  size?: SearchInputSize | InputSize
  fullWidth?: boolean
  mobileFull?: boolean
  disabled?: boolean
  autoFocus?: boolean
  className?: string
  error?: boolean | string
  'aria-label'?: string
  children?: ReactNode
}

interface SearchInputComponent
  extends React.ForwardRefExoticComponent<SearchInputProps & React.RefAttributes<HTMLInputElement>> {
  Icon: typeof SearchIcon
  ClearButton: typeof SearchClearButton
  Spinner: typeof SearchSpinner
  Field: typeof SearchField
}

export const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(
  (
    {
      value,
      onChange,
      onSearch,
      placeholder = 'Tìm kiếm...',
      debounceMs = 300,
      loading = false,
      inputSize,
      size,
      fullWidth = true,
      mobileFull,
      disabled,
      autoFocus,
      className,
      error,
      'aria-label': ariaLabelProp,
      children,
      ...props
    },
    ref
  ) => {
    const formField = useFormField()
    const inputRef = useRef<HTMLInputElement | null>(null)
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

    const effectiveDisabled = Boolean(disabled || formField?.disabled)
    const hasError = Boolean(error || formField?.error)
    const effectiveSize = normalizeSearchInputSize(size ?? inputSize)
    const resolvedAriaLabel = resolveSearchAriaLabel(ariaLabelProp, placeholder)

    useImperativeHandle(ref, () => inputRef.current as HTMLInputElement)

    useEffect(() => {
      if (autoFocus && !effectiveDisabled) {
        inputRef.current?.focus()
      }
    }, [autoFocus, effectiveDisabled])

    useEffect(() => {
      return () => {
        if (timerRef.current) clearTimeout(timerRef.current)
      }
    }, [])

    function triggerSearch(term: string) {
      startTransition(() => {
        onSearch?.(term)
      })
    }

    function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
      const next = e.target.value
      onChange(next)

      if (timerRef.current) clearTimeout(timerRef.current)
      if (debounceMs <= 0) {
        triggerSearch(next)
        return
      }

      timerRef.current = setTimeout(() => {
        triggerSearch(next)
      }, debounceMs)
    }

    function handleClear() {
      if (timerRef.current) clearTimeout(timerRef.current)
      onChange('')
      triggerSearch('')
      inputRef.current?.focus()
    }

    function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
      if (e.key === 'Enter') {
        if (timerRef.current) clearTimeout(timerRef.current)
        triggerSearch(value)
      } else if (e.key === 'Escape' && value) {
        handleClear()
      }
    }

    const widthVariant = mobileFull ? 'mobile-full' : fullWidth ? 'full' : 'auto'

    const contextValue = useMemo(
      () => ({
        value,
        effectiveSize,
        disabled: effectiveDisabled,
        loading,
        hasError,
        onChange,
        onClear: handleClear,
        inputRef,
      }),
      // eslint-disable-next-line react-hooks/exhaustive-deps
      [value, effectiveSize, effectiveDisabled, loading, hasError]
    )

    // ── Compound API Mode ─────────────────────────────────────────────────────
    if (children) {
      return (
        <SearchInputContext.Provider value={contextValue}>
          <div className={cn(searchContainerVariants({ width: widthVariant }), className)}>
            {children}
          </div>
        </SearchInputContext.Provider>
      )
    }

    // ── Shorthand API Mode ────────────────────────────────────────────────────
    return (
      <SearchInputContext.Provider value={contextValue}>
        <div className={cn(searchContainerVariants({ width: widthVariant }), className)}>
          <SearchIcon />

          <input
            {...props}
            ref={inputRef}
            type="search"
            disabled={effectiveDisabled}
            value={value}
            id={formField?.id}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            aria-label={resolvedAriaLabel}
            placeholder={placeholder}
            className={cn(searchFieldVariants({ size: effectiveSize, hasError }))}
          />

          <SearchSpinner />
          <SearchClearButton />
        </div>
      </SearchInputContext.Provider>
    )
  }
) as SearchInputComponent

SearchInput.displayName = 'SearchInput'
SearchInput.Icon = SearchIcon
SearchInput.ClearButton = SearchClearButton
SearchInput.Spinner = SearchSpinner
SearchInput.Field = SearchField
