import { describe, expect, it } from 'vitest'
import type { NotificationItem } from '@/types/notification'
import { getNotificationPath } from './notification-routing'

function makeNotification(overrides: Partial<NotificationItem>): NotificationItem {
  return {
    notificationId: '1',
    type: 'nutrition.meal_reminder',
    title: 'Thực đơn bữa sáng',
    message: 'Yến mạch sữa tươi (460 kcal)',
    resourceType: 'nutrition_plan_meal',
    resourceId: '101',
    metadata: null,
    readAt: null,
    createdAt: '2026-11-30T07:00:00Z',
    ...overrides,
  }
}

describe('getNotificationPath (nutrition routes)', () => {
  it('routes member nutrition meal reminder and assignment notifications to /member/nutrition', () => {
    expect(getNotificationPath(makeNotification({}), ['member'], '/member')).toBe(
      '/member/nutrition'
    )
    expect(
      getNotificationPath(
        makeNotification({
          type: 'nutrition_plan.assigned',
          resourceType: 'nutrition_plan_assignment',
        }),
        ['member'],
        '/member'
      )
    ).toBe('/member/nutrition')
  })

  it('routes nutrition consultation notifications to /member/chat and trainer meal notifications to /trainer/nutrition-plans', () => {
    expect(
      getNotificationPath(
        makeNotification({
          type: 'nutrition.consultation',
          resourceType: 'chat_message',
        }),
        ['member'],
        '/member'
      )
    ).toBe('/member/chat')
    expect(getNotificationPath(makeNotification({}), ['trainer'], '/trainer')).toBe(
      '/trainer/nutrition-plans'
    )
  })
})

