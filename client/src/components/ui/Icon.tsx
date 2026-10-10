import * as React from 'react'
import type { LucideIcon, LucideProps } from 'lucide-react'

export type IconSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl'
export type IconTone = 'primary' | 'muted' | 'dim' | 'teal' | 'error' | 'inherit'

export interface IconProps extends Omit<LucideProps, 'size'> {
  icon: LucideIcon
  size?: IconSize | number
  tone?: IconTone
  label?: string
}

const SIZE_MAP: Record<IconSize, number> = {
  xs: 14,
  sm: 16,
  md: 20,
  lg: 24,
  xl: 32,
}

const TONE_CLASSES: Record<IconTone, string> = {
  primary: 'text-primary',
  muted: 'text-muted-foreground',
  dim: 'text-dim',
  teal: 'text-accent',
  error: 'text-destructive',
  inherit: '',
}

/**
 * UI Primitive Icon — Type-safe, Tree-shakeable Lucide Icon wrapper tuân thủ Design Tokens RoGym.
 */
export const Icon = React.forwardRef<SVGSVGElement, IconProps>(
  (
    {
      icon: Component,
      size = 'md',
      tone = 'inherit',
      label,
      className = '',
      ...rest
    },
    ref
  ) => {
    const pixelSize = typeof size === 'number' ? size : SIZE_MAP[size]
    const toneClass = TONE_CLASSES[tone]
    const combinedClassName = `${toneClass} ${className}`.trim()

    return (
      <Component
        ref={ref}
        size={pixelSize}
        className={combinedClassName}
        role={label ? 'img' : undefined}
        aria-label={label}
        aria-hidden={label ? undefined : 'true'}
        {...rest}
      />
    )
  }
)

Icon.displayName = 'Icon'
