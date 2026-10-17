import { forwardRef } from 'react'
import { useTranslation } from 'react-i18next'
import { Badge, type BadgeProps } from '@/components/ui/Badge'
import type { Tone, Size, Emphasis } from '@/lib/variants'

export interface MemberStatusBadgeProps extends Omit<BadgeProps, 'tone' | 'children'> {
  status?: string | null
  tone?: Tone
  emphasis?: Emphasis
  label?: string
  size?: Size
}

export function getMemberStatusTone(status?: string | null): Tone {
  switch (status) {
    case 'active':
      return 'success'
    case 'pending':
    case 'pending_verification':
      return 'warning'
    case 'trial':
      return 'info'
    case 'expired':
      return 'danger'
    case 'inactive':
    case 'suspended':
    default:
      return 'neutral'
  }
}

export const MemberStatusBadge = forwardRef<HTMLSpanElement, MemberStatusBadgeProps>(
  ({ status, tone, emphasis, label, size = 'md', className, ...props }, ref) => {
    const { t } = useTranslation('common')
    const effectiveTone = tone ?? getMemberStatusTone(status)
    const effectiveLabel = label ?? (status ? t(`status.${status}`, status) : t('status.unknown'))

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
MemberStatusBadge.displayName = 'MemberStatusBadge'
