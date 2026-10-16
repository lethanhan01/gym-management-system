import { cn } from '@/lib/utils'
import type { BadgeSize, BaseBadgeProps } from './Badge'

export function normalizeBadgeSize(size: BadgeSize = 'md'): BadgeSize {
  return size
}

const TONE_CLASSES: Record<NonNullable<BaseBadgeProps['tone']>, string> = {
  success: 'border-status-success-border bg-status-success-bg text-action-accent',
  accent: 'border-line-accent-subtle bg-action-accent-soft text-action-accent',
  warning: 'border-status-warning-border bg-status-warning-bg text-status-warning-fg',
  danger: 'border-status-danger-border bg-status-danger-bg text-status-danger-fg',
  muted: 'border-line-subtle bg-surface-sunken text-fg-dim',
  primary: 'border-action-primary-soft-border bg-action-primary text-action-primary-fg font-bold',
  outline: 'border-line-default bg-transparent text-fg-primary',
  info: 'border-status-info-border bg-status-info-bg text-status-info-fg',
  purple: 'border-status-accent-border bg-status-accent-bg text-status-accent-fg',
}

const SIZE_CLASSES: Record<BadgeSize, string> = {
  xs: 'px-1.5 py-0.25 text-[10px] gap-0.5',
  sm: 'px-2 py-0.5 text-[11px] gap-1',
  md: 'px-2.5 py-1 text-xs gap-1.5',
  lg: 'px-3 py-1.5 text-sm gap-2',
}

export function getBadgeClasses({
  tone = 'muted',
  size = 'md',
  badgeSize,
  truncate,
  interactive,
  className,
}: BaseBadgeProps & { className?: string }) {
  const effectiveSize = normalizeBadgeSize(badgeSize ?? size)

  return cn(
    'inline-flex items-center justify-center rounded-full border font-semibold select-none shrink-0 transition-colors duration-150',
    TONE_CLASSES[tone],
    SIZE_CLASSES[effectiveSize],
    truncate && 'max-w-full',
    interactive && 'cursor-pointer hover:opacity-85 active:scale-95 touch-manipulation',
    className
  )
}
