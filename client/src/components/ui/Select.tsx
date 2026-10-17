import { Children, isValidElement, type ReactNode } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import { Select as RadixSelect } from 'radix-ui'
import { cn } from '@/lib/utils'
import { useFormField } from './form-field-context'
import type { InputSize } from './input-utils'

const EMPTY_SELECT_VALUE = '__rogym_empty__'

export type SelectOptionProps = {
  children?: ReactNode
  disabled?: boolean
  value?: string | number
}

export interface SelectProps {
  id?: string
  children: ReactNode
  className?: string
  contentClassName?: string
  value: string
  onValueChange: (value: string) => void
  disabled?: boolean
  required?: boolean
  name?: string
  ariaLabel?: string
  error?: boolean | string
  size?: InputSize
  inputSize?: InputSize
}

export function Select({
  id,
  children,
  className,
  contentClassName,
  value,
  onValueChange,
  disabled,
  required,
  name,
  ariaLabel,
  error,
  size = 'md',
  inputSize,
}: Readonly<SelectProps>) {
  const formField = useFormField()
  const resolvedId = id ?? formField?.id
  const resolvedDisabled = disabled ?? formField?.disabled ?? false
  const resolvedRequired = required ?? formField?.required ?? false
  const resolvedError = error ?? formField?.error
  const hasError = Boolean(resolvedError)

  const effectiveSize = size ?? inputSize ?? 'md'
  const sizeClasses = {
    sm: 'min-h-[36px] py-1.5 px-3 text-xs rounded-lg',
    md: 'min-h-[44px] py-2.5 px-3.5 text-sm rounded-xl',
    lg: 'min-h-[50px] py-3 px-4 text-base rounded-xl',
    default: 'min-h-[44px] py-2.5 px-3.5 text-sm rounded-xl',
  }

  const options = Children.toArray(children).flatMap((child) => {
    if (!isValidElement<SelectOptionProps>(child)) return []
    return [
      {
        disabled: child.props.disabled,
        label: child.props.children,
        value: String(child.props.value ?? ''),
      },
    ]
  })
  const emptyOption = options.find((option) => option.value === '')
  const selectedValue = value || (resolvedRequired ? '' : EMPTY_SELECT_VALUE)

  const resolvedDescribedBy = [
    formField?.hasError ? formField.errorId : formField?.hintId,
  ]
    .filter(Boolean)
    .join(' ') || undefined

  return (
    <RadixSelect.Root
      value={selectedValue}
      onValueChange={(nextValue) =>
        onValueChange(nextValue === EMPTY_SELECT_VALUE ? '' : nextValue)
      }
      disabled={resolvedDisabled}
      required={resolvedRequired}
      name={name}
    >
      <RadixSelect.Trigger
        id={resolvedId}
        className={cn(
          'rogym-select flex w-full items-center justify-between gap-3 overflow-hidden border border-line-subtle bg-surface-card text-fg-primary text-left font-body transition-colors duration-200 outline-hidden cursor-pointer hover:border-line-strong focus-visible:border-action-accent focus-visible:ring-2 focus-visible:ring-line-accent-subtle/50 disabled:cursor-not-allowed disabled:opacity-50',
          sizeClasses[effectiveSize],
          hasError && 'border-status-danger-border text-status-danger-fg focus-visible:border-status-danger-fg focus-visible:ring-1 focus-visible:ring-status-danger-border',
          className
        )}
        aria-label={ariaLabel}
        aria-invalid={hasError}
        aria-describedby={resolvedDescribedBy}
        data-no-sweep
      >
        <RadixSelect.Value placeholder={emptyOption?.label} />
        <RadixSelect.Icon className="inline-flex shrink-0 text-fg-dim">
          <ChevronDown size={17} />
        </RadixSelect.Icon>
      </RadixSelect.Trigger>
      <RadixSelect.Portal>
        <RadixSelect.Content
          className={cn(
            'z-50 min-w-[8rem] overflow-hidden rounded-xl border border-line-subtle bg-surface-elevated text-fg-primary shadow-lg animate-in fade-in-80',
            contentClassName
          )}
          position="popper"
          sideOffset={8}
          align="start"
        >
          <RadixSelect.Viewport className="p-1">
            {options
              .filter((option) => !resolvedRequired || option.value !== '')
              .map((option) => {
                const optionValue = option.value || EMPTY_SELECT_VALUE
                return (
                  <RadixSelect.Item
                    key={optionValue}
                    className="relative flex cursor-pointer select-none items-center rounded-lg py-2 pl-8 pr-3 text-sm outline-hidden transition-colors hover:bg-surface-card-hover focus:bg-surface-card-hover data-disabled:pointer-events-none data-disabled:opacity-50"
                    value={optionValue}
                    disabled={option.disabled}
                  >
                    <RadixSelect.ItemText>{option.label}</RadixSelect.ItemText>
                    <RadixSelect.ItemIndicator className="absolute left-2 inline-flex items-center text-action-accent">
                      <Check size={15} />
                    </RadixSelect.ItemIndicator>
                  </RadixSelect.Item>
                )
              })}
          </RadixSelect.Viewport>
        </RadixSelect.Content>
      </RadixSelect.Portal>
    </RadixSelect.Root>
  )
}
