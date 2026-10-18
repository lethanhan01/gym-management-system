import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useLocation, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Bell } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { translateNotification } from '@/lib/notification-i18n'
import type { NotificationItem } from '@/services/notification.service'
import { useAuthStore } from '@/stores/authStore'
import { showRealtimeNotificationToast } from './notification-toast'
import {
  toNumberId,
  mergeNotifications,
  getNotificationPath,
  type Translate,
} from './notification/notification-routing'
import {
  fetchInitialNotifications,
  fetchUnreadCount,
  pollNewNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
} from './notification/notification-api'
import { NotificationBellPanel } from './notification/NotificationBellPanel'
import { cn } from '@/lib/utils'

const POLL_INTERVAL_MS = 20_000
const TOAST_COOLDOWN_MS = 4_000

export default function NotificationBell() {
  const [open, setOpen] = useState(false)
  const [notifications, setNotifications] = useState<NotificationItem[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [latestId, setLatestId] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(false)
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== 'undefined' && window.matchMedia?.('(max-width: 767px)')?.matches === true
  )

  const rootRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const lastToastTimeRef = useRef<number>(0)
  const openRef = useRef(open)
  openRef.current = open

  const user = useAuthStore((s) => s.user)
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const roles = user?.roles
  const panelTitleId = useId()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { t: tr } = useTranslation('common')

  const countLabel = useMemo(() => {
    if (unreadCount <= 0) return null
    return unreadCount > 99 ? '99+' : String(unreadCount)
  }, [unreadCount])

  useEffect(() => {
    const media = window.matchMedia?.('(max-width: 767px)')
    if (!media) return
    const syncViewport = () => setIsMobile(media.matches)
    syncViewport()
    media.addEventListener('change', syncViewport)
    return () => media.removeEventListener('change', syncViewport)
  }, [])

  useEffect(() => {
    if (!open || isMobile) return
    function handleClickOutside(e: MouseEvent) {
      const target = e.target as Node
      if (
        rootRef.current &&
        !rootRef.current.contains(target) &&
        panelRef.current &&
        !panelRef.current.contains(target)
      ) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [open, isMobile])

  // Initial fetch
  useEffect(() => {
    if (!isAuthenticated || !user) return
    let cancelled = false
    setLoading(true)
    setError(false)

    Promise.all([fetchInitialNotifications(), fetchUnreadCount()])
      .then(([list, count]) => {
        if (cancelled) return
        setNotifications(list.data)
        setUnreadCount(count)
        setLatestId(list.data[0]?.notificationId ?? '0')
      })
      .catch(() => {
        if (!cancelled) setError(true)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [isAuthenticated, user?.userId, user])

  // Polling chu kỳ 20s
  useEffect(() => {
    if (!isAuthenticated || !user || latestId === null) return
    let cancelled = false
    const baselineId = latestId

    async function poll() {
      if (document.visibilityState === 'hidden') return
      try {
        const items = await pollNewNotifications(baselineId, 20)
        if (cancelled || items.length === 0) return

        const sorted = [...items].sort((a, b) => toNumberId(a.notificationId) - toNumberId(b.notificationId))
        const newest = sorted.at(-1)
        if (!newest) return

        if (!openRef.current) {
          const now = Date.now()
          if (now - lastToastTimeRef.current >= TOAST_COOLDOWN_MS) {
            lastToastTimeRef.current = now
            const message =
              items.length === 1
                ? translateNotification(newest, tr as Translate).title
                : tr('notification.toastMany', { count: items.length })
            showRealtimeNotificationToast(message)
          }
        }

        setLatestId(newest.notificationId)
        setNotifications((current) => mergeNotifications(current, sorted))

        if (openRef.current) {
          setUnreadCount(0)
          void markAllNotificationsAsRead().catch(() => {})
        } else {
          setUnreadCount((count) => count + sorted.length)
        }
      } catch {
        // Lỗi mạng nền tạm thời
      }
    }

    const interval = setInterval(() => void poll(), POLL_INTERVAL_MS)
    return () => {
      cancelled = true
      clearInterval(interval)
    }
  }, [isAuthenticated, user, latestId, tr])

  async function handleToggle() {
    const nextOpen = !open
    setOpen(nextOpen)

    if (nextOpen) {
      if (unreadCount > 0) {
        setUnreadCount(0)
        setNotifications((current) =>
          current.map((item) => ({
            ...item,
            unread: false,
            readAt: item.readAt ?? new Date().toISOString(),
          }))
        )
        void markAllNotificationsAsRead().catch(() => {})
      }

      if (notifications.length === 0 && !loading) {
        setLoading(true)
        try {
          const list = await fetchInitialNotifications()
          setNotifications(
            list.data.map((item) => ({
              ...item,
              unread: false,
              readAt: item.readAt ?? new Date().toISOString(),
            }))
          )
        } catch {
          setError(true)
        } finally {
          setLoading(false)
        }
      }
    }
  }

  async function handleReadAll() {
    await markAllNotificationsAsRead()
    setUnreadCount(0)
    setNotifications((current) =>
      current.map((item) => ({ ...item, unread: false, readAt: item.readAt ?? new Date().toISOString() }))
    )
  }

  async function handleNotificationClick(item: NotificationItem) {
    if (item.unread) {
      await markNotificationAsRead(item.notificationId)
      setUnreadCount((count) => Math.max(0, count - 1))
      setNotifications((current) =>
        current.map((candidate) =>
          candidate.notificationId === item.notificationId
            ? { ...candidate, unread: false, readAt: new Date().toISOString() }
            : candidate
        )
      )
    }

    setOpen(false)
    const path = getNotificationPath(item, roles, pathname)
    if (path) navigate(path)
  }

  const panel = (
    <NotificationBellPanel
      panelRef={panelRef}
      panelTitleId={panelTitleId}
      unreadCount={unreadCount}
      notifications={notifications}
      loading={loading}
      error={error}
      tr={tr as Translate}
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
        <Bell size={18} />
        {countLabel && (
          <Badge
            tone="danger"
            emphasis="solid"
            size="sm"
            className="absolute -right-1 -top-1 min-w-[18px] h-4 p-0 px-1 text-[10px] flex items-center justify-center font-bold"
          >
            {countLabel}
          </Badge>
        )}
      </button>

      {open && (isMobile ? createPortal(panel, document.body) : panel)}
    </div>
  )
}
