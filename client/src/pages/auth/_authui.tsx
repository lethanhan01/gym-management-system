import { useId, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import type { LucideIcon } from 'lucide-react'
import { ArrowLeft, Eye, EyeOff } from 'lucide-react'
import { Button, ButtonLink } from '@/components/ui/actions'
import { Card, Image } from '@/components/ui/data-display'
import { FormField, Input } from '@/components/ui/forms'

import { cn } from '@/utils/cn'
import gym from '@/assets/gym-bg-optimized.jpg'
import roGymLogo from '@/assets/rogym_logo.svg'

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

/* ── Full-page auth shell (background + logo + glass card) ── */
export function AuthShell({
  children,
  maxWidth = 400,
  backTo = '/',
  backLabel,
}: Readonly<{
  children: React.ReactNode
  maxWidth?: number
  backTo?: string
  backLabel?: string
}>) {
  const { t } = useTranslation('auth')
  const label = backLabel ?? t('login.backHome')
  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-start sm:justify-center relative overflow-hidden bg-surface-base">
      <div className="absolute inset-0">
        <Image
          src={gym}
          alt=""
          fit="cover"
          className="w-full h-full object-center blur-[10px] brightness-[0.28] saturate-[0.55] scale-[1.06]"
          containerClassName="absolute inset-0"
        />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_70%_at_50%_50%,var(--color-action-primary-soft),transparent_70%)]" />
        <div className="absolute inset-0 bg-surface-base/50" />
      </div>

      <Link
        to={backTo}
        className="absolute top-6 left-6 z-20 flex items-center gap-1.5 text-xs font-medium text-fg-secondary hover:text-fg-primary no-underline transition-colors"
      >
        <ArrowLeft size={14} strokeWidth={2} className="shrink-0" />
        <span>{label}</span>
      </Link>

      {/* pt-20 trên mobile để tránh overlap với back button absolute; sm+ căn giữa bình thường */}
      <div
        className={cn(
          'relative z-10 w-full px-4 sm:px-0 pt-20 sm:pt-0 pb-8 sm:pb-0',
          maxWidth > 400 ? 'max-w-[480px]' : 'max-w-[400px]'
        )}
      >
        <div className="flex items-center justify-center gap-3.5 mb-8">
          <Image src={roGymLogo} alt="ROGYM" fit="contain" className="w-16 h-16 drop-shadow-lg" containerClassName="w-16 h-16 shrink-0" />
          <span className="font-heading text-3xl font-black text-fg-primary tracking-[0.15em] drop-shadow-[0_2px_16px_var(--color-action-primary-soft-border)]">ROGYM</span>
        </div>

        {/* Responsive padding trên mobile và sm+ để tránh form bị chật trên màn hình nhỏ */}
        <Card as="section" padding="none" className="rounded-2xl p-5 sm:p-8 backdrop-blur-[28px] bg-surface-card/85 border border-line-subtle shadow-glass">{children}</Card>
      </div>
    </div>
  )
}
