import {
  Children,
  cloneElement,
  forwardRef,
  isValidElement,
  useMemo,
  useState,
  type HTMLAttributes,
  type ReactNode,
} from 'react'
import { User } from 'lucide-react'
import { cn } from '@/lib/utils'

export type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'hero'
export type AvatarShape = 'circle' | 'rounded'
export type AvatarStatus = 'online' | 'offline' | 'busy' | 'away'
export type AvatarTone = 'auto' | 'emerald' | 'teal' | 'sky' | 'purple' | 'amber' | 'rose' | 'neutral'

export interface AvatarProps extends HTMLAttributes<HTMLDivElement> {
  src?: string | null
  alt?: string
  name?: string
  fallback?: ReactNode
  size?: AvatarSize
  shape?: AvatarShape
  status?: AvatarStatus
  tone?: AvatarTone
  border?: boolean
  className?: string
  imageClassName?: string
}

const SIZE_CLASSES: Record<AvatarSize, { container: string; text: string; iconSize: number; statusSize: string }> = {
  xs: { container: 'w-6 h-6', text: 'text-[10px]', iconSize: 12, statusSize: 'w-1.5 h-1.5 ring-1' },
  sm: { container: 'w-8 h-8', text: 'text-xs', iconSize: 15, statusSize: 'w-2 h-2 ring-1' },
  md: { container: 'w-10 h-10', text: 'text-sm font-semibold', iconSize: 18, statusSize: 'w-2.5 h-2.5 ring-2' },
  lg: { container: 'w-12 h-12', text: 'text-base font-semibold', iconSize: 22, statusSize: 'w-3 h-3 ring-2' },
  xl: { container: 'w-16 h-16', text: 'text-lg font-bold', iconSize: 28, statusSize: 'w-3.5 h-3.5 ring-2' },
  '2xl': { container: 'w-20 h-20', text: 'text-xl font-bold', iconSize: 36, statusSize: 'w-4 h-4 ring-2' },
  hero: { container: 'w-24 h-24', text: 'text-2xl font-black', iconSize: 44, statusSize: 'w-5 h-5 ring-2' },
}

const STATUS_COLORS: Record<AvatarStatus, string> = {
  online: 'bg-status-success-solid',
  busy: 'bg-status-danger-solid',
  away: 'bg-status-warning-solid',
  offline: 'bg-fg-muted',
}

const TONE_CLASSES: Record<Exclude<AvatarTone, 'auto'>, string> = {
  emerald: 'bg-status-success-bg text-status-success-fg border-status-success-border',
  teal: 'bg-action-accent-soft text-action-accent border-line-accent-subtle',
  sky: 'bg-status-info-bg text-status-info-fg border-status-info-border',
  purple: 'bg-status-accent-bg text-status-accent-fg border-status-accent-border',
  amber: 'bg-status-warning-bg text-status-warning-fg border-status-warning-border',
  rose: 'bg-status-danger-bg text-status-danger-fg border-status-danger-border',
  neutral: 'bg-surface-sunken text-fg-secondary border-line-subtle',
}

const AUTO_TONES: Exclude<AvatarTone, 'auto'>[] = ['teal', 'emerald', 'sky', 'purple', 'amber', 'rose']

function getInitials(name?: string): string {
  if (!name) return ''
  const parts = name.trim().split(/\s+/)
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase()
  }
  return (parts[0][0] + (parts.at(-1)?.[0] ?? '')).toUpperCase()
}

interface RenderAvatarContentOptions {
  hasImage: boolean
  src?: string | null
  alt?: string
  name?: string
  roundedClass: string
  imageClassName?: string
  setImageError: (err: boolean) => void
  fallback?: ReactNode
  initials: string
  sizeCfg: (typeof SIZE_CLASSES)[AvatarSize]
}

function renderAvatarContent({
  hasImage,
  src,
  alt,
  name,
  roundedClass,
  imageClassName,
  setImageError,
  fallback,
  initials,
  sizeCfg,
}: Readonly<RenderAvatarContentOptions>): ReactNode {
  if (hasImage && src) {
    return (
      <img
        src={src}
        alt={alt || name || 'Avatar'}
        onError={() => setImageError(true)}
        className={cn('h-full w-full object-cover', roundedClass, imageClassName)}
      />
    )
  }

  if (fallback && typeof fallback !== 'string') {
    return fallback
  }

  if (initials) {
    return <span className={cn('tracking-wider', sizeCfg.text)}>{initials}</span>
  }

  return <User size={sizeCfg.iconSize} className="opacity-70" />
}

function hashTone(name?: string): Exclude<AvatarTone, 'auto'> {
  if (!name) return 'teal'
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    hash = (name.codePointAt(i) ?? 0) + ((hash << 5) - hash)
  }
  const index = Math.abs(hash) % AUTO_TONES.length
  return AUTO_TONES[index]
}

export const Avatar = forwardRef<HTMLDivElement, AvatarProps>(
  (
    {
      src,
      alt,
      name,
      fallback,
      size = 'md',
      shape = 'circle',
      status,
      tone = 'auto',
      border = true,
      className,
      imageClassName,
      ...props
    },
    ref
  ) => {
    const [imageError, setImageError] = useState(false)
    const hasImage = Boolean(src && !imageError)

    const initials = useMemo(() => {
      if (fallback && typeof fallback === 'string') return fallback
      return getInitials(name)
    }, [fallback, name])

    const resolvedTone = useMemo(() => {
      if (tone !== 'auto') return tone
      return hashTone(name || alt)
    }, [tone, name, alt])

    const sizeCfg = SIZE_CLASSES[size]
    const roundedClass = shape === 'circle' ? 'rounded-full' : 'rounded-2xl'
    const toneClass = TONE_CLASSES[resolvedTone]
    const borderClass = border ? 'border shadow-xs' : ''

    return (
      <div
        ref={ref}
        className={cn(
          'relative inline-flex shrink-0 select-none items-center justify-center overflow-hidden',
          sizeCfg.container,
          roundedClass,
          borderClass,
          toneClass,
          className
        )}
        {...props}
      >
        {renderAvatarContent({
          hasImage,
          src,
          alt,
          name,
          roundedClass,
          imageClassName,
          setImageError,
          fallback,
          initials,
          sizeCfg,
        })}

        {status && (
          <span
            className={cn(
              'absolute bottom-0 right-0 rounded-full ring-3 ring-surface-base',
              sizeCfg.statusSize,
              STATUS_COLORS[status]
            )}
            aria-label={`Status: ${status}`}
          />
        )}
      </div>
    )
  }
)
Avatar.displayName = 'Avatar'

export interface AvatarGroupProps extends HTMLAttributes<HTMLDivElement> {
  max?: number
  size?: AvatarSize
  className?: string
  children?: ReactNode
}

export const AvatarGroup = forwardRef<HTMLDivElement, AvatarGroupProps>(
  ({ max = 4, size = 'md', className, children, ...props }, ref) => {
    const validChildren = Children.toArray(children).filter(isValidElement)
    const visibleAvatars = validChildren.slice(0, max)
    const remainingCount = validChildren.length - max

    const sizeCfg = SIZE_CLASSES[size]

    return (
      <div
        ref={ref}
        className={cn('inline-flex items-center -space-x-2.5', className)}
        {...props}
      >
        {visibleAvatars.map((child, index) => {
          const childProps = (child as React.ReactElement<AvatarProps>).props
          const childKey = child.key ?? childProps?.name ?? childProps?.src ?? childProps?.alt ?? `avatar-${index}`
          return cloneElement(child as React.ReactElement<AvatarProps>, {
            key: childKey,
            size,
            className: cn('ring-2 ring-surface-base', childProps?.className),
          })
        })}

        {remainingCount > 0 && (
          <div
            className={cn(
              'relative inline-flex shrink-0 items-center justify-center rounded-full bg-surface-elevated border border-line-subtle text-fg-primary font-bold ring-2 ring-surface-base',
              sizeCfg.container,
              sizeCfg.text
            )}
          >
            +{remainingCount}
          </div>
        )}
      </div>
    )
  }
)
AvatarGroup.displayName = 'AvatarGroup'

