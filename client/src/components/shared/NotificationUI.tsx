import type { AriaRole, ReactNode } from 'react'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Tone } from '@/lib/variants'
import { Alert } from '@/components/ui'

export type NotificationTone = Tone | 'error'

function defaultRole(tone: NotificationTone): AriaRole {
  return tone === 'error' || tone === 'danger' || tone === 'warning' ? 'alert' : 'status'
}

export function NotificationToast({
  tone,
  message,
  icon,
  action,
  onClose,
  role,
}: Readonly<{
  tone: NotificationTone
  message: ReactNode
  icon?: ReactNode
  action?: ReactNode
  onClose?: () => void
  role?: AriaRole
}>) {
  return (
    <div className="rogym-notification-toast" data-tone={tone} role={role ?? defaultRole(tone)}>
      {icon && <span className="rogym-notification-toast__icon">{icon}</span>}
      <div className="rogym-notification-toast__message">{message}</div>
      {action && <div className="rogym-notification-toast__action">{action}</div>}
      {onClose && (
        <button
          type="button"
          className="rogym-notification-toast__close"
          onClick={onClose}
          aria-label="Close notification"
        >
          <X size={14} />
        </button>
      )}
    </div>
  )
}

export function NotificationAlert({
  tone,
  message,
  title,
  action,
  role,
}: Readonly<{
  tone: NotificationTone
  message: ReactNode
  title?: ReactNode
  action?: ReactNode
  role?: AriaRole
}>) {
  const effectiveTone: Tone = tone === 'error' ? 'danger' : tone
  return (
    <Alert
      tone={effectiveTone}
      role={role ?? defaultRole(tone)}
      className="rogym-notification-alert"
      data-tone={tone}
      action={action}
      title={title}
      description={message}
    />
  )
}

export function NotificationPanel({
  children,
  titleId,
  className,
}: Readonly<{
  children: ReactNode
  titleId?: string
  className?: string
}>) {
  return (
    <section
      className={cn('rogym-notification-panel', className)}
      aria-labelledby={titleId}
    >
      {children}
    </section>
  )
}
