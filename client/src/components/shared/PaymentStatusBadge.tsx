import { forwardRef } from 'react'
import { useTranslation } from 'react-i18next'
import { Badge, type BadgeProps } from '@/components/ui/Badge'
import type { Tone, Size, Emphasis } from '@/lib/variants'

export interface PaymentStatusBadgeProps extends Omit<BadgeProps, 'tone' | 'children'> {
  status?: string | null
  tone?: Tone
  emphasis?: Emphasis
  label?: string
  size?: Size
}

export function getPaymentStatusTone(status?: string | null): Tone {
  switch (status) {
    case 'paid':
    case 'completed':
    case 'success':
      return 'success'
    case 'pending':
    case 'processing':
      return 'warning'
    case 'failed':
    case 'rejected':
      return 'danger'
    case 'refunded':
    case 'cancelled':
    default:
      return 'neutral'
  }
}

export const PaymentStatusBadge = forwardRef<HTMLSpanElement, PaymentStatusBadgeProps>(
  ({ status, tone, emphasis, label, size = 'md', className, ...props }, ref) => {
    const { t } = useTranslation('common')
    const effectiveTone = tone ?? getPaymentStatusTone(status)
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
PaymentStatusBadge.displayName = 'PaymentStatusBadge'
