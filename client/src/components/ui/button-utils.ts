import { type ReactNode } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'
import type { Tone, Size } from '@/lib/variants'

export type ModernButtonVariant =
  | 'primary'
  | 'secondary'
  | 'outline'
  | 'ghost'
  | 'danger'
  | 'link'
  | 'plain'

export type DeprecatedButtonVariant =
  | 'outline-white'
  | 'outline-green'
  | 'outline-green-light'
  | 'dark'
  | 'elevated'
  | 'icon'
  | 'text'
  | 'text-muted'
  | 'text-accent'
  | 'nav-link'

export type ButtonVariant = ModernButtonVariant | DeprecatedButtonVariant

export type ModernButtonSize = Size | 'icon'

export type DeprecatedButtonSize =
  | 'default'
  | 'compact'
  | 'wide'
  | 'hero'
  | 'nav'

export type ButtonSize = ModernButtonSize | DeprecatedButtonSize

export interface BaseButtonProps {
  variant?: ButtonVariant
  tone?: Tone
  size?: ButtonSize
  iconSize?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  leftIcon?: ReactNode
  rightIcon?: ReactNode
  loading?: boolean
  loadingText?: string
  fullWidth?: boolean
  wide?: boolean
  mobileFull?: boolean
  responsiveIconOnly?: boolean
  truncate?: boolean
  'data-no-sweep'?: string | boolean
}

export const buttonVariants = cva(
  'inline-flex items-center justify-center font-medium transition-all select-none cursor-pointer focus-visible:outline-hidden disabled:pointer-events-none disabled:opacity-50 touch-manipulation',
  {
    variants: {
      variant: {
        primary:
          'bg-action-primary text-action-primary-fg hover:bg-action-primary-hover active:bg-action-primary-active border border-transparent shadow-sm rogym-sweep',
        secondary:
          'bg-surface-elevated text-fg-primary hover:bg-surface-card-hover active:bg-surface-sunken border border-line-subtle shadow-xs rogym-sweep',
        outline:
          'bg-transparent text-fg-primary border border-line-subtle hover:bg-surface-card-hover hover:border-line-strong active:bg-surface-sunken rogym-sweep',
        ghost:
          'bg-transparent text-fg-secondary hover:bg-surface-card-hover hover:text-fg-primary active:bg-surface-sunken border-0',
        danger:
          'bg-status-danger-solid text-status-danger-on-solid hover:opacity-90 active:scale-95 border-transparent shadow-xs rogym-sweep',
        link:
          'bg-transparent underline-offset-4 hover:underline border-0 p-0 h-auto font-medium',
        plain:
          'bg-transparent p-0 border-0 outline-hidden',
      },
      tone: {
        neutral: '',
        accent: '',
        danger: '',
        warning: '',
        success: '',
        info: '',
      },
      size: {
        xs: 'h-7 px-2.5 text-xs gap-1.5 rounded-lg min-h-[28px]',
        sm: 'h-8 px-3 text-xs gap-2 rounded-lg min-h-[32px]',
        md: 'h-10 px-4 text-sm gap-2.5 rounded-xl min-h-[40px]',
        lg: 'h-12 px-5 text-base gap-3 rounded-xl min-h-[48px]',
        xl: 'h-14 px-6 text-lg gap-3.5 rounded-2xl min-h-[56px]',
        icon: 'h-10 w-10 p-0 rounded-xl aspect-square shrink-0',
      },
      fullWidth: {
        true: 'w-full',
        false: 'w-auto',
      },
      mobileFull: {
        true: 'w-full sm:w-auto',
        false: '',
      },
      truncate: {
        true: 'max-w-full overflow-hidden text-ellipsis whitespace-nowrap',
        false: '',
      },
    },
    compoundVariants: [
      {
        variant: 'outline',
        tone: 'accent',
        class: 'border-line-accent-subtle text-action-accent hover:border-line-accent-hover hover:bg-action-accent-soft',
      },
      {
        variant: 'outline',
        tone: 'danger',
        class: 'border-status-danger-border text-status-danger-fg hover:bg-status-danger-surface',
      },
      {
        variant: 'outline',
        tone: 'success',
        class: 'border-status-success-border text-status-success-fg hover:bg-status-success-surface',
      },
      {
        variant: 'outline',
        tone: 'warning',
        class: 'border-status-warning-border text-status-warning-fg hover:bg-status-warning-surface',
      },
      {
        variant: 'link',
        tone: 'accent',
        class: 'text-action-accent hover:text-action-accent-hover font-semibold',
      },
      {
        variant: 'link',
        tone: 'neutral',
        class: 'text-fg-muted hover:text-fg-primary',
      },
      {
        variant: 'ghost',
        tone: 'accent',
        class: 'text-action-accent hover:bg-action-accent-soft',
      },
      {
        variant: 'ghost',
        tone: 'danger',
        class: 'text-status-danger-fg hover:bg-status-danger-surface',
      },
    ],
    defaultVariants: {
      variant: 'primary',
      tone: 'neutral',
      size: 'md',
      fullWidth: false,
    },
  }
)

export type ButtonVariantsProps = VariantProps<typeof buttonVariants>

const ICON_SIZE_CLASSES: Record<string, string> = {
  xs: 'h-7 w-7 p-0 rounded-lg aspect-square shrink-0',
  sm: 'h-8 w-8 p-0 rounded-lg aspect-square shrink-0',
  md: 'h-10 w-10 p-0 rounded-xl aspect-square shrink-0',
  lg: 'h-12 w-12 p-0 rounded-xl aspect-square shrink-0',
  xl: 'h-14 w-14 p-0 rounded-2xl aspect-square shrink-0',
}

export function normalizeButtonVariant(
  variant: ButtonVariant = 'primary',
  tone?: Tone
): { variant: ModernButtonVariant; tone: Tone; isIconVariant?: boolean } {
  switch (variant) {
    case 'primary':
      return { variant: 'primary', tone: tone ?? 'neutral' }
    case 'secondary':
      return { variant: 'secondary', tone: tone ?? 'neutral' }
    case 'outline':
      return { variant: 'outline', tone: tone ?? 'neutral' }
    case 'outline-white':
      return { variant: 'outline', tone: tone ?? 'neutral' }
    case 'outline-green':
    case 'outline-green-light':
      return { variant: 'outline', tone: 'accent' }
    case 'dark':
    case 'elevated':
      return { variant: 'secondary', tone: tone ?? 'neutral' }
    case 'danger':
      return { variant: 'danger', tone: tone ?? 'danger' }
    case 'ghost':
      return { variant: 'ghost', tone: tone ?? 'neutral' }
    case 'text-muted':
      return { variant: 'ghost', tone: tone ?? 'neutral' }
    case 'text':
    case 'nav-link':
      return { variant: 'link', tone: tone ?? 'neutral' }
    case 'text-accent':
      return { variant: 'link', tone: 'accent' }
    case 'link':
      return { variant: 'link', tone: tone ?? 'neutral' }
    case 'plain':
      return { variant: 'plain', tone: tone ?? 'neutral' }
    case 'icon':
      return { variant: 'secondary', tone: tone ?? 'neutral', isIconVariant: true }
    default:
      return { variant: 'primary', tone: tone ?? 'neutral' }
  }
}

export function normalizeButtonSize(
  size: ButtonSize = 'md',
  isIconVariant = false
): ModernButtonSize {
  if (isIconVariant || size === 'icon') {
    return 'icon'
  }
  switch (size) {
    case 'xs':
      return 'xs'
    case 'sm':
    case 'compact':
      return 'sm'
    case 'lg':
      return 'lg'
    case 'xl':
    case 'hero':
      return 'xl'
    case 'nav':
      return 'sm'
    case 'wide':
    case 'default':
    case 'md':
    default:
      return 'md'
  }
}

export function getSpinnerClass(size: ButtonSize = 'md'): string {
  const normalized = normalizeButtonSize(size)
  switch (normalized) {
    case 'xs':
      return 'h-3 w-3 border-[1.5px]'
    case 'sm':
      return 'h-3.5 w-3.5 border-2'
    case 'lg':
    case 'xl':
      return 'h-5 w-5 border-2'
    case 'md':
    case 'icon':
    default:
      return 'h-4 w-4 border-2'
  }
}

export function getButtonClasses({
  variant = 'primary',
  tone,
  size = 'md',
  iconSize,
  fullWidth,
  wide,
  mobileFull,
  truncate,
  className,
}: BaseButtonProps & { className?: string }): string {
  const normVariant = normalizeButtonVariant(variant, tone)
  const isIcon = normVariant.isIconVariant || size === 'icon'
  const normSize = normalizeButtonSize(size, normVariant.isIconVariant)
  const isFull = Boolean(fullWidth || wide || size === 'wide')

  const cvaClass = buttonVariants({
    variant: normVariant.variant,
    tone: normVariant.tone,
    size: isIcon ? 'icon' : normSize,
    fullWidth: isFull,
    mobileFull: Boolean(mobileFull),
    truncate: Boolean(truncate),
  })

  const rawSizeStr = String(size)
  const legacyIconMatch =
    rawSizeStr === 'xs' ||
    rawSizeStr === 'sm' ||
    rawSizeStr === 'compact' ||
    rawSizeStr === 'lg' ||
    rawSizeStr === 'xl' ||
    rawSizeStr === 'hero'

  const resolvedIconKey =
    iconSize ??
    (normVariant.isIconVariant && legacyIconMatch
      ? rawSizeStr === 'compact'
        ? 'sm'
        : rawSizeStr === 'hero'
        ? 'xl'
        : rawSizeStr
      : undefined)

  const iconOverride = isIcon && resolvedIconKey ? ICON_SIZE_CLASSES[resolvedIconKey] : undefined

  return cn(
    'rogym-btn',
    cvaClass,
    iconOverride,
    className
  )
}
