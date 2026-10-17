import { forwardRef } from 'react'
import { statusLabel, statusTone } from '@/lib/status'
import type { Tone, Emphasis, Size } from '@/lib/variants'
import { Badge, type BadgeProps } from './Badge'

export interface StatusBadgeProps extends Omit<BadgeProps, 'tone' | 'children'> {
  status?: string | null
  tone?: Tone
  emphasis?: Emphasis
  label?: string
  size?: Size
}

export const StatusBadge = forwardRef<HTMLSpanElement, StatusBadgeProps>(
  ({ status, tone, emphasis, label, size = 'md', className, ...props }, ref) => {
    const effectiveTone = tone ?? statusTone(status)
    const effectiveLabel = label ?? statusLabel(status)

    return (
      <Badge
        ref={ref}
        tone={effectiveTone}
        emphasis={emphasis}
        size={size}
        className={className}
        {...props}
      >
        {effectiveLabel}
      </Badge>
    )
  }
)
StatusBadge.displayName = 'StatusBadge'
