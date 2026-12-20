import { notificationService } from '@/services/notification.service'
import type { NotificationItem } from '@/types/notification'

export async function fetchInitialNotifications() {
  return notificationService.list({ page: 1, pageSize: 20, status: 'all' })
}

export async function fetchUnreadCount(): Promise<number> {
  return notificationService.unreadCount()
}

export async function pollNewNotifications(afterId: string, limit = 20): Promise<NotificationItem[]> {
  return notificationService.listNew({ afterId, limit })
}

export async function markNotificationAsRead(id: string): Promise<number> {
  return notificationService.markRead(id)
}

export async function markAllNotificationsAsRead(): Promise<number> {
  return notificationService.markAllRead()
}
