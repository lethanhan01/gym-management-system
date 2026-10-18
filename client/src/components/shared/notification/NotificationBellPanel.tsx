import type { RefObject } from 'react'
import { CheckCheck, Loader2 } from 'lucide-react'
import { NotificationPanel } from '@/components/shared/NotificationUI'
import { translateNotification } from '@/lib/notification-i18n'
import type { NotificationItem } from '@/services/notification.service'
import { relativeTime, type Translate } from './notification-routing'
import { cn } from '@/lib/utils'

export interface NotificationBellPanelProps {
  panelRef: RefObject<HTMLDivElement>
  panelTitleId: string
  unreadCount: number
  notifications: NotificationItem[]
  loading: boolean
  error: boolean
  tr: Translate
  onReadAll: () => void
  onNotificationClick: (item: NotificationItem) => void
}

export function NotificationBellPanel({
  panelRef,
  panelTitleId,
  unreadCount,
  notifications,
  loading,
  error,
  tr,
  onReadAll,
  onNotificationClick,
}: Readonly<NotificationBellPanelProps>) {
  return (
    <div ref={panelRef}>
      <NotificationPanel titleId={panelTitleId}>
        <div className="rogym-notification-panel__header flex shrink-0 items-center justify-between gap-4 border-b border-line-subtle bg-surface-elevated px-4 py-3 max-md:sticky max-md:top-0 max-md:z-1">
          <div className="rogym-notification-panel__header-copy min-w-0">
            <div id={panelTitleId} className="rogym-notification-panel__title text-sm font-semibold text-fg-primary">
              {tr('notification.title')}
            </div>
            <div className="rogym-notification-panel__meta text-xs text-fg-muted">
              {unreadCount > 0 ? tr('notification.unread', { count: unreadCount }) : tr('notification.allRead')}
            </div>
          </div>
          <button
            type="button"
            onClick={onReadAll}
            disabled={unreadCount === 0}
            className="rogym-notification-panel__mark-all inline-flex w-8 h-8 shrink-0 items-center justify-center rounded-lg border-0 bg-transparent text-fg-muted cursor-pointer hover:bg-surface-card-hover hover:text-fg-primary disabled:opacity-40 disabled:cursor-not-allowed"
            aria-label={tr('notification.markAllRead')}
          >
            <CheckCheck size={16} />
          </button>
        </div>

        <div className="rogym-notification-panel__list max-h-[420px] overflow-y-auto py-1 max-md:max-h-none max-md:flex-1 max-md:overscroll-contain">
          {loading && (
            <div className="rogym-notification-panel__state flex items-center justify-center gap-2 py-8 px-4 text-center text-sm text-fg-muted">
              <Loader2 size={16} className="animate-spin" />
              {tr('notification.loading')}
            </div>
          )}

          {!loading && error && (
            <div className="rogym-notification-panel__state is-error flex items-center justify-center gap-2 py-8 px-4 text-center text-sm text-status-danger-fg">
              {tr('notification.loadError')}
            </div>
          )}

          {!loading && !error && notifications.length === 0 && (
            <div className="rogym-notification-panel__state flex items-center justify-center gap-2 py-8 px-4 text-center text-sm text-fg-muted">
              {tr('notification.empty')}
            </div>
          )}

          {!loading &&
            !error &&
            notifications.map((item) => {
              const notificationText = translateNotification(item, tr)
              return (
                <button
                  key={item.notificationId}
                  type="button"
                  onClick={() => onNotificationClick(item)}
                  className={cn(
                    'rogym-notification-panel__item block w-full min-h-[56px] border-b border-line-subtle last:border-b-0 bg-transparent text-left px-4 py-3 cursor-pointer transition-colors duration-150 hover:bg-surface-card-hover',
                    item.unread && 'is-unread bg-status-success-bg'
                  )}
                >
                  <div className="rogym-notification-panel__item-layout flex items-start gap-3">
                    <span
                      className={cn(
                        'rogym-notification-panel__dot w-2 h-2 shrink-0 mt-1 rounded-full',
                        item.unread ? 'is-unread bg-action-primary' : 'bg-line-strong'
                      )}
                    />
                    <span className="rogym-notification-panel__item-copy min-w-0">
                      <span className="rogym-notification-panel__item-title block text-sm font-semibold text-fg-primary truncate max-md:overflow-visible max-md:whitespace-normal max-md:break-words">
                        {notificationText.title}
                      </span>
                      <span className="rogym-notification-panel__item-message block mt-1 text-xs text-fg-muted line-clamp-2 max-md:break-words">
                        {notificationText.message}
                      </span>
                      <span className="rogym-notification-panel__item-time block mt-1 text-[11px] text-fg-subtle">
                        {relativeTime(item.createdAt, tr)}
                      </span>
                    </span>
                  </div>
                </button>
              )
            })}
        </div>
      </NotificationPanel>
    </div>
  )
}
