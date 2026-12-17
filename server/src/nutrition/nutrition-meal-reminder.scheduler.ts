import { Injectable, Logger } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { Cron } from '@nestjs/schedule'
import {
  NutritionAssignmentStatus,
  NutritionMealType,
  NutritionPlanStatus,
  NutritionScheduleMode,
} from '@prisma/client'
import { ChatGateway } from '../chat/chat.gateway'
import { ChatService } from '../chat/chat.service'
import { getFlexLocales } from '../line-messaging/line-flex-locales'
import { LineMessagingService } from '../line-messaging/line-messaging.service'
import { NotificationsService } from '../notifications/notifications.service'
import { PrismaService } from '../prisma/prisma.service'

/**
 * Lấy ngày hiện tại theo múi giờ Việt Nam (YYYY-MM-DD) và thứ ISO (1 = T2 .. 7 = CN)
 */
export function getVietnamDateContext(now: Date = new Date()): {
  todayStr: string
  todayDate: Date
  isoWeekday: number
} {
  const todayStr = now.toLocaleDateString('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' })
  const todayDate = new Date(todayStr)
  const utcDay = new Date(`${todayStr}T00:00:00Z`).getUTCDay()
  const isoWeekday = utcDay === 0 ? 7 : utcDay
  return { todayStr, todayDate, isoWeekday }
}

/**
 * Gửi thực đơn dinh dưỡng từng bữa tự động theo 6 mốc giờ cố định (giờ Việt Nam).
 * shortcut: exact-minute cron without catch-up queue, upgrade to catch-up sweep if uptime SLA requires missed-window delivery.
 */
@Injectable()
export class NutritionMealReminderScheduler {
  private readonly logger = new Logger(NutritionMealReminderScheduler.name)

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    private readonly notifications: NotificationsService,
    private readonly lineMessaging: LineMessagingService,
    private readonly chatService: ChatService,
    private readonly chatGateway: ChatGateway
  ) {}

  @Cron('0 7 * * *', { timeZone: 'Asia/Ho_Chi_Minh' })
  async handleBreakfast() {
    return this.dispatchScheduledMeals(NutritionMealType.breakfast)
  }

  @Cron('0 10 * * *', { timeZone: 'Asia/Ho_Chi_Minh' })
  async handleSnack() {
    return this.dispatchScheduledMeals(NutritionMealType.snack)
  }

  @Cron('0 12 * * *', { timeZone: 'Asia/Ho_Chi_Minh' })
  async handleLunch() {
    return this.dispatchScheduledMeals(NutritionMealType.lunch)
  }

  @Cron('30 15 * * *', { timeZone: 'Asia/Ho_Chi_Minh' })
  async handlePreWorkout() {
    return this.dispatchScheduledMeals(NutritionMealType.pre_workout)
  }

  @Cron('30 17 * * *', { timeZone: 'Asia/Ho_Chi_Minh' })
  async handlePostWorkout() {
    return this.dispatchScheduledMeals(NutritionMealType.post_workout)
  }

  @Cron('0 19 * * *', { timeZone: 'Asia/Ho_Chi_Minh' })
  async handleDinner() {
    return this.dispatchScheduledMeals(NutritionMealType.dinner)
  }

  async dispatchScheduledMeals(mealType: NutritionMealType, now: Date = new Date()) {
    if (this.config.get<string>('NUTRITION_MEAL_REMINDER_ENABLED') === 'false') {
      return { checked: 0, sent: 0, skipped: 0, lineSent: 0, chatSent: 0 }
    }

    if (!this.lineMessaging.canBuildFlexLiffUrl()) {
      this.logger.warn(
        `[nutrition:meal-reminder] Skip dispatch (${mealType}): LINE_LIFF_URL / LINE_MOCK_ENABLED not configured`
      )
      return { checked: 0, sent: 0, skipped: 0, lineSent: 0, chatSent: 0 }
    }

    const { todayStr, todayDate, isoWeekday } = getVietnamDateContext(now)
    const locale = this.lineMessaging.getLocale()
    const mealDict = getFlexLocales(locale).nutritionMealReminder

    const assignments = await this.prisma.memberNutritionPlan.findMany({
      where: {
        status: NutritionAssignmentStatus.active,
        startDate: { lte: todayDate },
        member: {
          deletedAt: null,
          user: { deletedAt: null, status: 'active' },
        },
        plan: {
          deletedAt: null,
          status: NutritionPlanStatus.active,
        },
      },
      include: {
        member: {
          select: {
            memberId: true,
            userId: true,
            primaryTrainerId: true,
            primaryTrainer: {
              select: { staffId: true, userId: true, deletedAt: true },
            },
          },
        },
        plan: {
          select: {
            planId: true,
            name: true,
            scheduleMode: true,
            meals: {
              where: {
                deletedAt: null,
                mealType,
                OR: [{ dayOfWeek: null }, { dayOfWeek: isoWeekday }],
              },
              orderBy: [{ orderIndex: 'asc' }, { mealId: 'asc' }],
              include: {
                items: {
                  where: { deletedAt: null },
                  orderBy: [{ orderIndex: 'asc' }, { itemId: 'asc' }],
                },
              },
            },
          },
        },
      },
    })

    let checked = 0
    let sent = 0
    let skipped = 0
    let lineSent = 0
    let chatSent = 0

    for (const assignment of assignments) {
      const dueMeals = assignment.plan.meals.filter((meal) =>
        assignment.plan.scheduleMode === NutritionScheduleMode.weekly
          ? meal.dayOfWeek === isoWeekday
          : meal.dayOfWeek === null
      )

      for (const meal of dueMeals) {
        checked += 1
        try {
          const mealTypeLabel =
            mealDict.mealTypeLabels[meal.mealType] ?? mealDict.mealTypeLabels.breakfast
          const dedupeKey = `nutrition:meal:${assignment.assignmentId.toString()}:${meal.mealId.toString()}:${todayStr}`
          const kcalSuffix = meal.calories != null ? ` (${meal.calories} kcal)` : ''

          const created = await this.notifications.safeNotifyUser(assignment.member.userId, {
            type: 'nutrition.meal_reminder',
            title:
              locale === 'ja'
                ? `${mealTypeLabel}の食事メニュー`
                : `Thực đơn ${mealTypeLabel.toLowerCase()}`,
            message: `${meal.name}${kcalSuffix}`,
            resourceType: 'nutrition_plan_meal',
            resourceId: meal.mealId.toString(),
            metadata: {
              assignmentId: assignment.assignmentId.toString(),
              planId: assignment.plan.planId.toString(),
              mealId: meal.mealId.toString(),
              mealType: meal.mealType,
              date: todayStr,
            },
            dedupeKey,
          })

          if (!created) {
            skipped += 1
            continue
          }

          sent += 1

          const flex = this.lineMessaging.buildNutritionMealReminderFlexMessage(
            {
              mealType: meal.mealType,
              mealName: meal.name,
              macros: {
                calories: meal.calories,
                proteinG: meal.proteinG,
                carbsG: meal.carbsG,
                fatG: meal.fatG,
              },
              items: meal.items.map((item) => ({
                foodName: item.foodName,
                quantity: Number(item.quantity),
                unit: item.unit,
              })),
              portion: meal.portion,
              notes: meal.notes,
            },
            locale
          )

          const lineStatus = await this.lineMessaging.safePushFlexToUser(
            assignment.member.userId,
            flex,
            'nutrition.meal_reminder'
          )
          if (lineStatus === 'sent') {
            lineSent += 1
          }

          const trainer = assignment.member.primaryTrainer
          if (assignment.member.primaryTrainerId && trainer && !trainer.deletedAt) {
            const chatMessage = await this.chatService.createFlexMessageForPrimaryPair({
              memberId: assignment.member.memberId,
              trainerStaffId: assignment.member.primaryTrainerId,
              senderUserId: trainer.userId,
              flexMessage: flex,
              throwOnIneligible: false,
            })
            if (chatMessage) {
              await this.chatGateway.broadcastNewMessage(chatMessage.conversationId, chatMessage)
              chatSent += 1
            }
          }
        } catch (error) {
          this.logger.warn(
            `[nutrition:meal-reminder] Dispatch failed (assignmentId=${assignment.assignmentId.toString()}, mealId=${meal.mealId.toString()}): ${error instanceof Error ? error.message : String(error)}`
          )
        }
      }
    }

    if (checked > 0) {
      this.logger.log(
        `[nutrition:meal-reminder] mealType=${mealType} date=${todayStr} checked=${checked} sent=${sent} skipped=${skipped} lineSent=${lineSent} chatSent=${chatSent}`
      )
    }

    return { checked, sent, skipped, lineSent, chatSent }
  }
}
