import * as React from 'react'
import { Circle } from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  type RadioSize,
  type RadioOrientation,
  radioIndicatorVariants,
  radioDotVariants,
  radioLabelVariants,
  radioDescriptionVariants,
  RadioGroupContext,
  useRadioGroupContext,
  normalizeRadioSize,
} from './radio-group-utils'

export type { RadioSize, RadioOrientation } from './radio-group-utils'
export { useRadioGroupContext } from './radio-group-utils'

// ─── RadioGroup.Indicator (top-level — no inline component) ──────────────────

export const RadioIndicator = ({
  className,
  checked: checkedProp,
  disabled: disabledProp,
}: Readonly<{ className?: string; checked?: boolean; disabled?: boolean }>) => {
  const ctx = useRadioGroupContext()
  const size = normalizeRadioSize(ctx?.size)
  const disabled = disabledProp ?? ctx?.disabled ?? false

  return (
    <div
      className={cn(
        radioIndicatorVariants({ size, checked: checkedProp ?? false, disabled }),
        className
      )}
      aria-hidden="true"
    >
      {checkedProp ? (
        <span className={cn(radioDotVariants({ size }))} />
      ) : null}
    </div>
  )
}
RadioIndicator.displayName = 'RadioGroup.Indicator'

// ─── RadioGroup.Label (top-level) ────────────────────────────────────────────

export const RadioLabel = ({
  className,
  children,
}: Readonly<{ className?: string; children: React.ReactNode }>) => {
  const ctx = useRadioGroupContext()
  const size = normalizeRadioSize(ctx?.size)
  const disabled = Boolean(ctx?.disabled)

  return (
    <span className={cn(radioLabelVariants({ size, disabled }), className)}>
      {children}
    </span>
  )
}
RadioLabel.displayName = 'RadioGroup.Label'

// ─── RadioGroup.Description (top-level) ──────────────────────────────────────

export const RadioDescription = ({
  className,
  children,
}: Readonly<{ className?: string; children: React.ReactNode }>) => {
  const ctx = useRadioGroupContext()
  const size = normalizeRadioSize(ctx?.size)
  const disabled = Boolean(ctx?.disabled)

  return (
    <p className={cn(radioDescriptionVariants({ size, disabled }), className)}>
      {children}
    </p>
  )
}
RadioDescription.displayName = 'RadioGroup.Description'

// ─── RadioGroup.Item (top-level) ──────────────────────────────────────────────

export interface RadioItemProps extends React.HTMLAttributes<HTMLDivElement> {
  value: string
  id?: string
  label?: React.ReactNode
  description?: React.ReactNode
  disabled?: boolean
}

export const RadioItem = React.forwardRef<HTMLInputElement, RadioItemProps>(
  ({ value, id, label, description, disabled: disabledProp, className, children, ...divProps }, ref) => {
    const ctx = useRadioGroupContext()
    const size = normalizeRadioSize(ctx?.size)
    const isDisabled = disabledProp ?? ctx?.disabled ?? false
    const isChecked = ctx?.value !== undefined ? ctx.value === value : undefined
    const generatedId = React.useId()
    const effectiveId = id ?? generatedId

    function handleClick() {
      if (!isDisabled && ctx?.onValueChange) {
        ctx.onValueChange(value)
      }
    }

    function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault()
        if (!isDisabled && ctx?.onValueChange) {
          ctx.onValueChange(value)
        }
      }
    }

    if (children) {
      return (
        <div className={cn('flex items-start gap-3', className)} {...divProps}>
          <input
            ref={ref}
            type="radio"
            id={effectiveId}
            name={ctx?.name}
            value={value}
            checked={isChecked}
            disabled={isDisabled}
            onChange={handleClick}
            onKeyDown={handleKeyDown}
            className="peer sr-only"
            tabIndex={isChecked ? 0 : -1}
          />
          {children}
        </div>
      )
    }

    return (
      <label
        htmlFor={effectiveId}
        className={cn(
          'group inline-flex min-h-[44px] items-start gap-3 select-none py-1 touch-manipulation',
          isDisabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer',
          className
        )}
        onClick={handleClick}
        {...(divProps as React.LabelHTMLAttributes<HTMLLabelElement>)}
      >
        <div className="relative mt-0.5 flex items-center shrink-0">
          <input
            ref={ref}
            type="radio"
            id={effectiveId}
            name={ctx?.name}
            value={value}
            checked={isChecked}
            disabled={isDisabled}
            onChange={handleClick}
            onKeyDown={handleKeyDown}
            className="peer sr-only"
            tabIndex={isChecked ? 0 : -1}
          />
          <div
            className={cn(
              radioIndicatorVariants({ size, checked: Boolean(isChecked), disabled: isDisabled })
            )}
            aria-hidden="true"
          >
            {isChecked ? <span className={cn(radioDotVariants({ size }))} /> : null}
          </div>
        </div>
        {(label || description) ? (
          <div className="flex flex-col">
            {label ? <RadioLabel>{label}</RadioLabel> : null}
            {description ? <RadioDescription>{description}</RadioDescription> : null}
          </div>
        ) : null}
      </label>
    )
  }
)
RadioItem.displayName = 'RadioGroup.Item'

// ─── RadioGroup.Root (main component) ────────────────────────────────────────

export interface RadioGroupProps {
  name?: string
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  disabled?: boolean
  size?: RadioSize
  orientation?: RadioOrientation
  className?: string
  children?: React.ReactNode
  'aria-label'?: string
  'aria-labelledby'?: string
}

interface RadioGroupComponent
  extends React.ForwardRefExoticComponent<RadioGroupProps & React.RefAttributes<HTMLDivElement>> {
  Item: typeof RadioItem
  Indicator: typeof RadioIndicator
  Label: typeof RadioLabel
  Description: typeof RadioDescription
  Card: typeof RadioCard
}

export const RadioGroup = React.forwardRef<HTMLDivElement, RadioGroupProps>(
  (
    {
      name,
      value,
      defaultValue,
      onValueChange,
      disabled = false,
      size = 'md',
      orientation = 'vertical',
      className,
      children,
      'aria-label': ariaLabel,
      'aria-labelledby': ariaLabelledBy,
      ...props
    },
    ref
  ) => {
    const generatedName = React.useId()
    const effectiveName = name ?? generatedName
    const [internalValue, setInternalValue] = React.useState<string | undefined>(defaultValue)
    const effectiveValue = value ?? internalValue

    function handleValueChange(val: string) {
      if (value === undefined) setInternalValue(val)
      onValueChange?.(val)
    }

    return (
      <RadioGroupContext.Provider
        value={{ name: effectiveName, value: effectiveValue, defaultValue, onValueChange: handleValueChange, disabled, size }}
      >
        <div
          ref={ref}
          role="radiogroup"
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledBy}
          className={cn(
            'flex',
            orientation === 'vertical' ? 'flex-col gap-2' : 'flex-row flex-wrap gap-4',
            className
          )}
          {...props}
        >
          {children}
        </div>
      </RadioGroupContext.Provider>
    )
  }
) as RadioGroupComponent

RadioGroup.displayName = 'RadioGroup'

// ─── RadioCard (Compound Sub-component) ───────────────────────────────────────

export interface RadioCardProps {
  value: string
  id?: string
  title: React.ReactNode
  description?: React.ReactNode
  badge?: React.ReactNode
  icon?: React.ReactNode
  disabled?: boolean
  className?: string
}

/**
 * RadioCard component for choosing packages, plans, payment methods, or options.
 */
export const RadioCard = React.forwardRef<HTMLInputElement, RadioCardProps>(
  ({ value, id, title, description, badge, icon, disabled: disabledProp, className }, ref) => {
    const ctx = useRadioGroupContext()
    const isDisabled = disabledProp ?? ctx?.disabled ?? false
    const isChecked = ctx?.value !== undefined ? ctx.value === value : false
    const generatedId = React.useId()
    const effectiveId = id ?? generatedId

    function handleChange() {
      if (!isDisabled && ctx?.onValueChange) {
        ctx.onValueChange(value)
      }
    }

    return (
      <label
        htmlFor={effectiveId}
        className={cn(
          'group relative flex w-full items-start gap-3.5 rounded-2xl border border-line-subtle bg-surface-sunken p-4 text-left transition-all duration-150 cursor-pointer touch-manipulation',
          'hover:border-line-hover hover:bg-surface-card-hover',
          'has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-focus-ring has-[:focus-visible]:ring-offset-1',
          isChecked && 'border-action-primary bg-action-primary/5 shadow-xs',
          isDisabled && 'cursor-not-allowed opacity-40 pointer-events-none',
          className
        )}
      >
        <input
          ref={ref}
          type="radio"
          id={effectiveId}
          name={ctx?.name}
          value={value}
          checked={isChecked}
          disabled={isDisabled}
          onChange={handleChange}
          className="peer sr-only"
          tabIndex={isChecked ? 0 : -1}
        />
        <div className="mt-0.5 shrink-0" aria-hidden="true">
          <div
            className={cn(
              'flex h-4 w-4 items-center justify-center rounded-full border transition-colors',
              isChecked
                ? 'border-action-primary bg-action-primary/20'
                : 'border-line-default'
            )}
          >
            {isChecked ? <Circle className="h-2 w-2 fill-action-primary text-action-primary" /> : null}
          </div>
        </div>
        {icon ? (
          <div className={cn('mt-0.5 shrink-0 transition-colors', isChecked ? 'text-action-primary' : 'text-fg-muted')}>
            {icon}
          </div>
        ) : null}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-semibold text-fg-primary truncate">{title}</span>
            {badge ? <span className="shrink-0">{badge}</span> : null}
          </div>
          {description ? (
            <p className="mt-0.5 text-xs text-fg-secondary line-clamp-2">{description}</p>
          ) : null}
        </div>
      </label>
    )
  }
)
RadioCard.displayName = 'RadioGroup.Card'

// ─── Attach sub-components ───────────────────────────────────────────────────

RadioGroup.Item = RadioItem
RadioGroup.Indicator = RadioIndicator
RadioGroup.Label = RadioLabel
RadioGroup.Description = RadioDescription
RadioGroup.Card = RadioCard
