import { NutritionMealType, NutritionScheduleMode } from '@prisma/client'
import {
  getVietnamDateContext,
  NutritionMealReminderScheduler,
} from './nutrition-meal-reminder.scheduler'

describe('NutritionMealReminderScheduler', () => {
  let scheduler: NutritionMealReminderScheduler
  let prisma: { memberNutritionPlan: { findMany: jest.Mock } }
  let config: { get: jest.Mock }
  let notifications: { safeNotifyUser: jest.Mock }
  let lineMessaging: {
    canBuildFlexLiffUrl: jest.Mock
    getLocale: jest.Mock
    buildNutritionMealReminderFlexMessage: jest.Mock
    safePushFlexToUser: jest.Mock
  }
  let chatService: { createFlexMessageForPrimaryPair: jest.Mock }
  let chatGateway: { broadcastNewMessage: jest.Mock }

  const mockFlex = {
    type: 'flex' as const,
    altText: '[RoGym] Bữa sáng: Yến mạch',
    contents: { type: 'bubble' as const },
  }

  beforeEach(() => {
    prisma = { memberNutritionPlan: { findMany: jest.fn().mockResolvedValue([]) } }
    config = { get: jest.fn().mockReturnValue('true') }
    notifications = { safeNotifyUser: jest.fn().mockResolvedValue(true) }
    lineMessaging = {
      canBuildFlexLiffUrl: jest.fn().mockReturnValue(true),
      getLocale: jest.fn().mockReturnValue('vi'),
      buildNutritionMealReminderFlexMessage: jest.fn().mockReturnValue(mockFlex),
      safePushFlexToUser: jest.fn().mockResolvedValue('sent'),
    }
    chatService = {
      createFlexMessageForPrimaryPair: jest.fn().mockResolvedValue({
        messageId: '888',
        conversationId: '777',
      }),
    }
    chatGateway = { broadcastNewMessage: jest.fn().mockResolvedValue(undefined) }

    scheduler = new NutritionMealReminderScheduler(
      prisma as never,
      config as never,
      notifications as never,
      lineMessaging as never,
      chatService as never,
      chatGateway as never
    )
  })

  it('computes Vietnam date and ISO weekday accurately across UTC midnight boundary', () => {
    // 2026-11-29T18:00:00Z = 2026-11-30 01:00:00+07 (Thứ 2 / ISO weekday = 1)
    const ctx = getVietnamDateContext(new Date('2026-11-29T18:00:00.000Z'))
    expect(ctx.todayStr).toBe('2026-11-30')
    expect(ctx.isoWeekday).toBe(1)
  })

  it('skips completely when NUTRITION_MEAL_REMINDER_ENABLED is false', async () => {
    config.get.mockReturnValue('false')

    const res = await scheduler.dispatchScheduledMeals(NutritionMealType.breakfast)

    expect(res).toEqual({ checked: 0, sent: 0, skipped: 0, lineSent: 0, chatSent: 0 })
    expect(prisma.memberNutritionPlan.findMany).not.toHaveBeenCalled()
  })

  it('skips when LIFF URL is not configured', async () => {
    lineMessaging.canBuildFlexLiffUrl.mockReturnValue(false)

    const res = await scheduler.dispatchScheduledMeals(NutritionMealType.lunch)

    expect(res.checked).toBe(0)
    expect(prisma.memberNutritionPlan.findMany).not.toHaveBeenCalled()
  })

  it('dispatches daily & weekly due meals to Notification, LINE, and Web Chat with dedupe', async () => {
    // 2026-11-30 là Thứ 2 (isoWeekday = 1)
    const mondayMorning = new Date('2026-11-30T00:00:00.000Z')
    prisma.memberNutritionPlan.findMany.mockResolvedValue([
      {
        assignmentId: 10n,
        member: {
          memberId: 40n,
          userId: 30n,
          primaryTrainerId: 20n,
          primaryTrainer: { staffId: 20n, userId: 10n, deletedAt: null },
        },
        plan: {
          planId: 1n,
          name: 'Weekly Plan',
          scheduleMode: NutritionScheduleMode.weekly,
          meals: [
            {
              mealId: 101n,
              dayOfWeek: 1,
              mealType: NutritionMealType.breakfast,
              name: 'Yến mạch & trứng',
              portion: '60g yến mạch',
              calories: 460,
              proteinG: 28,
              carbsG: 52,
              fatG: 15,
              notes: '07:00 – Ăn nóng',
              items: [{ foodName: 'Yến mạch', quantity: 60, unit: 'g' }],
            },
            {
              mealId: 102n,
              dayOfWeek: null, // Sai mode weekly -> phải bị bỏ qua
              mealType: NutritionMealType.breakfast,
              name: 'Bữa lỗi mode',
              portion: null,
              calories: 300,
              proteinG: 20,
              carbsG: 30,
              fatG: 10,
              notes: null,
              items: [],
            },
          ],
        },
      },
      {
        assignmentId: 11n,
        member: {
          memberId: 41n,
          userId: 31n,
          primaryTrainerId: null, // Không có PT chính -> vẫn gửi Notification + LINE, bỏ qua Chat
          primaryTrainer: null,
        },
        plan: {
          planId: 2n,
          name: 'Daily Plan',
          scheduleMode: NutritionScheduleMode.daily,
          meals: [
            {
              mealId: 201n,
              dayOfWeek: null,
              mealType: NutritionMealType.breakfast,
              name: 'Bánh mì nguyên cám',
              portion: '2 lát',
              calories: 400,
              proteinG: 25,
              carbsG: 45,
              fatG: 12,
              notes: null,
              items: [],
            },
          ],
        },
      },
    ])

    const res = await scheduler.dispatchScheduledMeals(NutritionMealType.breakfast, mondayMorning)

    expect(res).toEqual({ checked: 2, sent: 2, skipped: 0, lineSent: 2, chatSent: 1 })
    expect(notifications.safeNotifyUser).toHaveBeenCalledWith(
      30n,
      expect.objectContaining({
        type: 'nutrition.meal_reminder',
        dedupeKey: 'nutrition:meal:10:101:2026-11-30',
      })
    )
    expect(lineMessaging.safePushFlexToUser).toHaveBeenCalledTimes(2)
    expect(chatService.createFlexMessageForPrimaryPair).toHaveBeenCalledTimes(1)
    expect(chatGateway.broadcastNewMessage).toHaveBeenCalledWith('777', expect.any(Object))
  })

  it('skips LINE and Chat push when notification dedupeKey already exists today', async () => {
    const mondayMorning = new Date('2026-11-30T00:00:00.000Z')
    notifications.safeNotifyUser.mockResolvedValue(false)
    prisma.memberNutritionPlan.findMany.mockResolvedValue([
      {
        assignmentId: 10n,
        member: {
          memberId: 40n,
          userId: 30n,
          primaryTrainerId: 20n,
          primaryTrainer: { staffId: 20n, userId: 10n, deletedAt: null },
        },
        plan: {
          planId: 1n,
          name: 'Weekly Plan',
          scheduleMode: NutritionScheduleMode.daily,
          meals: [
            {
              mealId: 101n,
              dayOfWeek: null,
              mealType: NutritionMealType.breakfast,
              name: 'Yến mạch',
              portion: null,
              calories: 460,
              proteinG: 28,
              carbsG: 52,
              fatG: 15,
              notes: null,
              items: [],
            },
          ],
        },
      },
    ])

    const res = await scheduler.dispatchScheduledMeals(NutritionMealType.breakfast, mondayMorning)

    expect(res).toEqual({ checked: 1, sent: 0, skipped: 1, lineSent: 0, chatSent: 0 })
    expect(lineMessaging.safePushFlexToUser).not.toHaveBeenCalled()
    expect(chatService.createFlexMessageForPrimaryPair).not.toHaveBeenCalled()
  })

  it('isolates runtime failure on one member so subsequent members still receive meals', async () => {
    const mondayMorning = new Date('2026-11-30T00:00:00.000Z')
    notifications.safeNotifyUser
      .mockRejectedValueOnce(new Error('DB transient error'))
      .mockResolvedValueOnce(true)

    const makeRow = (assignmentId: bigint, userId: bigint, mealId: bigint) => ({
      assignmentId,
      member: {
        memberId: userId,
        userId,
        primaryTrainerId: null,
        primaryTrainer: null,
      },
      plan: {
        planId: 1n,
        name: 'Daily',
        scheduleMode: NutritionScheduleMode.daily,
        meals: [
          {
            mealId,
            dayOfWeek: null,
            mealType: NutritionMealType.dinner,
            name: 'Cá hồi nướng',
            portion: '160g',
            calories: 550,
            proteinG: 45,
            carbsG: 40,
            fatG: 20,
            notes: null,
            items: [],
          },
        ],
      },
    })

    prisma.memberNutritionPlan.findMany.mockResolvedValue([
      makeRow(10n, 30n, 101n),
      makeRow(11n, 31n, 102n),
    ])

    const res = await scheduler.dispatchScheduledMeals(NutritionMealType.dinner, mondayMorning)

    expect(res).toEqual({ checked: 2, sent: 1, skipped: 0, lineSent: 1, chatSent: 0 })
    expect(lineMessaging.safePushFlexToUser).toHaveBeenCalledTimes(1)
  })
})
