import * as React from 'react'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'

export type ChipTone = 'default' | 'accent' | 'success' | 'warning' | 'danger' | 'info'
export type ChipSize = 'sm' | 'md' | 'lg'

export interface ChipProps extends React.HTMLAttributes<HTMLDivElement> {
  label: React.ReactNode
  tone?: ChipTone
  size?: ChipSize
  selected?: boolean
  removable?: boolean
  onRemove?: () => void
  disabled?: boolean
  icon?: React.ReactNode
  asButton?: boolean
}

const toneClasses: Record<ChipTone, { default: string; selected: string }> = {
  default: {
    default: 'bg-surface-sunken text-fg-secondary border-line-subtle hover:bg-surface-card-hover hover:border-line-hover',
    selected: 'bg-surface-elevated text-fg-primary border-line-default ring-1 ring-line-focus',
  },
  accent: {
    default: 'bg-action-accent-soft text-action-accent border-line-accent-subtle hover:bg-action-accent/20',
    selected: 'bg-action-accent text-action-primary-fg border-action-accent font-semibold shadow-xs',
  },
  success: {
    default: 'bg-status-success-bg text-status-success-fg border-status-success-border hover:bg-status-success-surface',
    selected: 'bg-status-success-solid text-fg-on-solid border-status-success-border font-semibold',
  },
  warning: {
    default: 'bg-status-warning-bg text-status-warning-fg border-status-warning-border hover:bg-status-warning-surface',
    selected: 'bg-status-warning-solid text-fg-on-solid border-status-warning-border font-semibold',
  },
  danger: {
    default: 'bg-status-danger-bg text-status-danger-fg border-status-danger-border hover:bg-status-danger-surface',
    selected: 'bg-status-danger-solid text-fg-on-solid border-status-danger-border font-semibold',
  },
  info: {
    default: 'bg-status-info-bg text-status-info-fg border-status-info-border hover:bg-status-info-surface',
    selected: 'bg-status-info-solid text-fg-on-solid border-status-info-border font-semibold',
  },
}

const sizeClasses: Record<ChipSize, string> = {
  sm: 'text-[11px] h-6 px-2 gap-1 rounded-lg',
  md: 'text-xs h-7 px-2.5 gap-1.5 rounded-xl',
  lg: 'text-sm h-8 px-3.5 gap-2 rounded-xl',
}

export const Chip = React.forwardRef<HTMLDivElement, ChipProps>(
  (
    {
      className,
      label,
      tone = 'default',
      size = 'md',
      selected = false,
      removable = false,
      onRemove,
      disabled = false,
      icon,
      onClick,
      ...props
    },
    ref
  ) => {
    const isInteractive = !!onClick && !disabled
    const toneStyle = selected ? toneClasses[tone].selected : toneClasses[tone].default

    if (isInteractive && !removable) {
      return (
        <button
          ref={ref as unknown as React.Ref<HTMLButtonElement>}
          type="button"
          disabled={disabled}
          onClick={onClick as unknown as React.MouseEventHandler<HTMLButtonElement>}
          className={cn(
            'inline-flex items-center justify-center font-medium border transition-all select-none',
            toneStyle,
            sizeClasses[size],
            'cursor-pointer active:scale-95',
            className
          )}
          {...(props as unknown as React.ButtonHTMLAttributes<HTMLButtonElement>)}
        >
          {icon && <span className="shrink-0">{icon}</span>}
          <span className="truncate">{label}</span>
        </button>
      )
    }

    return (
      <div
        ref={ref}
        className={cn(
          'inline-flex items-center justify-center font-medium border transition-all select-none',
          toneStyle,
          sizeClasses[size],
          disabled && 'opacity-40 cursor-not-allowed pointer-events-none',
          className
        )}
        {...props}
      >
        {icon && <span className="shrink-0">{icon}</span>}
        <span className="truncate">{label}</span>
        {removable && onRemove && (
          <button
            type="button"
            tabIndex={0}
            disabled={disabled}
            onClick={(e) => {
              e.stopPropagation()
              onRemove()
            }}
            className="ml-0.5 -mr-1 p-0.5 rounded-full hover:bg-surface-card-hover text-fg-muted hover:text-fg-primary transition-colors opacity-70 hover:opacity-100"
            aria-label="Xóa"
          >
            <X size={size === 'sm' ? 12 : 14} />
          </button>
        )}
      </div>
    )
  }
)
Chip.displayName = 'Chip'
