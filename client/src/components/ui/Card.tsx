import {
  forwardRef,
  type ElementType,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'

export type CardVariant =
  | 'default'
  | 'compact'
  | 'interactive'
  | 'glass'
  | 'bordered'
  | 'elevated'
  | 'accent'
  | 'warning'
  | 'danger'

export type CardPadding = 'none' | 'xs' | 'sm' | 'md' | 'lg'
export type CardSemanticTag = 'div' | 'article' | 'section' | 'li' | 'aside'

const VARIANT_CLASSES: Record<CardVariant, string> = {
  default:
    'rogym-card rounded-2xl md:rounded-[24px] border border-line-accent-subtle bg-surface-card shadow-md transition-all duration-200',
  compact:
    'rogym-card rogym-card--compact rounded-xl md:rounded-2xl border border-line-accent-subtle bg-surface-card shadow-xs transition-all duration-200',
  interactive:
    'rogym-card rogym-card--compact rounded-xl md:rounded-2xl border border-line-accent-subtle bg-surface-card shadow-xs transition-all duration-200 hover:-translate-y-1 hover:border-line-accent-hover hover:bg-surface-card-hover hover:shadow-card active:scale-[0.99] cursor-pointer touch-manipulation group',
  glass:
    'rounded-2xl md:rounded-[24px] border border-line-subtle bg-surface-overlay shadow-glass backdrop-blur-xl transition-all duration-200',
  bordered:
    'rounded-2xl md:rounded-[24px] border-2 border-line-accent-subtle bg-surface-card shadow-md transition-all duration-200',
  elevated:
    'rounded-2xl md:rounded-[24px] border border-line-subtle bg-surface-card shadow-2xl transition-all duration-200',
  accent:
    'rounded-2xl md:rounded-[24px] border border-action-accent/40 bg-action-accent/[0.04] shadow-[0_0_24px_rgba(66,224,158,0.12)] transition-all duration-200',
  warning:
    'rounded-2xl md:rounded-[24px] border border-status-warning-border bg-status-warning-bg shadow-xs transition-all duration-200',
  danger:
    'rounded-2xl md:rounded-[24px] border border-status-danger-border bg-status-danger-bg shadow-xs transition-all duration-200',
}

const PADDING_CLASSES: Record<CardPadding, string> = {
  none: 'p-0',
  xs: 'p-2.5 sm:p-3',
  sm: 'p-3.5 sm:p-4 md:p-5',
  md: 'p-4 sm:p-5 md:p-6',
  lg: 'p-5 sm:p-6 md:p-8',
}

export interface CardProps extends HTMLAttributes<HTMLElement> {
  variant?: CardVariant
  padding?: CardPadding
  as?: CardSemanticTag
  to?: string
  href?: string
  selected?: boolean
  disabled?: boolean
  loading?: boolean
  children?: ReactNode
}

function resolveTabIndex(
  disabled?: boolean,
  tabIndex?: number,
  isClickable?: boolean
): number | undefined {
  if (disabled) return -1
  if (tabIndex !== undefined) return tabIndex
  return isClickable ? 0 : undefined
}

export const Card = forwardRef<HTMLElement, CardProps>(
  (
    {
      className,
      variant = 'default',
      padding = 'md',
      as = 'div',
      to,
      href,
      selected,
      disabled,
      loading,
      children,
      onClick,
      onKeyDown,
      tabIndex,
      role,
      ...props
    },
    ref
  ) => {
    const isClickable = Boolean(onClick || to || href || variant === 'interactive')
    const effectiveRole = role ?? (isClickable && as !== 'article' && as !== 'section' ? 'button' : undefined)
    const effectiveTabIndex = resolveTabIndex(disabled, tabIndex, isClickable)

    const baseClasses = cn(
      'relative overflow-hidden text-fg-primary',
      VARIANT_CLASSES[variant],
      PADDING_CLASSES[padding],
      selected && 'border-action-accent ring-1 ring-action-accent/30',
      disabled && 'opacity-50 pointer-events-none cursor-not-allowed',
      loading && 'pointer-events-none',
      isClickable &&
        'focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-action-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface-base',
      className
    )

    const handleKeyDown = (e: KeyboardEvent<HTMLElement>) => {
      if (onKeyDown) {
        onKeyDown(e)
        return
      }
      if (onClick && !disabled && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault()
        onClick(e as unknown as React.MouseEvent<HTMLElement>)
      }
    }

    if (to && !disabled) {
      return (
        <Link
          to={to}
          ref={ref as React.Ref<HTMLAnchorElement>}
          className={baseClasses}
          aria-disabled={disabled}
          aria-busy={loading}
          {...(props as HTMLAttributes<HTMLAnchorElement>)}
        >
          {children}
        </Link>
      )
    }

    if (href && !disabled) {
      return (
        <a
          href={href}
          ref={ref as React.Ref<HTMLAnchorElement>}
          className={baseClasses}
          aria-disabled={disabled}
          aria-busy={loading}
          {...(props as HTMLAttributes<HTMLAnchorElement>)}
        >
          {children}
        </a>
      )
    }

    const Component = as as ElementType

    return (
      <Component
        ref={ref}
        className={baseClasses}
        role={effectiveRole}
        tabIndex={effectiveTabIndex}
        onClick={disabled ? undefined : onClick}
        onKeyDown={handleKeyDown}
        aria-disabled={disabled}
        aria-selected={selected}
        aria-busy={loading}
        {...props}
      >
        {children}
      </Component>
    )
  }
)
Card.displayName = 'Card'

/* ── Card Header ─────────────────────────────────────────────── */

export interface CardHeaderProps extends HTMLAttributes<HTMLDivElement> {
  eyebrow?: ReactNode
  icon?: ReactNode
  actions?: ReactNode
  responsive?: boolean
}

function getHeaderLayoutClasses(responsive: boolean, hasActions: boolean): string {
  if (responsive) {
    return 'flex-col sm:flex-row sm:items-start sm:justify-between'
  }
  return hasActions ? 'flex-row items-start justify-between' : 'flex-col'
}

export function CardHeader({
  eyebrow,
  icon,
  actions,
  responsive = true,
  className,
  children,
  ...props
}: Readonly<CardHeaderProps>) {
  return (
    <div
      className={cn(
        'flex gap-3',
        getHeaderLayoutClasses(responsive, Boolean(actions)),
        className
      )}
      {...props}
    >
      <div className="flex items-start gap-3 min-w-0 flex-1">
        {icon && (
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-action-accent/15 text-action-accent"
            aria-hidden="true"
          >
            {icon}
          </div>
        )}
        <div className="space-y-1 min-w-0 flex-1">
          {eyebrow && (
            <div className="text-xs font-semibold uppercase tracking-wider text-action-accent">
              {eyebrow}
            </div>
          )}
          {children}
        </div>
      </div>
      {actions && (
        <div className="flex shrink-0 items-center gap-2 self-start sm:self-auto">
          {actions}
        </div>
      )}
    </div>
  )
}

/* ── Card Title ──────────────────────────────────────────────── */

export type CardTitleSize = 'sm' | 'md' | 'lg' | 'xl'
export type CardHeadingTag = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'div' | 'span' | 'p'

export interface CardTitleProps extends HTMLAttributes<HTMLHeadingElement> {
  as?: CardHeadingTag
  size?: CardTitleSize
  truncate?: boolean
  lineClamp?: 1 | 2 | 3
}

const TITLE_SIZES: Record<CardTitleSize, string> = {
  sm: 'text-sm font-semibold',
  md: 'text-base sm:text-lg font-bold',
  lg: 'text-lg sm:text-xl font-bold',
  xl: 'text-xl sm:text-2xl font-extrabold',
}

export function CardTitle({
  as: Comp = 'h3',
  size = 'md',
  truncate = false,
  lineClamp,
  className,
  children,
  ...props
}: Readonly<CardTitleProps>) {
  return (
    <Comp
      className={cn(
        'tracking-tight text-fg-primary',
        TITLE_SIZES[size],
        truncate && 'truncate',
        lineClamp === 1 && 'line-clamp-1',
        lineClamp === 2 && 'line-clamp-2',
        lineClamp === 3 && 'line-clamp-3',
        className
      )}
      {...props}
    >
      {children}
    </Comp>
  )
}

/* ── Card Description ────────────────────────────────────────── */

export interface CardDescriptionProps extends HTMLAttributes<HTMLParagraphElement> {
  lineClamp?: 1 | 2 | 3
}

export function CardDescription({
  lineClamp,
  className,
  children,
  ...props
}: Readonly<CardDescriptionProps>) {
  return (
    <p
      className={cn(
        'text-sm leading-relaxed text-fg-secondary',
        lineClamp === 1 && 'line-clamp-1',
        lineClamp === 2 && 'line-clamp-2',
        lineClamp === 3 && 'line-clamp-3',
        className
      )}
      {...props}
    >
      {children}
    </p>
  )
}

/* ── Card Media ──────────────────────────────────────────────── */

export type CardAspectRatio = '16/9' | '6/4' | '4/3' | '1/1' | '21/9' | 'auto'

export interface CardMediaProps extends HTMLAttributes<HTMLDivElement> {
  src?: string
  alt?: string
  aspectRatio?: CardAspectRatio
  overlay?: boolean | 'dark' | 'gradient'
  badge?: ReactNode
  action?: ReactNode
  zoomOnHover?: boolean
  objectFit?: 'cover' | 'contain' | 'fill' | 'scale-down' | 'none'
  imageClassName?: string
}

const OBJECT_FIT_CLASSES: Record<'cover' | 'contain' | 'fill' | 'scale-down' | 'none', string> = {
  cover: 'object-cover',
  contain: 'object-contain',
  fill: 'object-fill',
  'scale-down': 'object-scale-down',
  none: 'object-none',
}

const ASPECT_CLASSES: Record<CardAspectRatio, string> = {
  '16/9': 'aspect-[16/9]',
  '6/4': 'aspect-[6/4]',
  '4/3': 'aspect-[4/3]',
  '1/1': 'aspect-square',
  '21/9': 'aspect-[21/9]',
  auto: 'aspect-auto',
}

function renderCardMediaOverlay(overlay?: boolean | 'dark' | 'gradient') {
  if (overlay === true || overlay === 'dark') {
    return <div className="absolute inset-0 bg-surface-overlay/70" />
  }
  if (overlay === 'gradient') {
    return (
      <div className="absolute inset-0 bg-gradient-to-t from-surface-base/80 via-surface-base/20 to-transparent" />
    )
  }
  return null
}

export function CardMedia({
  src,
  alt = '',
  aspectRatio = '6/4',
  overlay = false,
  badge,
  action,
  zoomOnHover = true,
  objectFit = 'cover',
  imageClassName,
  className,
  children,
  ...props
}: Readonly<CardMediaProps>) {
  return (
    <div
      className={cn(
        'relative overflow-hidden bg-surface-sunken border-b border-line-subtle',
        ASPECT_CLASSES[aspectRatio],
        className
      )}
      {...props}
    >
      {src ? (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          className={cn(
            'h-full w-full',
            OBJECT_FIT_CLASSES[objectFit],
            zoomOnHover && 'transition-transform duration-300 group-hover:scale-105',
            imageClassName
          )}
        />
      ) : (
        children
      )}

      {renderCardMediaOverlay(overlay)}

      {badge && (
        <div className="absolute left-3 top-3 z-10">
          {badge}
        </div>
      )}

      {action && (
        <div className="absolute right-3 top-3 z-10">
          {action}
        </div>
      )}
    </div>
  )
}

/* ── Card Content ────────────────────────────────────────────── */

export interface CardContentProps extends HTMLAttributes<HTMLDivElement> {
  noPaddingTop?: boolean
  spacing?: 'none' | 'sm' | 'md' | 'lg'
}

const SPACING_CLASSES = {
  none: '',
  sm: 'space-y-2',
  md: 'space-y-4',
  lg: 'space-y-6',
}

export function CardContent({
  noPaddingTop = false,
  spacing = 'none',
  className,
  children,
  ...props
}: Readonly<CardContentProps>) {
  return (
    <div
      className={cn(
        !noPaddingTop && 'pt-4',
        SPACING_CLASSES[spacing],
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

/* ── Card Footer ─────────────────────────────────────────────── */

export interface CardFooterProps extends HTMLAttributes<HTMLDivElement> {
  align?: 'start' | 'center' | 'end' | 'between'
  bordered?: boolean
  responsiveStack?: boolean
}

const ALIGN_CLASSES = {
  start: 'justify-start',
  center: 'justify-center',
  end: 'justify-end',
  between: 'justify-between',
}

export function CardFooter({
  align = 'end',
  bordered = true,
  responsiveStack = false,
  className,
  children,
  ...props
}: Readonly<CardFooterProps>) {
  return (
    <div
      className={cn(
        'flex items-center gap-3 pt-4',
        ALIGN_CLASSES[align],
        bordered && 'border-t border-white/5',
        responsiveStack && 'flex-col sm:flex-row',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

/* ── Card Ribbon ─────────────────────────────────────────────── */

export interface CardRibbonProps extends HTMLAttributes<HTMLSpanElement> {
  position?: 'top-left' | 'top-right'
  tone?: 'accent' | 'success' | 'warning' | 'danger' | 'purple' | 'primary'
}

const RIBBON_TONE_CLASSES = {
  accent: 'bg-action-accent text-action-primary-fg font-bold',
  success: 'bg-status-success-solid text-fg-on-solid font-bold',
  warning: 'bg-status-warning-solid text-fg-on-solid font-bold',
  danger: 'bg-status-danger-solid text-fg-on-solid font-bold',
  purple: 'bg-status-accent-solid text-fg-on-solid font-bold',
  primary: 'bg-action-primary text-action-primary-fg font-bold',
}

export function CardRibbon({
  position = 'top-right',
  tone = 'accent',
  className,
  children,
  ...props
}: Readonly<CardRibbonProps>) {
  return (
    <span
      className={cn(
        'absolute z-20 px-3 py-0.5 text-[11px] uppercase tracking-wider shadow-md',
        position === 'top-right'
          ? 'right-0 top-0 rounded-bl-xl'
          : 'left-0 top-0 rounded-br-xl',
        RIBBON_TONE_CLASSES[tone],
        className
      )}
      {...props}
    >
      {children}
    </span>
  )
}

/* ── Card Skeleton ───────────────────────────────────────────── */

export interface CardSkeletonProps extends HTMLAttributes<HTMLDivElement> {
  hasMedia?: boolean
  mediaAspect?: CardAspectRatio
  lines?: number
  hasHeader?: boolean
  hasFooter?: boolean
}

export function CardSkeleton({
  hasMedia = false,
  mediaAspect = '6/4',
  lines = 3,
  hasHeader = true,
  hasFooter = false,
  className,
  ...props
}: Readonly<CardSkeletonProps>) {
  return (
    <div
      className={cn(
        'rogym-card rounded-2xl border border-line-subtle bg-surface-card overflow-hidden animate-pulse',
        className
      )}
      aria-busy="true"
      {...props}
    >
      {hasMedia && (
        <div className={cn('w-full bg-surface-card-hover', ASPECT_CLASSES[mediaAspect])} />
      )}
      <div className="p-5 space-y-4">
        {hasHeader && (
          <div className="space-y-2">
            <div className="h-5 w-2/3 rounded-lg bg-surface-card-hover" />
            <div className="h-3.5 w-1/3 rounded-sm bg-surface-card" />
          </div>
        )}
        <div className="space-y-2 pt-2">
          {Array.from({ length: lines }, (_, idx) => `card-skel-line-${idx + 1}`).map((lineKey, i) => (
            <div
              key={lineKey}
              className={cn(
                'h-3.5 rounded-sm bg-surface-card',
                i === lines - 1 ? 'w-4/5' : 'w-full'
              )}
            />
          ))}
        </div>
        {hasFooter && (
          <div className="flex justify-end gap-2 pt-4 border-t border-line-subtle">
            <div className="h-8 w-20 rounded-lg bg-surface-card-hover" />
          </div>
        )}
      </div>
    </div>
  )
}
