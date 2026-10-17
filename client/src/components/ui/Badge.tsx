import {
  forwardRef,
  type HTMLAttributes,
  type ReactNode,
} from 'react'
import { cn } from '@/lib/utils'
import type { Tone, Emphasis, Size } from '@/lib/variants'
import { getBadgeClasses } from './badge-utils'

export type BadgeTone = Tone
export type BadgeEmphasis = Emphasis
export type BadgeSize = Size

export interface BaseBadgeProps {
  tone?: Tone
  emphasis?: Emphasis
  size?: Size
  leftIcon?: ReactNode
  rightIcon?: ReactNode
  truncate?: boolean
  interactive?: boolean
  children?: ReactNode
}

export interface BadgeProps
  extends HTMLAttributes<HTMLSpanElement>,
    BaseBadgeProps {}

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  (
    {
      tone = 'neutral',
      emphasis = 'subtle',
      size = 'md',
      leftIcon,
      rightIcon,
      truncate,
      interactive,
      className,
      children,
      ...props
    },
    ref
  ) => {
    return (
      <span
        ref={ref}
        className={getBadgeClasses({
          tone,
          emphasis,
          size,
          truncate,
          interactive,
          className,
        })}
        {...props}
      >
        {leftIcon && (
          <span className="inline-flex shrink-0 items-center" aria-hidden="true">
            {leftIcon}
          </span>
        )}
        {children && (
          <span className={cn(truncate && 'truncate')}>{children}</span>
        )}
        {rightIcon && (
          <span className="inline-flex shrink-0 items-center" aria-hidden="true">
            {rightIcon}
          </span>
        )}
      </span>
    )
  }
)
Badge.displayName = 'Badge'

export { badgeVariants, type BadgeVariantProps } from './badge-utils'
