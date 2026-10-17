import { forwardRef } from 'react'
import { useTranslation } from 'react-i18next'
import { Badge, type BadgeProps } from '@/components/ui/Badge'
import type { Tone, Size, Emphasis } from '@/lib/variants'

export interface SessionStatusBadgeProps extends Omit<BadgeProps, 'tone' | 'children'> {
  status?: string | null
  tone?: Tone
  emphasis?: Emphasis
  label?: string
  size?: Size
}

export function getSessionStatusTone(status?: string | null): Tone {
  switch (status) {
    case 'confirmed':
      return 'success'
    case 'in_progress':
      return 'accent'
    case 'scheduled':
      return 'info'
    case 'cancelled':
    case 'no_show':
      return 'danger'
    case 'completed':
    default:
      return 'neutral'
  }
}

export const SessionStatusBadge = forwardRef<HTMLSpanElement, SessionStatusBadgeProps>(
  ({ status, tone, emphasis, label, size = 'md', className, ...props }, ref) => {
    const { t } = useTranslation('common')
    const effectiveTone = tone ?? getSessionStatusTone(status)
    const effectiveLabel = label ?? (status ? t(`status.${status}`, status.replaceAll('_', ' ')) : t('status.unknown'))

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
SessionStatusBadge.displayName = 'SessionStatusBadge'
