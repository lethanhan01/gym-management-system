import {
  forwardRef,
  type InputHTMLAttributes,
  type KeyboardEvent,
  useId,
} from 'react'
import { Minus, Plus } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useFormField } from './form-field-context'
import { type InputSize, getInputClasses } from './input-utils'
import { Button } from './Button'

export interface NumberInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value' | 'size'> {
  value?: number | string
  onChange?: (value: number) => void
  min?: number
  max?: number
  step?: number
  size?: InputSize
  inputSize?: InputSize
  showSteppers?: boolean
  fullWidth?: boolean
  error?: boolean | string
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
      inputSize,
      showSteppers = true,
      fullWidth = true,
      error: errorProp,
      disabled,
      placeholder,
      'aria-describedby': ariaDescribedBy,
      'aria-invalid': ariaInvalidProp,
      ...props
    },
    ref
  ) => {
    const generatedId = useId()
    const formField = useFormField()

    const effectiveId = idProp ?? formField?.id ?? generatedId
    const effectiveError = errorProp ?? formField?.error
    const isInvalid = Boolean(effectiveError || ariaInvalidProp)
    const effectiveSize = size ?? inputSize ?? 'md'

    const numericValue = typeof value === 'number' ? value : Number.parseFloat(value) || 0

    function clamp(val: number): number {
      let clamped = val
      if (min !== undefined && clamped < min) clamped = min
      if (max !== undefined && clamped > max) clamped = max
      return clamped
    }

    function handleIncrement() {
      if (disabled) return
      const next = clamp(numericValue + step)
      onChange?.(next)
    }

    function handleDecrement() {
      if (disabled) return
      const next = clamp(numericValue - step)
      onChange?.(next)
    }

    function handleInputChange(e: React.ChangeEvent<HTMLInputElement>) {
      const raw = e.target.value
      if (raw === '' || raw === '-') {
        onChange?.(0)
        return
      }
      const parsed = Number.parseFloat(raw)
      if (!Number.isNaN(parsed)) {
        onChange?.(clamp(parsed))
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

    const inputClasses = getInputClasses({
      size: effectiveSize,
      hasError: isInvalid,
      fullWidth: true,
      className: cn(
        'text-center font-mono',
        showSteppers && 'px-9',
        className
      ),
    })

    return (
      <div
        className={cn(
          'relative inline-flex items-center',
          fullWidth ? 'w-full' : 'w-auto'
        )}
      >
        {showSteppers && (
          <Button
            type="button"
            variant="ghost"
            size="compact"
            aria-label="Giảm giá trị"
            disabled={disabled || (min !== undefined && numericValue <= min)}
            onClick={handleDecrement}
            className="absolute left-1 z-10 h-7 w-7 rounded-lg p-0 text-fg-dim hover:bg-surface-elevated hover:text-fg-primary"
            tabIndex={-1}
          >
            <Minus size={14} />
          </Button>
        )}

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

        {showSteppers && (
          <Button
            type="button"
            variant="ghost"
            size="compact"
            aria-label="Tăng giá trị"
            disabled={disabled || (max !== undefined && numericValue >= max)}
            onClick={handleIncrement}
            className="absolute right-1 z-10 h-7 w-7 rounded-lg p-0 text-fg-dim hover:bg-surface-elevated hover:text-fg-primary"
            tabIndex={-1}
          >
            <Plus size={14} />
          </Button>
        )}
      </div>
    )
  }
)

NumberInput.displayName = 'NumberInput'
