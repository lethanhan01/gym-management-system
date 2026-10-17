import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

export const textareaVariants = cva(
  'rogym-input block font-body transition-colors duration-200 resize-y min-h-[96px] py-2.5 px-3.5 text-sm leading-relaxed touch-manipulation outline-hidden bg-surface-card text-fg-primary border border-line-subtle rounded-xl focus:border-action-accent focus:bg-action-accent-soft focus:ring-2 focus:ring-line-accent-subtle/50 disabled:cursor-not-allowed disabled:opacity-50 placeholder:text-fg-disabled',
  {
    variants: {
      hasError: {
        true: 'border-status-danger-border text-status-danger-fg focus:border-status-danger-fg focus:ring-1 focus:ring-status-danger-border',
        false: '',
      },
      fullWidth: {
        true: 'w-full',
        false: 'w-auto',
      },
      mobileFull: {
        true: 'w-full sm:w-auto',
        false: '',
      },
    },
    defaultVariants: {
      hasError: false,
      fullWidth: true,
      mobileFull: false,
    },
  }
)

export type TextareaVariantsProps = VariantProps<typeof textareaVariants>

export function getTextareaClasses({
  hasError,
  fullWidth = true,
  mobileFull,
  disabled,
  className,
}: {
  hasError?: boolean
  fullWidth?: boolean
  mobileFull?: boolean
  disabled?: boolean
  className?: string
}): string {
  const cvaClass = textareaVariants({
    hasError: Boolean(hasError),
    fullWidth: Boolean(fullWidth),
    mobileFull: Boolean(mobileFull),
  })

  return cn(
    cvaClass,
    disabled && 'cursor-not-allowed opacity-50',
    className
  )
}
