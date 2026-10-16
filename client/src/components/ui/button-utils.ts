import { cn } from '@/lib/utils'
import type { BaseButtonProps, ButtonSize } from './Button'

export function normalizeButtonSize(size: ButtonSize = 'default'): 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'nav' | 'wide' {
  switch (size) {
    case 'xs': return 'xs'
    case 'sm':
    case 'compact': return 'sm'
    case 'lg': return 'lg'
    case 'xl':
    case 'hero': return 'xl'
    case 'nav': return 'nav'
    case 'wide': return 'wide'
    default: return 'md'
  }
}

const VARIANT_CLASS_MAP: Partial<Record<string, string>> = {
  primary: 'rogym-btn--primary',
  secondary: 'rogym-btn--outline-white',
  'outline-white': 'rogym-btn--outline-white',
  danger: 'rogym-btn--danger',
  'outline-green': 'rogym-btn--outline-green',
  'outline-green-light': 'rogym-btn--outline-green-light',
  dark: 'rogym-btn--dark',
  elevated: 'rogym-btn--elevated',
  icon: 'rogym-btn--icon rogym-btn--elevated',
}

const ICON_SIZE_CLASS_MAP: Partial<Record<string, string>> = {
  xs: 'rogym-btn--icon-xs',
  sm: 'rogym-btn--icon-sm',
  lg: 'rogym-btn--icon-lg',
}

const STANDARD_SIZE_CLASS_MAP: Partial<Record<string, string>> = {
  xs: 'rogym-btn--xs',
  sm: 'rogym-btn--sm',
  md: 'rogym-btn--md',
  lg: 'rogym-btn--lg',
  xl: 'rogym-btn--xl',
  nav: 'rogym-btn--nav',
}

function getTextLinkClasses(variant: string, truncate?: boolean, className?: string): string {
  return cn(
    variant === 'nav-link' ? 'nav-link-underline' : 'rogym-text-link',
    variant === 'text-muted' && 'rogym-text-link--muted',
    variant === 'text-accent' && 'rogym-text-link--accent',
    truncate && 'rogym-btn--truncate',
    className
  )
}

export function getButtonClasses({
  variant = 'primary',
  size = 'default',
  fullWidth,
  wide,
  mobileFull,
  truncate,
  className,
}: BaseButtonProps & { className?: string }) {
  if (variant === 'plain') {
    return cn(
      'bg-transparent p-0 border-0 outline-hidden cursor-pointer',
      truncate && 'truncate',
      className
    )
  }

  if (variant.startsWith('text') || variant === 'nav-link') {
    return getTextLinkClasses(variant, truncate, className)
  }

  const normalizedSize = normalizeButtonSize(size)
  const isIconVariant = variant === 'icon'
  const sizeClass = isIconVariant
    ? ICON_SIZE_CLASS_MAP[normalizedSize]
    : STANDARD_SIZE_CLASS_MAP[normalizedSize]
  const isFull = fullWidth || wide || normalizedSize === 'wide'

  return cn(
    'rogym-btn',
    VARIANT_CLASS_MAP[variant],
    sizeClass,
    isFull && 'rogym-btn--full',
    mobileFull && 'rogym-btn--mobile-full',
    truncate && 'rogym-btn--truncate',
    className
  )
}
