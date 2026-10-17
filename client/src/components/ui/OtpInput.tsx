import {
  type ClipboardEvent,
  type KeyboardEvent,
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
} from 'react'
import { cn } from '@/lib/utils'

export interface OtpInputProps {
  value: string[]
  onChange: (value: string[]) => void
  length?: number
  disabled?: boolean
  autoFocus?: boolean
  className?: string
  id?: string
}

export interface OtpInputRef {
  focus: (index?: number) => void
  clear: () => void
}

export const OtpInput = forwardRef<OtpInputRef, OtpInputProps>(
  (
    {
      value,
      onChange,
      length = 6,
      disabled = false,
      autoFocus = false,
      className,
      id = 'otp-input',
    },
    ref
  ) => {
    const inputRefs = useRef<(HTMLInputElement | null)[]>([])

    useImperativeHandle(ref, () => ({
      focus: (index = 0) => {
        inputRefs.current[index]?.focus()
      },
      clear: () => {
        onChange(new Array(length).fill(''))
        inputRefs.current[0]?.focus()
      },
    }))

    useEffect(() => {
      if (autoFocus && !disabled) {
        inputRefs.current[0]?.focus()
      }
    }, [autoFocus, disabled])

    const slots = Array.from({ length }, (_, i) => `${id}-slot-${i + 1}`)

    function handleChange(index: number, input: string) {
      if (disabled) return
      const digit = input.replace(/\D/g, '').slice(-1)
      const next = [...value]
      while (next.length < length) next.push('')
      next[index] = digit
      onChange(next)

      if (digit && index < length - 1) {
        inputRefs.current[index + 1]?.focus()
      }
    }

    function handleKeyDown(index: number, event: KeyboardEvent<HTMLInputElement>) {
      if (disabled) return

      if (event.key === 'Backspace') {
        if (value[index]) {
          const next = [...value]
          next[index] = ''
          onChange(next)
        } else if (index > 0) {
          inputRefs.current[index - 1]?.focus()
        }
      } else if (event.key === 'ArrowLeft' && index > 0) {
        event.preventDefault()
        inputRefs.current[index - 1]?.focus()
      } else if (event.key === 'ArrowRight' && index < length - 1) {
        event.preventDefault()
        inputRefs.current[index + 1]?.focus()
      }
    }

    function handlePaste(event: ClipboardEvent<HTMLInputElement>) {
      if (disabled) return
      event.preventDefault()
      const pasted = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, length)
      if (!pasted) return

      const next = new Array(length).fill('')
      for (let i = 0; i < pasted.length; i++) {
        next[i] = pasted[i]
      }
      onChange(next)

      const targetFocusIndex = Math.min(pasted.length, length - 1)
      inputRefs.current[targetFocusIndex]?.focus()
    }

    return (
      <fieldset
        aria-label="One-time password input"
        className={cn('m-0 flex min-w-0 items-center justify-center gap-2.5 border-0 p-0', className)}
      >
        <legend className="sr-only">One-time password input</legend>
        {slots.map((slotKey, index) => {
          const digit = value[index] ?? ''
          return (
            <input
              key={slotKey}
              id={`${id}-${index}`}
              ref={(el) => {
                inputRefs.current[index] = el
              }}
              aria-label={`OTP digit ${index + 1} of ${length}`}
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              autoComplete={index === 0 ? 'one-time-code' : 'off'}
              maxLength={1}
              value={digit}
              disabled={disabled}
              onChange={(e) => handleChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              onPaste={handlePaste}
              onFocus={(e) => e.currentTarget.select()}
              className={cn(
                'h-13 w-11 rounded-xl border-[1.5px] bg-surface-sunken text-center text-lg font-bold text-fg-primary caret-action-accent outline-hidden transition-all duration-150',
                'focus:border-action-accent focus:bg-action-accent-soft focus:ring-2 focus:ring-action-accent/20',
                'disabled:cursor-not-allowed disabled:opacity-50',
                digit ? 'border-line-accent-subtle' : 'border-line-default'
              )}
            />
          )
        })}
      </fieldset>
    )
  }
)

OtpInput.displayName = 'OtpInput'
