import {
  forwardRef,
  type InputHTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  useId,
  useMemo,
} from 'react'
import { Minus, Plus } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from './Button'
import { useFormField } from './form-field-context'
import { type InputSize, getInputClasses } from './input-utils'
import {
  type NumberInputSize,
  numberStepperButtonVariants,
  numberInputWrapperVariants,
  NumberInputContext,
  useNumberInputContext,
  normalizeNumberInputSize,
  getStepperIconSize,
  clampNumber,
  canDecrement,
  canIncrement,
} from './number-input-utils'

export type { NumberInputSize } from './number-input-utils'

// ─── NumberInput.DecrementButton (top-level) ─────────────────────────────────

export const NumberDecrementButton = ({
  className,
  'aria-label': ariaLabel = 'Giảm giá trị',
}: Readonly<{ className?: string; 'aria-label'?: string }>) => {
  const ctx = useNumberInputContext()
  const size = normalizeNumberInputSize(ctx?.size)
  const isDisabled = (ctx?.disabled ?? false) || !canDecrement(ctx?.value ?? 0, ctx?.min)
  const iconSize = getStepperIconSize(size)

  return (
    <Button
      type="button"
      variant="ghost"
      onClick={ctx?.onDecrement}
      disabled={isDisabled}
      aria-label={ariaLabel}
      className={cn(
        numberStepperButtonVariants({ size }),
        'absolute left-1 z-10 p-0 min-h-0 min-w-0 rounded-lg',
        className
      )}
      tabIndex={-1}
    >
      <Minus size={iconSize} />
    </Button>
  )
}
NumberDecrementButton.displayName = 'NumberInput.DecrementButton'

// ─── NumberInput.IncrementButton (top-level) ─────────────────────────────────

export const NumberIncrementButton = ({
  className,
  'aria-label': ariaLabel = 'Tăng giá trị',
}: Readonly<{ className?: string; 'aria-label'?: string }>) => {
  const ctx = useNumberInputContext()
  const size = normalizeNumberInputSize(ctx?.size)
  const isDisabled = (ctx?.disabled ?? false) || !canIncrement(ctx?.value ?? 0, ctx?.max)
  const iconSize = getStepperIconSize(size)

  return (
    <Button
      type="button"
      variant="ghost"
      onClick={ctx?.onIncrement}
      disabled={isDisabled}
      aria-label={ariaLabel}
      className={cn(
        numberStepperButtonVariants({ size }),
        'absolute right-1 z-10 p-0 min-h-0 min-w-0 rounded-lg',
        className
      )}
      tabIndex={-1}
    >
      <Plus size={iconSize} />
    </Button>
  )
}
NumberIncrementButton.displayName = 'NumberInput.IncrementButton'

// ─── NumberInput.Field (top-level) ────────────────────────────────────────────

export const NumberField = forwardRef<HTMLInputElement, { className?: string }>(
  ({ className }, ref) => {
    const ctx = useNumberInputContext()
    const size = normalizeNumberInputSize(ctx?.size)

    const inputClasses = getInputClasses({
      size: size as InputSize,
      hasError: false,
      fullWidth: true,
      className: cn('text-center font-mono', ctx?.value !== undefined && 'px-9', className),
    })

    return (
      <input
        ref={ref}
        type="number"
        role="spinbutton"
        aria-valuenow={ctx?.value}
        aria-valuemin={ctx?.min}
        aria-valuemax={ctx?.max}
        min={ctx?.min}
        max={ctx?.max}
        step={ctx?.step}
        value={ctx?.value}
        disabled={ctx?.disabled}
        readOnly
        className={inputClasses}
      />
    )
  }
)
NumberField.displayName = 'NumberInput.Field'

// ─── NumberInput Root (main component) ───────────────────────────────────────

export interface NumberInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value' | 'size'> {
  value?: number | string
  onChange?: (value: number) => void
  min?: number
  max?: number
  step?: number
  size?: NumberInputSize
  /** @deprecated Use `size` instead */
  inputSize?: InputSize
  showSteppers?: boolean
  fullWidth?: boolean
  error?: boolean | string
  children?: ReactNode
}

interface NumberInputComponent
  extends React.ForwardRefExoticComponent<NumberInputProps & React.RefAttributes<HTMLInputElement>> {
  DecrementButton: typeof NumberDecrementButton
  Field: typeof NumberField
  IncrementButton: typeof NumberIncrementButton
}

export const NumberInput = forwardRef<HTMLInputElement, NumberInputProps>(
  (
    {
      id: idProp,
      className,
      value = 0,
      onChange,
      min,
      max,
      step = 1,
      size,
      inputSize: legacyInputSize,
      showSteppers = true,
      fullWidth = true,
      error: errorProp,
      disabled,
      placeholder,
      'aria-describedby': ariaDescribedBy,
      'aria-invalid': ariaInvalidProp,
      children,
      ...props
    },
    ref
  ) => {
    const generatedId = useId()
    const formField = useFormField()

    const effectiveId = idProp ?? formField?.id ?? generatedId
    const effectiveError = errorProp ?? formField?.error
    const isInvalid = Boolean(effectiveError || ariaInvalidProp)
    const legacySize = legacyInputSize as NumberInputSize | undefined
    const effectiveSize = normalizeNumberInputSize(size ?? legacySize ?? 'md')

    const numericValue =
      typeof value === 'number' ? value : Number.parseFloat(String(value)) || 0

    function handleIncrement() {
      if (disabled) return
      onChange?.(clampNumber(numericValue + step, min, max))
    }

    function handleDecrement() {
      if (disabled) return
      onChange?.(clampNumber(numericValue - step, min, max))
    }

    function handleInputChange(e: React.ChangeEvent<HTMLInputElement>) {
      const raw = e.target.value
      if (raw === '' || raw === '-') {
        onChange?.(0)
        return
      }
      const parsed = Number.parseFloat(raw)
      if (!Number.isNaN(parsed)) {
        onChange?.(clampNumber(parsed, min, max))
      }
    }

    function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
      if (disabled) return
      if (e.key === 'ArrowUp') {
        e.preventDefault()
        handleIncrement()
      } else if (e.key === 'ArrowDown') {
        e.preventDefault()
        handleDecrement()
      }
    }

    const contextValue = useMemo(
      () => ({
        value: numericValue,
        min,
        max,
        step,
        disabled: Boolean(disabled),
        size: effectiveSize,
        onIncrement: handleIncrement,
        onDecrement: handleDecrement,
      }),
      // eslint-disable-next-line react-hooks/exhaustive-deps
      [numericValue, min, max, step, disabled, effectiveSize]
    )

    const inputClasses = getInputClasses({
      size: effectiveSize as InputSize,
      hasError: isInvalid,
      fullWidth: true,
      className: cn('text-center font-mono', showSteppers && 'px-9', className),
    })

    // ── Compound API (children mode) ──────────────────────────────────────────
    if (children) {
      return (
        <NumberInputContext.Provider value={contextValue}>
          <div className={cn(numberInputWrapperVariants({ fullWidth }))}>
            {children}
          </div>
        </NumberInputContext.Provider>
      )
    }

    // ── Shorthand API ─────────────────────────────────────────────────────────
    return (
      <NumberInputContext.Provider value={contextValue}>
        <div className={cn(numberInputWrapperVariants({ fullWidth }))}>
          {showSteppers ? <NumberDecrementButton /> : null}

          <input
            {...props}
            ref={ref}
            id={effectiveId}
            type="number"
            role="spinbutton"
            aria-valuenow={numericValue}
            aria-valuemin={min}
            aria-valuemax={max}
            aria-invalid={isInvalid}
            aria-describedby={ariaDescribedBy ?? formField?.errorId}
            min={min}
            max={max}
            step={step}
            value={value}
            disabled={disabled}
            placeholder={placeholder}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            className={inputClasses}
          />

          {showSteppers ? <NumberIncrementButton /> : null}
        </div>
      </NumberInputContext.Provider>
    )
  }
) as NumberInputComponent

NumberInput.displayName = 'NumberInput'
NumberInput.DecrementButton = NumberDecrementButton
NumberInput.Field = NumberField
NumberInput.IncrementButton = NumberIncrementButton
