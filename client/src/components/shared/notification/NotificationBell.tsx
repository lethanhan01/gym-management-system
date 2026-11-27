import { useId } from 'react'
import { createPortal } from 'react-dom'
import { Bell } from 'lucide-react'
import { Badge } from '@/components/ui/data-display'
import { useNotifications } from '@/hooks/useNotifications'
import { NotificationBellPanel } from './NotificationBellPanel'
import { cn } from '@/utils/cn'

export function NotificationBell() {
  const panelTitleId = useId()
  const {
    open,
    notifications,
    unreadCount,
    loading,
    error,
    isMobile,
    rootRef,
    panelRef,
    countLabel,
    tr,
    handleToggle,
    handleReadAll,
    handleNotificationClick,
  } = useNotifications()

  const panel = (
    <NotificationBellPanel
      panelRef={panelRef}
      panelTitleId={panelTitleId}
      unreadCount={unreadCount}
      notifications={notifications}
      loading={loading}
      error={error}
      tr={tr}
      onReadAll={handleReadAll}
      onNotificationClick={handleNotificationClick}
    />
  )

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={handleToggle}
        className={cn(
          'relative inline-flex h-9 w-9 items-center justify-center rounded-xl border border-line-default bg-surface-elevated text-fg-primary transition-colors hover:border-line-hover hover:text-fg-primary focus-visible:outline-hidden cursor-pointer',
          open && 'text-action-accent border-line-accent-subtle'
        )}
        aria-label={tr('notification.ariaLabel')}
      >
        <Bell size={18} aria-hidden="true" />
        {countLabel && (
          <Badge
            tone="danger"
            emphasis="solid"
            size="sm"
            aria-hidden="true"
            className="absolute -right-1 -top-1 min-w-4 h-4 p-0 px-1 text-[10px] flex items-center justify-center font-bold"
          >
            {countLabel}
          </Badge>
        )}
      </button>

      {open && (isMobile ? createPortal(panel, document.body) : panel)}
    </div>
  )
}
