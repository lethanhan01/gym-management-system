import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

export type InputSize = 'sm' | 'md' | 'lg' | 'default'

export function normalizeInputSize(size: InputSize = 'md'): 'sm' | 'md' | 'lg' {
  if (size === 'sm' || size === 'lg') return size
  return 'md'
}

export const inputVariants = cva(
  'rogym-input block font-body transition-colors duration-200 outline-hidden bg-surface-card text-fg-primary border border-line-subtle rounded-xl focus:border-action-accent focus:bg-action-accent-soft focus:ring-2 focus:ring-line-accent-subtle/50 disabled:cursor-not-allowed disabled:opacity-50 placeholder:text-fg-disabled',
  {
    variants: {
      size: {
        sm: 'min-h-[36px] py-1.5 px-3 text-xs rounded-lg',
        md: 'min-h-[44px] py-2.5 px-3.5 text-sm rounded-xl',
        lg: 'min-h-[50px] py-3 px-4 text-base rounded-xl',
      },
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
      size: 'md',
      hasError: false,
      fullWidth: true,
      mobileFull: false,
    },
  }
)

export type InputVariantsProps = VariantProps<typeof inputVariants>

export function getInputClasses({
  inputSize,
  size = 'md',
  hasLeftIcon,
  hasRightIcon,
  hasError,
  fullWidth = true,
  mobileFull,
  disabled,
  className,
}: {
  inputSize?: InputSize
  size?: InputSize
  hasLeftIcon?: boolean
  hasRightIcon?: boolean
  hasError?: boolean
  fullWidth?: boolean
  mobileFull?: boolean
  disabled?: boolean
  className?: string
}): string {
  const effectiveSize = normalizeInputSize(size ?? inputSize)
  const cvaClass = inputVariants({
    size: effectiveSize,
    hasError: Boolean(hasError),
    fullWidth: Boolean(fullWidth),
    mobileFull: Boolean(mobileFull),
  })

  return cn(
    cvaClass,
    hasLeftIcon && 'pl-10',
    hasRightIcon && 'pr-10',
    disabled && 'cursor-not-allowed opacity-50',
    className
  )
}
