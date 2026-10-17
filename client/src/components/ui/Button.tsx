import {
  type ButtonHTMLAttributes,
  type AnchorHTMLAttributes,
  type ReactNode,
  forwardRef,
} from 'react'
import { Link, type LinkProps } from 'react-router-dom'
import { cn } from '@/lib/utils'
import {
  type BaseButtonProps,
  getButtonClasses,
  getSpinnerClass,
} from './button-utils'

export type {
  ButtonVariant,
  ButtonSize,
  ModernButtonVariant,
  ModernButtonSize,
  BaseButtonProps,
  ButtonVariantsProps,
} from './button-utils'
export { buttonVariants, normalizeButtonVariant, normalizeButtonSize, getButtonClasses } from './button-utils'

interface ButtonContentProps extends BaseButtonProps {
  children?: ReactNode
}

export function ButtonContent({
  size = 'md',
  leftIcon,
  rightIcon,
  loading,
  loadingText,
  responsiveIconOnly,
  truncate,
  children,
}: Readonly<ButtonContentProps>) {
  const effectiveContent = loading && loadingText ? loadingText : children
  const spinnerClass = getSpinnerClass(size)

  if (loading) {
    return (
      <>
        <span
          className={cn(
            'inline-block animate-spin rounded-full border-current border-t-transparent shrink-0',
            spinnerClass
          )}
          aria-hidden="true"
        />
        {effectiveContent && (
          <span
            className={cn(
              'inline-flex items-center justify-center min-w-0',
              truncate && 'truncate',
              responsiveIconOnly && 'hidden sm:inline-flex'
            )}
          >
            {effectiveContent}
          </span>
        )}
      </>
    )
  }

  return (
    <>
      {leftIcon && (
        <span className="inline-flex shrink-0 items-center justify-center" aria-hidden="true">
          {leftIcon}
        </span>
      )}
      {children && (
        <span
          className={cn(
            'inline-flex items-center justify-center gap-1.5 min-w-0 max-w-full text-center',
            truncate && 'truncate',
            responsiveIconOnly && leftIcon && 'hidden sm:inline-flex'
          )}
        >
          {children}
        </span>
      )}
      {rightIcon && (
        <span
          className={cn(
            'inline-flex shrink-0 items-center justify-center',
            responsiveIconOnly && 'hidden sm:inline-flex'
          )}
          aria-hidden="true"
        >
          {rightIcon}
        </span>
      )}
    </>
  )
}

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    BaseButtonProps {}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      tone,
      size = 'md',
      iconSize,
      leftIcon,
      rightIcon,
      loading = false,
      loadingText,
      fullWidth,
      wide,
      mobileFull,
      responsiveIconOnly,
      truncate,
      className,
      children,
      disabled,
      type,
      'data-no-sweep': dataNoSweepProp,
      ...props
    },
    ref
  ) => {
    const isActuallyDisabled = disabled || loading
    const isLinkOrPlain = variant === 'plain' || variant === 'link' || variant === 'text' || variant === 'text-accent' || variant === 'text-muted' || variant === 'nav-link'
    const resolvedDataNoSweep = isLinkOrPlain ? '' : dataNoSweepProp

    return (
      <button
        ref={ref}
        type={type ?? 'button'}
        disabled={isActuallyDisabled}
        aria-busy={loading ? 'true' : undefined}
        aria-disabled={isActuallyDisabled ? 'true' : undefined}
        data-no-sweep={resolvedDataNoSweep}
        className={getButtonClasses({
          variant,
          tone,
          size,
          iconSize,
          fullWidth,
          wide,
          mobileFull,
          truncate,
          className,
        })}
        {...props}
      >
        <ButtonContent
          size={size}
          leftIcon={leftIcon}
          rightIcon={rightIcon}
          loading={loading}
          loadingText={loadingText}
          responsiveIconOnly={responsiveIconOnly}
          truncate={truncate}
        >
          {children}
        </ButtonContent>
      </button>
    )
  }
)
Button.displayName = 'Button'

export interface ButtonLinkProps extends LinkProps, BaseButtonProps {
  disabled?: boolean
}

export const ButtonLink = forwardRef<HTMLAnchorElement, ButtonLinkProps>(
  (
    {
      variant = 'primary',
      tone,
      size = 'md',
      iconSize,
      leftIcon,
      rightIcon,
      loading = false,
      loadingText,
      fullWidth,
      wide,
      mobileFull,
      responsiveIconOnly,
      truncate,
      className,
      children,
      disabled,
      to,
      tabIndex,
      onClick,
      ...props
    },
    ref
  ) => {
    const isActuallyDisabled = disabled || loading

    return (
      <Link
        ref={ref}
        to={isActuallyDisabled ? '#' : to}
        tabIndex={isActuallyDisabled ? -1 : tabIndex}
        aria-busy={loading ? 'true' : undefined}
        aria-disabled={isActuallyDisabled ? 'true' : undefined}
        onClick={(e) => {
          if (isActuallyDisabled) {
            e.preventDefault()
            e.stopPropagation()
            return
          }
          onClick?.(e)
        }}
        className={cn(
          getButtonClasses({
            variant,
            tone,
            size,
            iconSize,
            fullWidth,
            wide,
            mobileFull,
            truncate,
            className,
          }),
          isActuallyDisabled && 'pointer-events-none opacity-50 cursor-not-allowed'
        )}
        {...props}
      >
        <ButtonContent
          size={size}
          leftIcon={leftIcon}
          rightIcon={rightIcon}
          loading={loading}
          loadingText={loadingText}
          responsiveIconOnly={responsiveIconOnly}
          truncate={truncate}
        >
          {children}
        </ButtonContent>
      </Link>
    )
  }
)
ButtonLink.displayName = 'ButtonLink'

export interface ButtonAnchorProps
  extends AnchorHTMLAttributes<HTMLAnchorElement>,
    BaseButtonProps {
  disabled?: boolean
}

export const ButtonAnchor = forwardRef<HTMLAnchorElement, ButtonAnchorProps>(
  (
    {
      variant = 'primary',
      tone,
      size = 'md',
      iconSize,
      leftIcon,
      rightIcon,
      loading = false,
      loadingText,
      fullWidth,
      wide,
      mobileFull,
      responsiveIconOnly,
      truncate,
      className,
      children,
      disabled,
      href,
      tabIndex,
      onClick,
      ...props
    },
    ref
  ) => {
    const isActuallyDisabled = disabled || loading

    return (
      <a
        ref={ref}
        href={isActuallyDisabled ? undefined : href}
        tabIndex={isActuallyDisabled ? -1 : tabIndex}
        aria-busy={loading ? 'true' : undefined}
        aria-disabled={isActuallyDisabled ? 'true' : undefined}
        onClick={(e) => {
          if (isActuallyDisabled) {
            e.preventDefault()
            e.stopPropagation()
            return
          }
          onClick?.(e)
        }}
        className={cn(
          getButtonClasses({
            variant,
            tone,
            size,
            iconSize,
            fullWidth,
            wide,
            mobileFull,
            truncate,
            className,
          }),
          isActuallyDisabled && 'pointer-events-none opacity-50 cursor-not-allowed'
        )}
        {...props}
      >
        <ButtonContent
          size={size}
          leftIcon={leftIcon}
          rightIcon={rightIcon}
          loading={loading}
          loadingText={loadingText}
          responsiveIconOnly={responsiveIconOnly}
          truncate={truncate}
        >
          {children}
        </ButtonContent>
      </a>
    )
  }
)
ButtonAnchor.displayName = 'ButtonAnchor'
