import { forwardRef, type TextareaHTMLAttributes } from 'react'
import { useFormField } from './form-field-context'
import { getTextareaClasses } from './textarea-utils'

export { textareaVariants, getTextareaClasses } from './textarea-utils'

export interface BaseTextareaProps {
  error?: boolean | string
  fullWidth?: boolean
  mobileFull?: boolean
}

export interface TextareaProps
  extends TextareaHTMLAttributes<HTMLTextAreaElement>,
    BaseTextareaProps {}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      id,
      className,
      error,
      disabled,
      fullWidth = true,
      mobileFull,
      rows = 3,
      'aria-describedby': ariaDescribedBy,
      'aria-invalid': ariaInvalidProp,
      ...props
    },
    ref
  ) => {
    const formField = useFormField()
    const resolvedId = id ?? formField?.id
    const resolvedDisabled = disabled ?? formField?.disabled ?? false
    const resolvedRequired = props.required ?? formField?.required
    const resolvedError = error ?? formField?.error
    const hasError = Boolean(resolvedError)

    const resolvedDescribedBy = [
      ariaDescribedBy,
      formField?.hasError ? formField.errorId : formField?.hintId,
    ]
      .filter(Boolean)
      .join(' ') || undefined

    return (
      <textarea
        ref={ref}
        id={resolvedId}
        rows={rows}
        disabled={resolvedDisabled}
        required={resolvedRequired}
        aria-invalid={ariaInvalidProp ?? hasError}
        aria-describedby={resolvedDescribedBy}
        className={getTextareaClasses({
          hasError,
          fullWidth,
          mobileFull,
          disabled: resolvedDisabled,
          className,
        })}
        {...props}
      />
    )
  }
)
Textarea.displayName = 'Textarea'
