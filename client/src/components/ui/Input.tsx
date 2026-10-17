import {
  forwardRef,
  type InputHTMLAttributes,
  type ReactNode,
  useState,
} from 'react'
import { Eye, EyeOff, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useFormField } from './form-field-context'
import {
  type InputSize,
  getInputClasses,
} from './input-utils'

export type { InputSize } from './input-utils'
export { inputVariants, normalizeInputSize, getInputClasses } from './input-utils'

export interface BaseInputProps {
  leftIcon?: ReactNode
  leadingIcon?: ReactNode
  rightIcon?: ReactNode
  trailingIcon?: ReactNode
  error?: boolean | string
  inputSize?: InputSize
  size?: InputSize
  showPasswordToggle?: boolean
  clearable?: boolean
  onClear?: () => void
  loading?: boolean
  fullWidth?: boolean
  mobileFull?: boolean
}

export interface InputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'>,
    BaseInputProps {}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      id,
      className,
      type = 'text',
      leftIcon,
      leadingIcon,
      rightIcon,
      trailingIcon,
      error,
      inputSize,
      size: sizeProp,
      showPasswordToggle,
      clearable,
      onClear,
      loading,
      fullWidth = true,
      mobileFull,
      disabled,
      value,
      'aria-describedby': ariaDescribedBy,
      'aria-invalid': ariaInvalidProp,
      ...props
    },
    ref
  ) => {
    const [showPassword, setShowPassword] = useState(false)
    const formField = useFormField()

    const resolvedId = id ?? formField?.id
    const resolvedDisabled = disabled ?? formField?.disabled ?? false
    const resolvedRequired = props.required ?? formField?.required
    const resolvedError = error ?? formField?.error
    const hasError = Boolean(resolvedError)
    const effectiveSize = sizeProp ?? inputSize ?? 'md'

    const resolvedDescribedBy = [
      ariaDescribedBy,
      formField?.hasError ? formField.errorId : formField?.hintId,
    ]
      .filter(Boolean)
      .join(' ') || undefined

    const effectiveLeftIcon = leftIcon ?? leadingIcon
    const effectiveRightIcon = rightIcon ?? trailingIcon
    const isPasswordType = type === 'password' && showPasswordToggle
    const actualType = isPasswordType
      ? showPassword
        ? 'text'
        : 'password'
      : type
    const hasValue = value !== undefined && value !== ''
    const showClearButton = clearable && hasValue && !resolvedDisabled && !loading
    const hasRightContent =
      effectiveRightIcon || isPasswordType || showClearButton || loading

    return (
      <div
        className={cn(
          'relative flex items-center',
          fullWidth && 'w-full',
          mobileFull && 'w-full sm:w-auto',
          !fullWidth && !mobileFull && 'w-full'
        )}
      >
        {effectiveLeftIcon && (
          <div
            className="pointer-events-none absolute left-3.5 flex items-center justify-center text-fg-dim shrink-0"
            aria-hidden="true"
          >
            {effectiveLeftIcon}
          </div>
        )}

        <input
          ref={ref}
          id={resolvedId}
          type={actualType}
          disabled={resolvedDisabled || loading}
          required={resolvedRequired}
          aria-invalid={ariaInvalidProp ?? hasError}
          aria-describedby={resolvedDescribedBy}
          aria-busy={loading ? 'true' : undefined}
          value={value}
          className={getInputClasses({
            size: effectiveSize,
            hasLeftIcon: !!effectiveLeftIcon,
            hasRightIcon: !!hasRightContent,
            hasError,
            fullWidth,
            mobileFull,
            disabled: resolvedDisabled || loading,
            className,
          })}
          {...props}
        />

        {loading ? (
          <div
            className="pointer-events-none absolute right-3.5 flex items-center justify-center text-fg-dim shrink-0"
            aria-hidden="true"
          >
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
          </div>
        ) : isPasswordType ? (
          <button
            type="button"
            tabIndex={-1}
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute right-2.5 flex h-8 w-8 items-center justify-center rounded-lg text-fg-dim transition-colors hover:text-fg-primary focus:outline-hidden focus:ring-2 focus:ring-action-accent/50 touch-manipulation"
            aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
          >
            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        ) : showClearButton ? (
          <button
            type="button"
            tabIndex={-1}
            onClick={onClear}
            className="absolute right-2.5 flex h-8 w-8 items-center justify-center rounded-lg text-fg-dim transition-colors hover:text-fg-primary focus:outline-hidden focus:ring-2 focus:ring-action-accent/50 touch-manipulation"
            aria-label="Xóa nội dung"
          >
            <X size={15} />
          </button>
        ) : effectiveRightIcon ? (
          <div
            className="pointer-events-none absolute right-3.5 flex items-center justify-center text-fg-dim shrink-0"
            aria-hidden="true"
          >
            {effectiveRightIcon}
          </div>
        ) : null}
      </div>
    )
  }
)
Input.displayName = 'Input'
