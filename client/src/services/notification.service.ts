import api from './api'
import type {
  NotificationListResponse,
  NotificationCountResponse,
  NotificationUpdateResponse,
  ListNotificationsParams,
} from '@/types/notification'

export const notificationService = {
  async list(params: ListNotificationsParams = {}) {
    const res = await api.get<NotificationListResponse>('/notifications', { params })
    return res.data
  },

  async listNew(afterId: string, limit = 20) {
    const res = await api.get<NotificationListResponse>('/notifications/new', {
      params: { afterId, limit },
    })
    return res.data.data
  },

  async unreadCount() {
    const res = await api.get<NotificationCountResponse>('/notifications/unread-count')
    return res.data.data.count
  },

  async markRead(notificationId: string) {
    const res = await api.patch<NotificationUpdateResponse>(`/notifications/${notificationId}/read`)
    return res.data.data.updated
  },

  async markAllRead() {
    const res = await api.patch<NotificationUpdateResponse>('/notifications/read-all')
    return res.data.data.updated
  },
}
