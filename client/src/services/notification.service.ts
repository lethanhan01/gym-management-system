import api from './api'
import type {
  NotificationListResponse,
  NotificationCountResponse,
  NotificationUpdateResponse,
  ListNotificationsParams,
} from '@/types/notification'

export const notificationService = {
  async list({ signal, ...params }: ListNotificationsParams & { signal?: AbortSignal } = {}) {
    const res = await api.get<NotificationListResponse>('/notifications', { params, signal })
    return res.data
  },

  async listNew({
    afterId,
    limit = 20,
    signal,
  }: {
    afterId: string
    limit?: number
    signal?: AbortSignal
  }) {
    const res = await api.get<NotificationListResponse>('/notifications/new', {
      params: { afterId, limit },
      signal,
    })
    return res.data.data
  },

  async unreadCount({ signal }: { signal?: AbortSignal } = {}) {
    const res = await api.get<NotificationCountResponse>('/notifications/unread-count', { signal })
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
