import type { Role } from '@/stores/authStore'
import type { NotificationItem } from '@/types/notification'

export function toNumberId(id: string): number {
  const parsed = Number(id)
  return Number.isFinite(parsed) ? parsed : 0
}

export type Translate = (key: string, options?: Record<string, unknown>) => string

export function relativeTime(value: string, t: Translate): string {
  const diffMs = Date.now() - new Date(value).getTime()
  const minutes = Math.max(0, Math.floor(diffMs / 60_000))
  if (minutes < 1) return t('notification.time.justNow')
  if (minutes < 60) return t('notification.time.minutesAgo', { count: minutes })
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return t('notification.time.hoursAgo', { count: hours })
  const days = Math.floor(hours / 24)
  return t('notification.time.daysAgo', { count: days })
}

export function mergeNotifications(current: NotificationItem[], incoming: NotificationItem[]): NotificationItem[] {
  const map = new Map<string, NotificationItem>()
  for (const item of [...incoming, ...current]) {
    map.set(item.notificationId, item)
  }
  return Array.from(map.values())
    .sort((a, b) => toNumberId(b.notificationId) - toNumberId(a.notificationId))
    .slice(0, 20)
}

export function getEffectiveRole(roles: Role[] | undefined, pathname: string): Role | undefined {
  if (!roles?.length) return undefined
  if (pathname.startsWith('/owner') && roles.includes('owner')) return 'owner'
  if (pathname.startsWith('/staff') && (roles.includes('staff') || roles.includes('owner'))) return 'staff'
  if (pathname.startsWith('/trainer') && roles.includes('trainer')) return 'trainer'
  if (pathname.startsWith('/member') && roles.includes('member')) return 'member'
  if (roles.includes('owner')) return 'owner'
  if (roles.includes('staff')) return 'staff'
  if (roles.includes('trainer')) return 'trainer'
  if (roles.includes('member')) return 'member'
  return roles[0]
}

export const NOTIFICATION_PATH_HANDLERS: Record<
  string,
  (role: Role | undefined, item: NotificationItem) => string | null
> = {
  training_session: (role, item) => {
    if (role === 'trainer') return '/trainer/sessions'
    if (role === 'member') {
      const sessionId = item.resourceId
      return sessionId && /^[1-9]\d*$/.test(sessionId)
        ? `/member/workout/sessions?sessionId=${sessionId}`
        : '/member/workout/sessions'
    }
    if (role === 'staff') return '/staff/schedules'
    if (role === 'owner') return '/owner/staff/schedules'
    return null
  },
  subscription: (role) => {
    if (role === 'member') return '/member/subscription/current'
    if (role === 'staff') return '/staff/renewal'
    if (role === 'owner') return '/owner/reports/transaction-invoices'
    return null
  },
  payment: (role) => {
    if (role === 'member') return '/member/subscription/history'
    if (role === 'owner') return '/owner/reports/transaction-invoices'
    if (role === 'staff') return '/staff/renewal'
    return null
  },
  attendance_log: (role) => {
    if (role === 'member') return '/member/attendance'
    if (role === 'trainer') return '/trainer/students'
    if (role === 'staff') return '/staff/attendance'
    if (role === 'owner') return '/owner/reports/employee-performance'
    return null
  },
  feedback: (role) => {
    if (role === 'member') return '/member/feedback'
    if (role === 'staff') return '/staff/feedback'
    if (role === 'owner') return '/owner/feedback'
    return null
  },
  'nutrition.meal_reminder': (role) => {
    if (role === 'member') return '/member/nutrition'
    if (role === 'trainer') return '/trainer/nutrition-plans'
    return null
  },
  nutrition_plan_meal: (role) => {
    if (role === 'member') return '/member/nutrition'
    if (role === 'trainer') return '/trainer/nutrition-plans'
    return null
  },
  nutrition_plan_assignment: (role) => {
    if (role === 'member') return '/member/nutrition'
    if (role === 'trainer') return '/trainer/nutrition-plans'
    return null
  },
  'nutrition.consultation': (role) => {
    if (role === 'member') return '/member/chat'
    if (role === 'trainer') return '/trainer/chat'
    return null
  },
  promotion: (role) => {
    if (role === 'member') return '/member/profile#promotions'
    if (role === 'staff') return '/staff/promotions'
    if (role === 'owner') return '/owner/promotions'
    return null
  },
  'promotion.referral_reward': (role) => {
    if (role === 'member') return '/member/profile#promotions'
    return null
  },
  'news.published': (role, item) => {
    if (role === 'member') {
      const newsId = item.resourceId
      return newsId && /^[1-9]\d*$/.test(newsId) ? `/member/news/${newsId}` : '/member/news'
    }
    if (role === 'staff') return '/staff/news'
    if (role === 'owner') return '/owner/news'
    return null
  },
  news_article: (role, item) => {
    if (role === 'member') {
      const newsId = item.resourceId
      return newsId && /^[1-9]\d*$/.test(newsId) ? `/member/news/${newsId}` : '/member/news'
    }
    if (role === 'staff') return '/staff/news'
    if (role === 'owner') return '/owner/news'
    return null
  },
}

export function getNotificationPath(
  item: NotificationItem,
  roles: Role[] | undefined,
  pathname: string
): string | null {
  const role = getEffectiveRole(roles, pathname)
  const handler = NOTIFICATION_PATH_HANDLERS[item.type]
  if (handler) {
    const directPath = handler(role, item)
    if (directPath) return directPath
  }

  if (item.resourceType) {
    const fallbackHandler = NOTIFICATION_PATH_HANDLERS[item.resourceType]
    if (fallbackHandler) {
      const resourcePath = fallbackHandler(role, item)
      if (resourcePath) return resourcePath
    }
  }

  if (role === 'member') return '/member'
  if (role === 'trainer') return '/trainer'
  if (role === 'staff') return '/staff'
  if (role === 'owner') return '/owner'
  return null
}
