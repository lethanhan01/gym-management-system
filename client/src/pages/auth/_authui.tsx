import { useId, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import type { LucideIcon } from 'lucide-react'
import { ArrowLeft, Eye, EyeOff } from 'lucide-react'
import { Button, ButtonLink } from '@/components/ui/Button'
import gym from '@/assets/gym-bg-optimized.jpg'
import roGymLogo from '@/assets/rogym_logo.svg'

export const G = '#06c384'
export const T = '#42e09e'
export const GD = '#00492f'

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
      <ButtonLink to={to} variant="text" className="rogym-auth-text-link">
        {children}
      </ButtonLink>
    )
  }
  return (
    <Button type="button" variant="text" onClick={onClick} className="rogym-auth-text-link">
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
        variant="text-muted"
        className="rogym-auth-text-link is-muted"
      >
        {children}
      </ButtonLink>
    )
  }
  return (
    <Button
      type="button"
      variant="text-muted"
      onClick={onClick}
      className="rogym-auth-text-link is-muted"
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
          className="rogym-sx-4baf3f03"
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
  const id = useId()
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="rogym-sx-c72a6bf5">
        {label}
      </label>
      <div className="rogym-auth-field relative">
        {Icon && (
          <div className="rogym-auth-field__icon absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none">
            <Icon size={15} strokeWidth={2} />
          </div>
        )}
        <input
          id={id}
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete={autoComplete}
          name={name}
          className={`rogym-auth-field__input w-full rounded-xl py-3 text-sm outline-hidden transition-all duration-200 ${
            Icon ? 'has-icon' : ''
          } ${right ? 'has-action' : ''}`}
        />
        {right && <div className="absolute right-3.5 top-1/2 -translate-y-1/2">{right}</div>}
      </div>
    </div>
  )
}

/* ── Error message ── */
export function ErrorMsg({ message }: Readonly<{ message: string }>) {
  return <p className="rogym-sx-d50aacc0">{message}</p>
}

/* ── Divider ── */
export function Divider({ label }: Readonly<{ label: string }>) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex-1 h-px rogym-sx-0881c59b" />
      <span className="rogym-sx-7d3000c1">{label}</span>
      <div className="flex-1 h-px rogym-sx-0881c59b" />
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
    <div className="min-h-screen w-full flex flex-col items-center justify-start sm:justify-center relative overflow-hidden rogym-sx-7b5fda64">
      <div className="absolute inset-0">
        <img
          src={gym}
          alt=""
          className="absolute w-full h-full object-cover object-center rogym-sx-27af414f"
        />
        <div className="absolute inset-0 rogym-sx-3e33f998" />
        <div className="absolute inset-0 rogym-sx-7bbccc2e" />
      </div>

      <Link
        to={backTo}
        className="rogym-text-link rogym-text-link--muted absolute top-6 left-6 z-20 rogym-sx-aa61ae66"
      >
        <ArrowLeft size={14} strokeWidth={2} className="rogym-sx-c2bafe49" />
        <span>{label}</span>
      </Link>

      {/* pt-20 trên mobile để tránh overlap với back button absolute; sm+ căn giữa bình thường */}
      <div
        className={`rogym-auth-shell__content relative z-10 w-full px-4 sm:px-0 pt-20 sm:pt-0 pb-8 sm:pb-0 ${maxWidth > 400 ? 'is-wide' : ''}`}
      >
        <div className="flex items-center justify-center gap-3.5 mb-8">
          <img src={roGymLogo} alt="ROGYM" className="w-16 h-16 object-contain drop-shadow-lg" />
          <span className="rogym-sx-f326e6e8">ROGYM</span>
        </div>

        {/* p-5 trên mobile, p-8 trên sm+ để tránh form bị chật trên màn hình nhỏ */}
        <div className="rounded-2xl p-5 sm:p-8 rogym-sx-a4968112">{children}</div>
      </div>
    </div>
  )
}
