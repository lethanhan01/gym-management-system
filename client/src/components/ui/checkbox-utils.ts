import { cn } from '@/lib/utils'
import type { CheckboxSize } from './Checkbox'

export function getCheckboxClasses({
  checked,
  disabled,
  hasError,
  checkboxSize = 'md',
}: {
  checked?: boolean
  disabled?: boolean
  hasError?: boolean
  checkboxSize?: CheckboxSize
}) {
  const sizeClasses = {
    sm: 'h-4 w-4 rounded-sm',
    md: 'h-5 w-5 rounded-md',
    lg: 'h-6 w-6 rounded-md',
  }
  return cn(
    'flex items-center justify-center border bg-surface-sunken transition-all duration-200 shrink-0 touch-manipulation',
    sizeClasses[checkboxSize],
    checked
      ? 'border-action-accent bg-action-primary-fg text-action-accent shadow-xs'
      : 'border-line-default hover:border-line-hover',
    hasError && 'border-status-danger-border ring-1 ring-status-danger-border',
    disabled && 'cursor-not-allowed opacity-50',
    !disabled && 'active:scale-95'
  )
}
