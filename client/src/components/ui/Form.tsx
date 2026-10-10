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

        // Chỉ ngăn chặn hành vi submit ngầm ngoài ý muốn trên các ô input văn bản đơn lẻ
        // Bảo toàn hành vi phím Enter tiêu chuẩn cho <textarea>, <button> (mọi loại), checkbox, radio và custom controls
        if (tagName === 'INPUT') {
          const inputType = (target as HTMLInputElement).type?.toLowerCase()
          const isNonSubmittingInput = [
            'button',
            'submit',
            'reset',
            'checkbox',
            'radio',
            'file',
            'image',
          ].includes(inputType)

          if (!isNonSubmittingInput && !e.defaultPrevented) {
            e.preventDefault()
          }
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
