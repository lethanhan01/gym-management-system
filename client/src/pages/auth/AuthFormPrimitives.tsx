import { useId, useState } from 'react'
import type { LucideIcon } from 'lucide-react'
import { Eye, EyeOff } from 'lucide-react'
import { Button, ButtonLink } from '@/components/ui/actions'
import { FormField, Input } from '@/components/ui/forms'

/* ── Pill sweep — primary (green) ── */
export function BtnPrimary({
  children,
  type = 'button',
  onClick,
  disabled,
  className = ''
}: Readonly<{
  children: React.ReactNode
  type?: 'button' | 'submit'
  onClick?: () => void
  disabled?: boolean
  className?: string
}>) {
  return (
    <Button
      type={type}
      onClick={onClick}
      disabled={disabled}
      variant="primary"
      size="wide"
      className={className}
    >
      <span className="flex items-center justify-center gap-2">{children}</span>
    </Button>
  )
}

/* ── Pill sweep — outline white ── */
export function BtnOutlineWhite({
  children,
  type = 'button',
  onClick,
  disabled,
}: Readonly<{
  children: React.ReactNode
  type?: 'button' | 'submit'
  onClick?: () => void
  disabled?: boolean
}>) {
  return (
    <Button
      type={type}
      onClick={onClick}
      disabled={disabled}
      variant="outline-white"
      size="wide"
    >
      <span className="flex items-center justify-center gap-2">{children}</span>
    </Button>
  )
}

/* ── Text link with sliding underline ── */
export function TextLink({
  children,
  onClick,
  to,
}: Readonly<{
  children: React.ReactNode
  onClick?: () => void
  to?: string
}>) {
  if (to) {
    return (
      <ButtonLink to={to} variant="link" tone="accent" size="sm" className="font-semibold text-fg-primary no-underline hover:text-action-accent">
        {children}
      </ButtonLink>
    )
  }
  return (
    <Button type="button" variant="link" tone="accent" size="sm" onClick={onClick} className="font-semibold text-fg-primary no-underline hover:text-action-accent">
      {children}
    </Button>
  )
}

/* ── Muted text link ── */
export function MutedLink({
  children,
  onClick,
  to,
}: Readonly<{
  children: React.ReactNode
  onClick?: () => void
  to?: string
}>) {
  if (to) {
    return (
      <ButtonLink
        to={to}
        variant="link"
        size="sm"
        className="font-medium text-fg-muted no-underline hover:text-fg-primary"
      >
        {children}
      </ButtonLink>
    )
  }
  return (
    <Button
      type="button"
      variant="link"
      size="sm"
      onClick={onClick}
      className="font-medium text-fg-muted no-underline hover:text-fg-primary"
    >
      {children}
    </Button>
  )
}

/* ── Password toggle field wrapper ── */
export function PasswordField({
  label,
  placeholder,
  value,
  onChange,
  icon: Icon,
  autoComplete,
  name,
}: Readonly<{
  label: string
  placeholder?: string
  value: string
  onChange: (v: string) => void
  icon?: LucideIcon
  autoComplete?: string
  name?: string
}>) {
  const [show, setShow] = useState(false)
  return (
    <Field
      label={label}
      type={show ? 'text' : 'password'}
      placeholder={placeholder ?? '••••••••'}
      value={value}
      onChange={onChange}
      icon={Icon}
      autoComplete={autoComplete}
      name={name}
      right={
        <Button
          type="button"
          variant="plain"
          onClick={() => setShow((s) => !s)}
          className="bg-transparent border-0 text-fg-disabled cursor-pointer p-0 hover:text-fg-primary transition-colors"
          aria-label={show ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
        >
          {show ? <EyeOff size={15} strokeWidth={2} /> : <Eye size={15} strokeWidth={2} />}
        </Button>
      }
    />
  )
}

/* ── Input field ── */
export function Field({
  label,
  type = 'text',
  placeholder,
  value,
  onChange,
  icon: Icon,
  right,
  autoComplete,
  name,
}: Readonly<{
  label: string
  type?: string
  placeholder?: string
  value: string
  onChange: (v: string) => void
  icon?: LucideIcon
  right?: React.ReactNode
  autoComplete?: string
  name?: string
}>) {
  const fieldId = useId()
  return (
    <FormField label={label} htmlFor={fieldId} fullWidth>
      <Input
        id={fieldId}
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete={autoComplete}
        name={name}
        leftIcon={Icon ? <Icon size={15} strokeWidth={2} /> : undefined}
        rightIcon={right}
      />
    </FormField>
  )
}

/* ── Error message ── */
export function ErrorMsg({ message }: Readonly<{ message: string }>) {
  return <p className="text-xs text-status-danger-fg text-center">{message}</p>
}

/* ── Divider ── */
export function Divider({ label }: Readonly<{ label: string }>) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex-1 h-px bg-line-subtle" />
      <span className="text-xs text-fg-muted">{label}</span>
      <div className="flex-1 h-px bg-line-subtle" />
    </div>
  )
}
