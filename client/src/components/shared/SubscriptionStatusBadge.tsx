import { forwardRef } from 'react'
import { useTranslation } from 'react-i18next'
import { Badge, type BadgeProps } from '@/components/ui/Badge'
import type { Tone, Size, Emphasis } from '@/lib/variants'

export interface SubscriptionStatusBadgeProps extends Omit<BadgeProps, 'tone' | 'children'> {
  status?: string | null
  tone?: Tone
  emphasis?: Emphasis
  label?: string
  size?: Size
}

export function getSubscriptionStatusTone(status?: string | null): Tone {
  switch (status) {
    case 'active':
      return 'success'
    case 'expiring_soon':
    case 'pending':
      return 'warning'
    case 'expired':
    case 'cancelled':
      return 'danger'
    case 'paused':
    case 'inactive':
    default:
      return 'neutral'
  }
}

export const SubscriptionStatusBadge = forwardRef<HTMLSpanElement, SubscriptionStatusBadgeProps>(
  ({ status, tone, emphasis, label, size = 'md', className, ...props }, ref) => {
    const { t } = useTranslation('common')
    const effectiveTone = tone ?? getSubscriptionStatusTone(status)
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
SubscriptionStatusBadge.displayName = 'SubscriptionStatusBadge'
