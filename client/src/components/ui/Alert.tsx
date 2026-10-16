import {
  forwardRef,
  type HTMLAttributes,
  type ReactNode,
} from 'react'
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
  X,
} from 'lucide-react'
import { cn } from '@/lib/utils'

export type AlertTone = 'error' | 'warning' | 'info' | 'success' | 'neutral'
export type AlertVariant = 'subtle' | 'outline' | 'filled'

export interface AlertProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  tone?: AlertTone
  variant?: AlertVariant
  title?: ReactNode
  description?: ReactNode
  icon?: ReactNode
  action?: ReactNode
  onClose?: () => void
  closeAriaLabel?: string
  className?: string
  children?: ReactNode
}

const DEFAULT_ICONS: Record<AlertTone, ReactNode> = {
  error: <AlertCircle size={18} className="shrink-0" />,
  warning: <AlertTriangle size={18} className="shrink-0" />,
  info: <Info size={18} className="shrink-0" />,
  success: <CheckCircle2 size={18} className="shrink-0" />,
  neutral: <Info size={18} className="shrink-0" />,
}

const TONE_CLASSES: Record<AlertTone, Record<AlertVariant, string>> = {
  error: {
    subtle: 'bg-status-danger-bg border-status-danger-border text-status-danger-fg',
    outline: 'bg-transparent border-status-danger-border text-status-danger-fg',
    filled: 'bg-status-danger-surface border-status-danger-border text-status-danger-fg',
  },
  warning: {
    subtle: 'bg-status-warning-bg border-status-warning-border text-status-warning-fg',
    outline: 'bg-transparent border-status-warning-border text-status-warning-fg',
    filled: 'bg-status-warning-surface border-status-warning-border text-status-warning-fg',
  },
  info: {
    subtle: 'bg-status-info-bg border-status-info-border text-status-info-fg',
    outline: 'bg-transparent border-status-info-border text-status-info-fg',
    filled: 'bg-status-info-surface border-status-info-border text-status-info-fg',
  },
  success: {
    subtle: 'bg-status-success-bg border-status-success-border text-action-accent',
    outline: 'bg-transparent border-status-success-border text-action-primary',
    filled: 'bg-surface-deep/90 border-status-success-border text-status-success-fg',
  },
  neutral: {
    subtle: 'bg-surface-sunken border-line-subtle text-fg-secondary',
    outline: 'bg-transparent border-line-default text-fg-secondary',
    filled: 'bg-surface-card border-line-default text-fg-primary',
  },
}

const ICON_COLORS: Record<AlertTone, string> = {
  error: 'text-status-danger-fg',
  warning: 'text-status-warning-fg',
  info: 'text-status-info-fg',
  success: 'text-action-primary',
  neutral: 'text-fg-dim',
}

export const Alert = forwardRef<HTMLDivElement, AlertProps>(
  (
    {
      tone = 'info',
      variant = 'subtle',
      title,
      description,
      icon,
      action,
      onClose,
      closeAriaLabel = 'Close alert',
      className,
      children,
      role,
      ...props
    },
    ref
  ) => {
    const renderedIcon = icon !== undefined ? icon : DEFAULT_ICONS[tone]
    const isAlertRole = tone === 'error' || tone === 'warning'
    const effectiveRole = role ?? (isAlertRole ? 'alert' : 'status')
    const ariaLive = isAlertRole ? 'assertive' : 'polite'

    return (
      <div
        ref={ref}
        role={effectiveRole}
        aria-live={ariaLive}
        className={cn(
          'relative flex items-start gap-3 p-3.5 sm:p-4 rounded-xl border transition-all text-sm',
          TONE_CLASSES[tone][variant],
          className
        )}
        {...props}
      >
        {renderedIcon && (
          <span className={cn('shrink-0 mt-0.5', ICON_COLORS[tone])}>{renderedIcon}</span>
        )}

        <div className="flex-1 min-w-0">
          {title && <AlertTitle>{title}</AlertTitle>}
          {description && <AlertDescription>{description}</AlertDescription>}
          {children}
          {action && <div className="mt-2.5 flex items-center gap-2">{action}</div>}
        </div>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label={closeAriaLabel}
            className="shrink-0 p-1 -m-1 text-fg-muted hover:text-fg-primary rounded-lg hover:bg-surface-card-hover transition-colors focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-line-focus"
          >
            <X size={15} />
          </button>
        )}
      </div>
    )
  }
)
Alert.displayName = 'Alert'

export interface AlertTitleProps extends HTMLAttributes<HTMLHeadingElement> {
  className?: string
  children?: ReactNode
}

export const AlertTitle = forwardRef<HTMLHeadingElement, AlertTitleProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <h4
        ref={ref}
        className={cn('font-semibold text-fg-primary tracking-wide mb-0.5', className)}
        {...props}
      >
        {children}
      </h4>
    )
  }
)
AlertTitle.displayName = 'AlertTitle'

export interface AlertDescriptionProps extends HTMLAttributes<HTMLParagraphElement> {
  className?: string
  children?: ReactNode
}

export const AlertDescription = forwardRef<HTMLParagraphElement, AlertDescriptionProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <div
        ref={ref as React.Ref<HTMLDivElement>}
        className={cn('text-xs sm:text-sm text-inherit leading-relaxed', className)}
        {...props}
      >
        {children}
      </div>
    )
  }
)
AlertDescription.displayName = 'AlertDescription'

