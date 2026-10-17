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
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'
import { type Tone, type Emphasis } from '@/lib/variants'
import { toneClasses } from '@/lib/tone-styles'

export type AlertTone = Tone
export type AlertEmphasis = Emphasis

export const alertVariants = cva(
  'relative flex items-start gap-3 rounded-xl border p-3.5 sm:p-4 text-sm transition-all',
  {
    variants: {
      tone: {
        success: '',
        warning: '',
        danger: '',
        info: '',
        neutral: '',
        accent: '',
      },
      emphasis: {
        solid: '',
        subtle: '',
        outline: '',
      },
    },
    defaultVariants: {
      tone: 'info',
      emphasis: 'subtle',
    },
  }
)

export type AlertVariantProps = VariantProps<typeof alertVariants>

export interface AlertProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  tone?: Tone
  emphasis?: Emphasis
  title?: ReactNode
  description?: ReactNode
  icon?: ReactNode
  action?: ReactNode
  onClose?: () => void
  closeAriaLabel?: string
  className?: string
  children?: ReactNode
}

const DEFAULT_ICONS: Record<Tone, ReactNode> = {
  danger: <AlertCircle size={18} className="shrink-0" />,
  warning: <AlertTriangle size={18} className="shrink-0" />,
  info: <Info size={18} className="shrink-0" />,
  success: <CheckCircle2 size={18} className="shrink-0" />,
  neutral: <Info size={18} className="shrink-0" />,
  accent: <Info size={18} className="shrink-0" />,
}

export const Alert = forwardRef<HTMLDivElement, AlertProps>(
  (
    {
      tone = 'info',
      emphasis = 'subtle',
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
    const isAlertRole = tone === 'danger' || tone === 'warning'
    const effectiveRole = role ?? (isAlertRole ? 'alert' : 'status')
    const ariaLive = isAlertRole ? 'assertive' : 'polite'

    return (
      <div
        ref={ref}
        role={effectiveRole}
        aria-live={ariaLive}
        className={cn(
          alertVariants({ tone, emphasis }),
          toneClasses(tone, emphasis),
          className
        )}
        {...props}
      >
        {renderedIcon && (
          <span className="shrink-0 mt-0.5 text-inherit" aria-hidden="true">
            {renderedIcon}
          </span>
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
            className="shrink-0 p-1 -m-1 rounded-lg opacity-70 hover:opacity-100 hover:bg-black/10 dark:hover:bg-white/10 transition-all focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-current"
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
        className={cn('font-semibold tracking-wide mb-0.5 text-inherit', className)}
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
        className={cn('text-xs sm:text-sm leading-relaxed text-inherit opacity-90', className)}
        {...props}
      >
        {children}
      </div>
    )
  }
)
AlertDescription.displayName = 'AlertDescription'
