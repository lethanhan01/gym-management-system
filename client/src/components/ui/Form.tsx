import {
  forwardRef,
  type FormEvent,
  type FormHTMLAttributes,
  type KeyboardEvent,
} from 'react'
import { cn } from '@/lib/utils'

export interface FormProps extends FormHTMLAttributes<HTMLFormElement> {
  /**
   * Ngăn chặn việc submit form ngoài ý muốn khi người dùng nhấn Enter trên các ô input văn bản đơn lẻ.
   * Ngoại lệ: Không ngăn Enter trên <textarea> hoặc khi focus trực tiếp trên nút submit.
   * @default false (tuân thủ hành vi web tiêu chuẩn)
   */
  preventEnterSubmit?: boolean
}

export const Form = forwardRef<HTMLFormElement, FormProps>(
  (
    {
      children,
      className,
      noValidate = true,
      preventEnterSubmit = false,
      role,
      onKeyDown,
      onSubmit,
      ...props
    },
    ref
  ) => {
    // Tự động gán role="form" khi form có tên trợ năng (accessible name qua aria-label hoặc aria-labelledby)
    // theo đúng W3C ARIA Authoring Practices Guide (APG)
    const hasAccessibleName = Boolean(props['aria-label'] || props['aria-labelledby'])
    const resolvedRole = role ?? (hasAccessibleName ? 'form' : undefined)

    const handleKeyDown = (e: KeyboardEvent<HTMLFormElement>) => {
      onKeyDown?.(e)

      if (preventEnterSubmit && e.key === 'Enter') {
        const target = e.target as HTMLElement
        const tagName = target?.tagName?.toUpperCase()
        const isTextarea = tagName === 'TEXTAREA'
        const isSubmitButton =
          tagName === 'BUTTON' && (target as HTMLButtonElement).type === 'submit'

        if (!isTextarea && !isSubmitButton && !e.defaultPrevented) {
          e.preventDefault()
        }
      }
    }

    const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
      onSubmit?.(e)
    }

    return (
      <form
        ref={ref}
        className={cn(className)}
        noValidate={noValidate}
        role={resolvedRole}
        onKeyDown={handleKeyDown}
        onSubmit={handleSubmit}
        {...props}
      >
        {children}
      </form>
    )
  }
)

Form.displayName = 'Form'
