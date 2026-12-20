/**
 * ============================================================================
 * NOTIFICATION TYPES
 * ============================================================================
 */

import type { PaginationMeta } from './common'

// 1. ENUMS & UNION TYPES
export type NotificationStatusFilter = 'all' | 'unread'

// 2. DOMAIN MODELS & ENTITIES
export interface NotificationItem {
  notificationId: string
  recipientUserId: string
  type: string
  title: string
  message: string
  resourceType: string | null
  resourceId: string | null
  metadata: unknown
  readAt: string | null
  createdAt: string
  unread: boolean
}

// 3. QUERY PARAMS & RESPONSES
export interface ListNotificationsParams {
  page?: number
  pageSize?: number
  status?: NotificationStatusFilter
}

export interface ListNewNotificationsParams {
  afterId: string
  limit?: number
}

export interface NotificationListResponse {
  success: boolean
  data: NotificationItem[]
  meta: PaginationMeta
}

export interface NotificationCountResponse {
  success: boolean
  data: { count: number }
}

export interface NotificationUpdateResponse {
  success: boolean
  data: { updated: number }
}
