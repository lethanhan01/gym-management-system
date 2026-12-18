import { describe, expect, it } from 'vitest'
import type { NotificationItem } from '@/types/notification'
import { translateNotification } from '@/lib/notification-i18n'
import { getNotificationPath } from './notification-routing'

function makeNotification(overrides: Partial<NotificationItem>): NotificationItem {
  return {
    notificationId: '1',
    recipientUserId: '10',
    type: 'nutrition.meal_reminder',
    title: 'Thực đơn bữa sáng',
    message: 'Yến mạch sữa tươi (460 kcal)',
    resourceType: 'nutrition_plan_meal',
    resourceId: '101',
    metadata: null,
    readAt: null,
    createdAt: '2026-11-30T07:00:00Z',
    unread: true,
    ...overrides,
  }
}

describe('getNotificationPath (nutrition & promotion routes)', () => {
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

  it('routes promotion referral reward notifications to /member/profile#promotions and translates promoCode', () => {
    const item = makeNotification({
      type: 'promotion.referral_reward',
      resourceType: 'promotion',
      resourceId: '301',
      metadata: {
        promoCode: 'K9M2P4',
        referredMemberName: 'Nguyen Van B',
        discountPercent: 100,
      },
    })

    expect(getNotificationPath(item, ['member'], '/member')).toBe('/member/profile#promotions')

    const translated = translateNotification(item, (key, opts) => `${key}:${JSON.stringify(opts ?? {})}`)
    expect(translated.title).toContain('notification.templates.promotion.referralReward.title')
    expect(translated.message).toContain('K9M2P4')
    expect(translated.message).toContain('Nguyen Van B')
  })

  it('routes news.published notifications to /member/news/:id and translates category/title', () => {
    const item = makeNotification({
      type: 'news.published',
      resourceType: 'news_article',
      resourceId: '42',
      title: 'Mr. Olympia 2026',
      message: 'Tổng hợp kết quả giải đấu.',
      metadata: { newsId: '42', category: 'fitness_news', title: 'Mr. Olympia 2026' },
    })

    expect(getNotificationPath(item, ['member'], '/member')).toBe('/member/news/42')
    expect(
      getNotificationPath({ ...item, resourceId: null }, ['member'], '/member')
    ).toBe('/member/news')

    const translated = translateNotification(item, (key, opts) => `${key}:${JSON.stringify(opts ?? {})}`)
    expect(translated.title).toContain('notification.templates.news.published.title')
    expect(translated.message).toContain('Mr. Olympia 2026')
  })
})

