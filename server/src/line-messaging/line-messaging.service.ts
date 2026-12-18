import { BadRequestException, Injectable, Logger, UnauthorizedException } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { Cron } from '@nestjs/schedule'
import { NewsCategory, TrainingSessionStatus, UserStatus } from '@prisma/client'
import { createHmac, timingSafeEqual } from 'node:crypto'
import { NotificationsService } from '../notifications/notifications.service'
import { PrismaService } from '../prisma/prisma.service'
import { LINE_MOCK_USER_ID, LINE_MOCK_WEBHOOK_SECRET } from '../line-mock/constants'
import {
  buildAttendanceCheckinFlex,
  buildFeedbackRespondedFlex,
  buildHelpAutoReplyFlex,
  buildNewsPublishedFlex,
  buildNutritionAdviceFlex,
  buildNutritionMealReminderFlex,
  buildNutritionPlanAssignedFlex,
  buildPaymentSuccessFlex,
  buildSubscriptionExpiringFlex,
  buildTrainingBookingCancelledFlex,
  buildTrainingBookingCreatedFlex,
  buildTrainingBookingUpdatedFlex,
  buildTrainingCompletedFlex,
  buildTrainingReminderFlex,
  buildTrainingStartingFlex,
  buildWelcomeFlex,
  buildWorkoutPlanAssignedFlex,
  FlexNutritionGoalType,
  FlexNutritionMealItemInput,
  FlexNutritionMealType,
  formatAmount,
  LineFlexMessage,
  LineMessageLocale,
  MacroSummaryInput,
} from './line-flex-builder'

export { LineMessageLocale }

export type LineDeliveryStatus = 'sent' | 'not_linked' | 'disabled' | 'failed'

type LineWebhookBody = {
  events?: LineWebhookEvent[]
}

type LineWebhookEvent = {
  type: 'follow' | 'unfollow' | 'message' | (string & Record<never, never>)
  replyToken?: string
  source?: {
    type?: string
    userId?: string
  }
  message?: { type: string; text?: string }
}

export type LineMessage =
  | {
      type: 'text'
      text: string
      quickReply?: {
        items: Array<{
          type: 'action'
          action: {
            type: 'uri'
            label: string
            uri: string
          }
        }>
      }
    }
  | LineFlexMessage

export type LineMockOutboxMessage = {
  id: string
  kind: 'reply' | 'push' | 'multicast' | 'rich-menu' | 'unsend'
  createdAt: string
  recipient?: string
  payload: Record<string, unknown>
  liffUrl?: string
}

export interface NewsLineBroadcastInput {
  newsId: bigint
  title: string
  summary: string
  category: NewsCategory
  coverImageUrl?: string | null
  publishedAt: Date
}

export interface NewsLineDispatchResult {
  eligibleRecipients: number
  sentBatches: number
  failedBatches: number
  skippedReason?: 'disabled' | 'no_recipients'
}

const LINE_MULTICAST_MAX_RECIPIENTS = 500

export type LineMockSample =
  | 'flex'
  | 'rich-menu'
  | 'pt-booking-created'
  | 'pt-booking-updated'
  | 'pt-booking-cancelled'
  | 'pt-session-cancelled'
  | 'pt-reminder-30m'
  | 'pt-session-starting'
  | 'pt-training-completed'
  | 'attendance-checkin'
  | 'subscription-expiring'
  | 'payment-success'
  | 'feedback-responded'
  | 'workout-plan-assigned'
  | 'nutrition-plan-assigned'
  | 'nutrition-advice'
  | 'nutrition-meal-reminder'
  | 'news-published'
  | 'welcome'
  | 'help'

type TrainingLineEvent = 'created' | 'updated' | 'cancelled' | 'reminder' | 'starting'

const LINE_MESSAGE_TEMPLATES: Record<
  LineMessageLocale,
  {
    dateLocale: string
    detailButton: string
    renewButton: string
    reviewButton: string
    feedbackButton: string
    followText: string
    followButton: string
    helpText: string
    helpButton: string
    attendanceCheckin: string
    subscriptionExpiring: (data: { packageName: string; endDate: string }) => string
    paymentSuccess: (data: {
      packageName: string
      amount: string
      paymentMethod?: string
      paymentCode?: string
    }) => string
    trainingCompleted: (data: { trainerName: string; sessionName?: string }) => string
    feedbackResponded: (data: { feedbackTitle?: string }) => string
    training: Record<
      TrainingLineEvent,
      (session: {
        trainerName: string
        roomName: string
        when: string
        reminderMinutes: number
        sessionName?: string
      }) => string
    >
  }
> = {
  vi: {
    dateLocale: 'vi-VN',
    detailButton: 'Xem chi tiết',
    renewButton: 'Gia hạn ngay',
    reviewButton: 'Đánh giá PT',
    feedbackButton: 'Xem phản hồi',
    followText: 'Chào mừng bạn đến với RoGym. Bấm nút bên dưới để mở ứng dụng hội viên.',
    followButton: 'Mở ứng dụng',
    helpText:
      'Xin chào! RoGym không hỗ trợ trả lời tin nhắn trực tiếp. Bấm nút bên dưới để mở ứng dụng hội viên.',
    helpButton: 'Mở ứng dụng',
    attendanceCheckin: 'Bạn đã check-in thành công tại RoGym.',
    subscriptionExpiring: ({ packageName, endDate }) =>
      `Gói tập ${packageName} của bạn sẽ hết hạn vào ngày mai (${endDate}). Vui lòng gia hạn để tiếp tục sử dụng dịch vụ tại RoGym.`,
    paymentSuccess: ({ packageName, amount, paymentMethod, paymentCode }) => {
      const methodStr = paymentMethod ? `\nPhương thức: ${paymentMethod}` : ''
      const codeStr = paymentCode ? `\nMã GD: ${paymentCode}` : ''
      return `Thanh toán thành công gói tập ${packageName}.\nSố tiền: ${amount}${methodStr}${codeStr}`
    },
    trainingCompleted: ({ trainerName, sessionName }) => {
      const nameStr = sessionName ? ` "${sessionName}"` : ''
      return `Buổi tập${nameStr} với PT ${trainerName} đã hoàn thành.\nCảm ơn bạn đã tập luyện cùng RoGym! Hãy dành chút thời gian đánh giá chất lượng buổi tập nhé.`
    },
    feedbackResponded: ({ feedbackTitle }) => {
      const titleStr = feedbackTitle ? ` "${feedbackTitle}"` : ''
      return `Góp ý${titleStr} của bạn đã nhận được phản hồi từ Ban quản lý RoGym.`
    },
    training: {
      created: ({ trainerName, roomName, when, sessionName }) => {
        const nameStr = sessionName ? `Nội dung: ${sessionName}\n` : ''
        return `Bạn đã đặt lịch tập thành công.\n${nameStr}Thời gian: ${when}\nPT: ${trainerName}\nPhòng: ${roomName}`
      },
      updated: ({ trainerName, roomName, when, sessionName }) => {
        const nameStr = sessionName ? `Nội dung mới: ${sessionName}\n` : ''
        return `Lịch tập của bạn đã được cập nhật.\n${nameStr}Thời gian mới: ${when}\nPT: ${trainerName}\nPhòng: ${roomName}`
      },
      cancelled: ({ trainerName, when, sessionName }) => {
        const nameStr = sessionName ? ` "${sessionName}"` : ''
        return `Lịch tập${nameStr} với PT ${trainerName} vào ${when} đã bị hủy.`
      },
      reminder: ({ trainerName, roomName, when, reminderMinutes, sessionName }) => {
        const nameStr = sessionName ? `Nội dung: ${sessionName}\n` : ''
        return `Buổi tập của bạn sẽ bắt đầu sau ${reminderMinutes} phút.\n${nameStr}Thời gian: ${when}\nPT: ${trainerName}\nPhòng: ${roomName}`
      },
      starting: ({ trainerName, roomName, when, sessionName }) => {
        const nameStr = sessionName ? `Nội dung: ${sessionName}\n` : ''
        return `Đến giờ tập của bạn.\n${nameStr}Thời gian: ${when}\nPT: ${trainerName}\nPhòng: ${roomName}`
      },
    },
  },
  ja: {
    dateLocale: 'ja-JP',
    detailButton: '詳細を見る',
    renewButton: '今すぐ更新',
    reviewButton: 'PTを評価',
    feedbackButton: '返答を確認',
    followText: 'RoGymへようこそ。下のボタンから会員アプリを開いてください。',
    followButton: 'アプリを開く',
    helpText:
      'こんにちは！RoGymは自動返信に対応していません。下のボタンから会員アプリを開いてください。',
    helpButton: 'アプリを開く',
    attendanceCheckin: 'RoGymでのチェックインが完了しました。',
    subscriptionExpiring: ({ packageName, endDate }) =>
      `ご利用中のプラン「${packageName}」は明日（${endDate}）に有効期限が切れます。継続してご利用いただくには更新手続きをお願いいたします。`,
    paymentSuccess: ({ packageName, amount, paymentMethod, paymentCode }) => {
      const methodStr = paymentMethod ? `\nお支払い方法: ${paymentMethod}` : ''
      const codeStr = paymentCode ? `\n決済番号: ${paymentCode}` : ''
      return `プラン「${packageName}」のお支払いが完了しました。\nお支払い金額: ${amount}${methodStr}${codeStr}`
    },
    trainingCompleted: ({ trainerName, sessionName }) => {
      const nameStr = sessionName ? `（${sessionName}）` : ''
      return `PT ${trainerName} とのトレーニングセッション${nameStr}が完了しました。\nRoGymをご利用いただきありがとうございます！セッションの評価にご協力ください。`
    },
    feedbackResponded: ({ feedbackTitle }) => {
      const titleStr = feedbackTitle ? `「${feedbackTitle}」` : ''
      return `ご意見${titleStr}への返答がRoGym管理者より届きました。`
    },
    training: {
      created: ({ trainerName, roomName, when, sessionName }) => {
        const nameStr = sessionName ? `内容: ${sessionName}\n` : ''
        return `トレーニング予約が完了しました。\n${nameStr}日時: ${when}\nPT: ${trainerName}\nルーム: ${roomName}`
      },
      updated: ({ trainerName, roomName, when, sessionName }) => {
        const nameStr = sessionName ? `新しい内容: ${sessionName}\n` : ''
        return `トレーニング予約が更新されました。\n${nameStr}新しい日時: ${when}\nPT: ${trainerName}\nルーム: ${roomName}`
      },
      cancelled: ({ trainerName, when, sessionName }) => {
        const nameStr = sessionName ? `（${sessionName}）` : ''
        return `PT ${trainerName} との ${when} のトレーニング予約${nameStr}はキャンセルされました。`
      },
      reminder: ({ trainerName, roomName, when, reminderMinutes, sessionName }) => {
        const nameStr = sessionName ? `内容: ${sessionName}\n` : ''
        return `トレーニング開始まであと${reminderMinutes}分です。\n${nameStr}日時: ${when}\nPT: ${trainerName}\nルーム: ${roomName}`
      },
      starting: ({ trainerName, roomName, when, sessionName }) => {
        const nameStr = sessionName ? `内容: ${sessionName}\n` : ''
        return `トレーニングの時間です。\n${nameStr}日時: ${when}\nPT: ${trainerName}\nルーム: ${roomName}`
      },
    },
  },
}

@Injectable()
export class LineMessagingService {
  private readonly logger = new Logger(LineMessagingService.name)
  private readonly mockOutbox: LineMockOutboxMessage[] = []

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    private readonly notifications: NotificationsService
  ) {}

  async handleWebhook(rawBody: Buffer, signature?: string) {
    if (!this.isMessagingEnabled()) return { data: { processedEvents: 0, enabled: false } }

    this.assertValidSignature(rawBody, signature)

    let body: LineWebhookBody
    try {
      body = JSON.parse(rawBody.toString('utf8')) as LineWebhookBody
    } catch {
      throw new BadRequestException({
        success: false,
        code: 'LINE_WEBHOOK_INVALID_JSON',
        message: 'LINE webhook body khong hop le',
      })
    }

    const events = Array.isArray(body.events) ? body.events : []
    await Promise.all(events.map((event) => this.handleEvent(event)))
    return { data: { processedEvents: events.length, enabled: true } }
  }

  isMockEnabled() {
    return this.config.get<string>('LINE_MOCK_ENABLED') === 'true'
  }

  getMockMessages() {
    this.assertMockEnabled()
    return [...this.mockOutbox].reverse()
  }

  clearMockMessages() {
    this.assertMockEnabled()
    this.mockOutbox.length = 0
  }

  private createMockTrainingSample(type: LineMockSample, targetLocale: LineMessageLocale): boolean {
    if (type === 'flex' || type === 'pt-booking-created') {
      const mockSessionId = '101'
      const liffUrl = this.buildLiffUrl(`/member/workout/sessions?sessionId=${mockSessionId}`)
      const flexMsg = buildTrainingBookingCreatedFlex(
        {
          sessionName: targetLocale === 'ja' ? 'パーソナルトレーニング' : 'Buổi tập PT cá nhân',
          trainerName: 'Coach Alex',
          roomName: targetLocale === 'ja' ? 'Cardio & Weights Room 01' : 'Phòng Cardio & Tạ 01',
          when: targetLocale === 'ja' ? '2026/08/20 09:00' : '09:00 20/08/2026',
        },
        targetLocale,
        liffUrl,
        this.getCoverImageUrl()
      )
      this.addMockOutbox({
        kind: 'push',
        recipient: LINE_MOCK_USER_ID,
        liffUrl,
        payload: {
          to: LINE_MOCK_USER_ID,
          messages: [flexMsg],
        },
      })
      return true
    }

    if (type === 'pt-booking-updated') {
      const mockSessionId = '101'
      const liffUrl = this.buildLiffUrl(`/member/workout/sessions?sessionId=${mockSessionId}`)
      const flexMsg = buildTrainingBookingUpdatedFlex(
        {
          sessionName: targetLocale === 'ja' ? 'パーソナルトレーニング' : 'Buổi tập PT cá nhân',
          trainerName: 'Coach Alex',
          roomName: targetLocale === 'ja' ? 'VIP Studio 02' : 'Phòng VIP Studio 02',
          when: targetLocale === 'ja' ? '2026/08/21 10:30' : '10:30 21/08/2026',
        },
        targetLocale,
        liffUrl
      )
      this.addMockOutbox({
        kind: 'push',
        recipient: LINE_MOCK_USER_ID,
        liffUrl,
        payload: {
          to: LINE_MOCK_USER_ID,
          messages: [flexMsg],
        },
      })
      return true
    }

    if (type === 'pt-booking-cancelled' || type === 'pt-session-cancelled') {
      const liffUrl = this.buildLiffUrl('/member/workout/sessions')
      const flexMsg = buildTrainingBookingCancelledFlex(
        {
          sessionName: targetLocale === 'ja' ? 'パーソナルトレーニング' : 'Buổi tập PT cá nhân',
          trainerName: 'Coach Alex',
          when: targetLocale === 'ja' ? '2026/08/20 09:00' : '09:00 20/08/2026',
        },
        targetLocale,
        liffUrl
      )
      this.addMockOutbox({
        kind: 'push',
        recipient: LINE_MOCK_USER_ID,
        liffUrl,
        payload: {
          to: LINE_MOCK_USER_ID,
          messages: [flexMsg],
        },
      })
      return true
    }

    if (type === 'pt-reminder-30m') {
      const mockSessionId = '101'
      const liffUrl = this.buildLiffUrl(`/member/workout/sessions?sessionId=${mockSessionId}`)
      const flexMsg = buildTrainingReminderFlex(
        {
          sessionName: targetLocale === 'ja' ? 'パーソナルトレーニング' : 'Buổi tập PT cá nhân',
          trainerName: 'Coach Alex',
          roomName: targetLocale === 'ja' ? 'Cardio & Weights Room 01' : 'Phòng Cardio & Tạ 01',
          when: targetLocale === 'ja' ? '2026/08/20 09:00' : '09:00 20/08/2026',
          reminderMinutes: 30,
        },
        targetLocale,
        liffUrl
      )
      this.addMockOutbox({
        kind: 'push',
        recipient: LINE_MOCK_USER_ID,
        liffUrl,
        payload: {
          to: LINE_MOCK_USER_ID,
          messages: [flexMsg],
        },
      })
      return true
    }

    if (type === 'pt-session-starting') {
      const mockSessionId = '101'
      const liffUrl = this.buildLiffUrl(`/member/workout/sessions?sessionId=${mockSessionId}`)
      const flexMsg = buildTrainingStartingFlex(
        {
          sessionName: targetLocale === 'ja' ? 'パーソナルトレーニング' : 'Buổi tập PT cá nhân',
          trainerName: 'Coach Alex',
          roomName: targetLocale === 'ja' ? 'Cardio & Weights Room 01' : 'Phòng Cardio & Tạ 01',
          when: targetLocale === 'ja' ? '2026/08/20 09:00' : '09:00 20/08/2026',
        },
        targetLocale,
        liffUrl
      )
      this.addMockOutbox({
        kind: 'push',
        recipient: LINE_MOCK_USER_ID,
        liffUrl,
        payload: {
          to: LINE_MOCK_USER_ID,
          messages: [flexMsg],
        },
      })
      return true
    }

    if (type === 'pt-training-completed') {
      const reviewUrl = this.buildLiffUrl('/member/feedback/new?trainerId=101')
      const historyUrl = this.buildLiffUrl('/member/workout/sessions')
      const flexMsg = buildTrainingCompletedFlex(
        {
          sessionName: targetLocale === 'ja' ? 'パーソナルトレーニング' : 'Buổi tập PT cá nhân',
          when: targetLocale === 'ja' ? '2026/08/20 10:00' : '10:00 20/08/2026',
          trainerName: 'Coach Alex',
          roomName: targetLocale === 'ja' ? 'Cardio & Weights Room 01' : 'Phòng Cardio & Tạ 01',
        },
        targetLocale,
        reviewUrl,
        historyUrl
      )
      this.addMockOutbox({
        kind: 'push',
        recipient: LINE_MOCK_USER_ID,
        liffUrl: reviewUrl,
        payload: {
          to: LINE_MOCK_USER_ID,
          messages: [flexMsg],
        },
      })
      return true
    }

    if (type === 'news-published') {
      const liffUrl = this.buildLiffUrl('/member/news/1')
      const flexMsg = buildNewsPublishedFlex(
        {
          title:
            targetLocale === 'ja'
              ? 'Mr. Olympia 2026 総まとめ：歴史的な大躍進'
              : 'Toàn cảnh Mr. Olympia 2026: Những màn bứt phá lịch sử',
          summary:
            targetLocale === 'ja'
              ? 'オープン部門・クラシックフィジーク部門の最新ハイライトをお届けします。'
              : 'Tổng hợp điểm nhấn các hạng mục Open & Classic Physique tại đấu trường thể hình lớn nhất hành tinh.',
          category: 'fitness_news',
          publishedAt: targetLocale === 'ja' ? '2026/12/18' : '18/12/2026',
        },
        targetLocale,
        liffUrl,
        this.resolvePublicHttpsHeroUrl(this.getCoverImageUrl())
      )
      this.addMockOutbox({
        kind: 'multicast',
        recipient: LINE_MOCK_USER_ID,
        liffUrl,
        payload: {
          to: [LINE_MOCK_USER_ID],
          messages: [flexMsg],
        },
      })
      return true
    }

    return false
  }

  private createMockServiceSample(type: LineMockSample, targetLocale: LineMessageLocale): boolean {
    if (type === 'attendance-checkin') {
      const liffUrl = this.buildLiffUrl('/member/attendance')
      const flexMsg = buildAttendanceCheckinFlex(
        {
          checkinTime: targetLocale === 'ja' ? '2026/08/20 08:45' : '08:45 20/08/2026',
          branchName: targetLocale === 'ja' ? 'RoGym Central Branch' : 'RoGym Chi nhánh Trung Tâm',
        },
        targetLocale,
        liffUrl
      )
      this.addMockOutbox({
        kind: 'push',
        recipient: LINE_MOCK_USER_ID,
        liffUrl,
        payload: {
          to: LINE_MOCK_USER_ID,
          messages: [flexMsg],
        },
      })
      return true
    }

    if (type === 'subscription-expiring') {
      const renewUrl = this.buildLiffUrl('/member/profile')
      const detailUrl = this.buildLiffUrl('/member/profile')
      const flexMsg = buildSubscriptionExpiringFlex(
        {
          packageName: targetLocale === 'ja' ? 'Diamond 3ヶ月プラン' : 'Gói Diamond 3 Tháng',
          endDate: targetLocale === 'ja' ? '2026/08/25' : '25/08/2026',
        },
        targetLocale,
        renewUrl,
        detailUrl
      )
      this.addMockOutbox({
        kind: 'push',
        recipient: LINE_MOCK_USER_ID,
        liffUrl: renewUrl,
        payload: {
          to: LINE_MOCK_USER_ID,
          messages: [flexMsg],
        },
      })
      return true
    }

    if (type === 'payment-success') {
      const liffUrl = this.buildLiffUrl('/member/profile')
      const flexMsg = buildPaymentSuccessFlex(
        {
          packageName: targetLocale === 'ja' ? 'Diamond 3ヶ月プラン' : 'Gói Diamond 3 Tháng',
          amount: targetLocale === 'ja' ? 15000 : 2500000,
          paymentMethod: targetLocale === 'ja' ? 'クレジットカード' : 'VNPay QR',
          paymentCode: 'PAY-20260820-9988',
          paidAt: targetLocale === 'ja' ? '2026/08/20 08:30' : '08:30 20/08/2026',
        },
        targetLocale,
        liffUrl,
        this.getCoverImageUrl()
      )
      this.addMockOutbox({
        kind: 'push',
        recipient: LINE_MOCK_USER_ID,
        liffUrl,
        payload: {
          to: LINE_MOCK_USER_ID,
          messages: [flexMsg],
        },
      })
      return true
    }

    if (type === 'feedback-responded') {
      const liffUrl = this.buildLiffUrl('/member/feedback/101')
      const flexMsg = buildFeedbackRespondedFlex(
        {
          feedbackTitle:
            targetLocale === 'ja'
              ? 'シャワールームの設備について'
              : 'Góp ý về phòng tắm nóng lạnh',
          respondedAt: targetLocale === 'ja' ? '2026/08/20 11:15' : '11:15 20/08/2026',
          responderName: targetLocale === 'ja' ? 'RoGym 管理チーム' : 'Ban quản lý RoGym',
        },
        targetLocale,
        liffUrl
      )
      this.addMockOutbox({
        kind: 'push',
        recipient: LINE_MOCK_USER_ID,
        liffUrl,
        payload: {
          to: LINE_MOCK_USER_ID,
          messages: [flexMsg],
        },
      })
      return true
    }

    if (type === 'workout-plan-assigned') {
      const liffUrl = this.buildLiffUrl('/member/workout/plan')
      const flexMsg = buildWorkoutPlanAssignedFlex(
        {
          planName: targetLocale === 'ja' ? '上半身・下半身 4日スプリット' : 'Giáo án Tăng cơ 4 buổi/tuần',
          trainerName: 'Coach Alex',
          startDate: targetLocale === 'ja' ? '2026/08/20' : '20/08/2026',
          daysPerWeek: 4,
        },
        targetLocale,
        liffUrl
      )
      this.addMockOutbox({
        kind: 'push',
        recipient: LINE_MOCK_USER_ID,
        liffUrl,
        payload: {
          to: LINE_MOCK_USER_ID,
          messages: [flexMsg],
        },
      })
      return true
    }

    if (type === 'nutrition-plan-assigned') {
      const liffUrl = this.buildLiffUrl('/member/nutrition')
      const flexMsg = buildNutritionPlanAssignedFlex(
        {
          mode: 'assigned',
          planName: targetLocale === 'ja' ? '減量ハイプロテイン食' : 'Thực đơn Giảm mỡ Giàu đạm',
          goalType: 'fat_loss',
          trainerName: 'Coach Alex',
          startDate: targetLocale === 'ja' ? '2026/08/20' : '20/08/2026',
          mealCount: 4,
          macros: { calories: 1900, proteinG: 150, carbsG: 170, fatG: 55, waterMl: 2500 },
        },
        targetLocale,
        liffUrl
      )
      this.addMockOutbox({
        kind: 'push',
        recipient: LINE_MOCK_USER_ID,
        liffUrl,
        payload: {
          to: LINE_MOCK_USER_ID,
          messages: [flexMsg],
        },
      })
      return true
    }

    if (type === 'nutrition-advice') {
      const liffUrl = this.buildLiffUrl('/member/nutrition')
      const flexMsg = buildNutritionAdviceFlex(
        {
          topic: targetLocale === 'ja' ? 'トレーニング後のタンパク質補給' : 'Bổ sung đạm sau buổi tập',
          advice:
            targetLocale === 'ja'
              ? 'セッション後45分以内にタンパク質30gと消化の良い炭水化物を摂取しましょう。'
              : 'Trong vòng 45 phút sau tập nên nạp khoảng 30g protein kết hợp tinh bột hấp thu vừa.',
          trainerName: 'Coach Alex',
          macros: { calories: 2000, proteinG: 155, carbsG: 190, fatG: 60 },
          hasActiveNutritionPlan: true,
        },
        targetLocale,
        liffUrl
      )
      this.addMockOutbox({
        kind: 'push',
        recipient: LINE_MOCK_USER_ID,
        liffUrl,
        payload: {
          to: LINE_MOCK_USER_ID,
          messages: [flexMsg],
        },
      })
      return true
    }

    if (type === 'nutrition-meal-reminder') {
      const liffUrl = this.buildLiffUrl('/member/nutrition')
      const flexMsg = buildNutritionMealReminderFlex(
        {
          mealType: 'lunch',
          mealName:
            targetLocale === 'ja'
              ? '鶏むね肉グリル・玄米＆ブロッコリー'
              : 'Ức gà áp chảo, cơm gạo lứt & bông cải',
          macros: { calories: 580, proteinG: 54, carbsG: 58, fatG: 14 },
          items:
            targetLocale === 'ja'
              ? [
                  { foodName: '鶏むね肉グリル（皮なし）', quantity: 180, unit: 'g' },
                  { foodName: '玄米ごはん', quantity: 150, unit: 'g' },
                  { foodName: '茹でブロッコリー', quantity: 150, unit: 'g' },
                ]
              : [
                  { foodName: 'Ức gà phi lê áp chảo', quantity: 180, unit: 'g' },
                  { foodName: 'Cơm gạo lứt', quantity: 150, unit: 'g' },
                  { foodName: 'Bông cải xanh luộc', quantity: 150, unit: 'g' },
                ],
          notes:
            targetLocale === 'ja'
              ? '12:00 – 塩胡椒・レモン汁で下味をつけ、油を控えてグリル調理。'
              : '12:00 – Ướp gà với tiêu, tỏi, chanh; luộc bông cải giữ độ giòn.',
        },
        targetLocale,
        liffUrl
      )
      this.addMockOutbox({
        kind: 'push',
        recipient: LINE_MOCK_USER_ID,
        liffUrl,
        payload: {
          to: LINE_MOCK_USER_ID,
          messages: [flexMsg],
        },
      })
      return true
    }

    if (type === 'news-published') {
      const liffUrl = this.buildLiffUrl('/member/news/1')
      const flexMsg = buildNewsPublishedFlex(
        {
          title:
            targetLocale === 'ja'
              ? 'Mr. Olympia 2026 総まとめ：歴史的な大躍進'
              : 'Toàn cảnh Mr. Olympia 2026: Những màn bứt phá lịch sử',
          summary:
            targetLocale === 'ja'
              ? 'オープン部門・クラシックフィジーク部門の最新ハイライトをお届けします。'
              : 'Tổng hợp điểm nhấn các hạng mục Open & Classic Physique tại đấu trường thể hình lớn nhất hành tinh.',
          category: 'fitness_news',
          publishedAt: targetLocale === 'ja' ? '2026/12/18' : '18/12/2026',
        },
        targetLocale,
        liffUrl,
        this.resolvePublicHttpsHeroUrl(this.getCoverImageUrl())
      )
      this.addMockOutbox({
        kind: 'multicast',
        recipient: LINE_MOCK_USER_ID,
        liffUrl,
        payload: {
          to: [LINE_MOCK_USER_ID],
          messages: [flexMsg],
        },
      })
      return true
    }

    return false
  }

  private createMockMenuSample(type: LineMockSample, targetLocale: LineMessageLocale) {
    if (type === 'welcome') {
      const liffUrl = this.buildLiffUrl('/member')
      const flexMsg = buildWelcomeFlex(targetLocale, liffUrl, this.getCoverImageUrl())
      this.addMockOutbox({
        kind: 'reply',
        recipient: LINE_MOCK_USER_ID,
        liffUrl,
        payload: {
          messages: [flexMsg],
        },
      })
      return
    }

    if (type === 'help') {
      const liffUrl = this.buildLiffUrl('/member')
      const flexMsg = buildHelpAutoReplyFlex(targetLocale, liffUrl)
      this.addMockOutbox({
        kind: 'reply',
        recipient: LINE_MOCK_USER_ID,
        liffUrl,
        payload: {
          messages: [flexMsg],
        },
      })
      return
    }

    if (type === 'rich-menu') {
      this.addMockOutbox({
        kind: 'rich-menu',
        payload: {
          size: { width: 2500, height: 843 },
          selected: true,
          name: 'RoGym Member Menu',
          chatBarText: targetLocale === 'ja' ? 'RoGymメニュー' : 'Mở menu RoGym',
          areas: [
            this.richMenuArea(
              0,
              targetLocale === 'ja' ? 'スケジュール' : 'Lịch tập',
              this.buildLiffUrl('/member/workout/sessions')
            ),
            this.richMenuArea(
              625,
              targetLocale === 'ja' ? 'PT予約' : 'Đặt lịch',
              this.buildLiffUrl('/member/workout/sessions?book=1')
            ),
            this.richMenuArea(
              1250,
              targetLocale === 'ja' ? 'チェックイン' : 'Check-in',
              this.buildLiffUrl('/member/attendance')
            ),
            this.richMenuArea(
              1875,
              targetLocale === 'ja' ? 'マイページ' : 'Hồ sơ',
              this.buildLiffUrl('/member/profile')
            ),
          ],
        },
      })
    }
  }

  createMockSample(type: LineMockSample, locale?: LineMessageLocale) {
    this.assertMockEnabled()
    const targetLocale: LineMessageLocale = locale ?? this.getLocale()

    if (this.createMockTrainingSample(type, targetLocale)) return
    if (this.createMockServiceSample(type, targetLocale)) return
    this.createMockMenuSample(type, targetLocale)
  }

  async simulateMockEvent(type: 'follow' | 'unfollow') {
    this.assertMockEnabled()
    const event: LineWebhookEvent = {
      type,
      source: { type: 'user', userId: LINE_MOCK_USER_ID },
      ...(type === 'follow' ? { replyToken: `mock-reply-${Date.now()}` } : {}),
    }
    const body = Buffer.from(JSON.stringify({ events: [event] }))
    const signature = createHmac('sha256', LINE_MOCK_WEBHOOK_SECRET).update(body).digest('base64')
    return this.handleWebhook(body, signature)
  }

  async safePushTrainingSessionEvent(kind: TrainingLineEvent, sessionId: bigint) {
    try {
      return await this.pushTrainingSessionEvent(kind, sessionId)
    } catch (error) {
      this.logger.warn(
        `LINE training ${kind} push failed (sessionId=${sessionId.toString()}): ${this.describeError(error)}`
      )
      return false
    }
  }

  async safePushAttendanceCheckin(attendanceId: bigint) {
    try {
      return await this.pushAttendanceCheckin(attendanceId)
    } catch (error) {
      this.logger.warn(
        `LINE attendance check-in push failed (attendanceId=${attendanceId.toString()}): ${this.describeError(error)}`
      )
      return false
    }
  }

  async safePushSubscriptionExpiringReminder(subscriptionId: bigint) {
    try {
      return await this.pushSubscriptionExpiringReminder(subscriptionId)
    } catch (error) {
      this.logger.warn(
        `LINE subscription expiring reminder push failed (subscriptionId=${subscriptionId.toString()}): ${this.describeError(error)}`
      )
      return false
    }
  }

  async safePushPaymentSuccess(paymentId: bigint): Promise<boolean> {
    try {
      return await this.pushPaymentSuccess(paymentId)
    } catch (error) {
      this.logger.warn(
        `LINE payment success push failed (paymentId=${paymentId.toString()}): ${this.describeError(error)}`
      )
      return false
    }
  }

  async safePushTrainingSessionCompleted(sessionId: bigint): Promise<boolean> {
    try {
      return await this.pushTrainingSessionCompleted(sessionId)
    } catch (error) {
      this.logger.warn(
        `LINE training session completed push failed (sessionId=${sessionId.toString()}): ${this.describeError(error)}`
      )
      return false
    }
  }

  async safeMulticastNewsPublished(news: NewsLineBroadcastInput): Promise<NewsLineDispatchResult> {
    try {
      return await this.multicastNewsPublished(news)
    } catch (error) {
      this.logger.warn(
        `LINE news multicast failed (newsId=${news.newsId.toString()}): ${this.describeError(error)}`
      )
      return {
        eligibleRecipients: 0,
        sentBatches: 0,
        failedBatches: 1,
      }
    }
  }

  private async multicastNewsPublished(news: NewsLineBroadcastInput): Promise<NewsLineDispatchResult> {
    if (!this.canPushMessages()) {
      return {
        eligibleRecipients: 0,
        sentBatches: 0,
        failedBatches: 0,
        skippedReason: 'disabled',
      }
    }

    const users = await this.prisma.user.findMany({
      where: {
        status: UserStatus.active,
        deletedAt: null,
        lineId: { not: null },
        groups: {
          some: {
            group: {
              name: 'member',
              deletedAt: null,
            },
          },
        },
      },
      select: { lineId: true },
    })

    const lineIds = Array.from(
      new Set(
        users
          .map((u) => u.lineId?.trim())
          .filter((id): id is string => Boolean(id))
      )
    )

    if (lineIds.length === 0 && this.isMockEnabled()) {
      lineIds.push(LINE_MOCK_USER_ID)
    }

    if (lineIds.length === 0) {
      return {
        eligibleRecipients: 0,
        sentBatches: 0,
        failedBatches: 0,
        skippedReason: 'no_recipients',
      }
    }

    const locale = this.getLocale()
    const template = LINE_MESSAGE_TEMPLATES[locale]
    const liffUrl = this.buildLiffUrl(`/member/news/${news.newsId.toString()}`)
    const heroImageUrl = this.resolvePublicHttpsHeroUrl(news.coverImageUrl)

    let message: LineMessage
    try {
      message = buildNewsPublishedFlex(
        {
          title: news.title,
          summary: news.summary,
          category: news.category,
          publishedAt: this.formatDate(news.publishedAt, template.dateLocale),
        },
        locale,
        liffUrl,
        heroImageUrl
      )
    } catch (error) {
      this.logger.warn(
        `Flex builder failed for news.published (newsId=${news.newsId.toString()}): ${this.describeError(error)}, falling back to text`
      )
      message = this.withLiffButton(
        `[RoGym] ${news.title}\n${news.summary}`,
        template.detailButton,
        `/member/news/${news.newsId.toString()}`
      )
    }

    let sentBatches = 0
    let failedBatches = 0

    for (let i = 0; i < lineIds.length; i += LINE_MULTICAST_MAX_RECIPIENTS) {
      const batch = lineIds.slice(i, i + LINE_MULTICAST_MAX_RECIPIENTS)
      try {
        const ok = await this.multicastMessage(batch, [message])
        if (ok) {
          sentBatches += 1
        } else {
          failedBatches += 1
        }
      } catch (error) {
        failedBatches += 1
        this.logger.warn(
          `LINE news multicast batch failed (newsId=${news.newsId.toString()}, batchSize=${batch.length}): ${this.describeError(error)}`
        )
      }
    }

    return {
      eligibleRecipients: lineIds.length,
      sentBatches,
      failedBatches,
    }
  }

  async safePushFeedbackResponded(feedbackId: bigint): Promise<boolean> {
    try {
      return await this.pushFeedbackResponded(feedbackId)
    } catch (error) {
      this.logger.warn(
        `LINE feedback responded push failed (feedbackId=${feedbackId.toString()}): ${this.describeError(error)}`
      )
      return false
    }
  }

  /**
   * Kiểm tra xem môi trường hiện tại có thể dựng LIFF URL cho Flex Message hay không (Q2).
   */
  canBuildFlexLiffUrl(): boolean {
    return this.isMockEnabled() || Boolean(this.config.get<string>('LINE_LIFF_URL'))
  }

  /**
   * Dựng duy nhất 1 LineFlexMessage cho sự kiện buổi tập để tái sử dụng đồng thời ở Chat & LINE.
   */
  buildTrainingSessionFlexForEvent(
    kind: 'created' | 'updated' | 'cancelled' | 'completed',
    session: {
      sessionId: bigint
      startTime: Date
      trainer: { user: { fullName: string } }
      room?: { name: string } | null
      planDay?: { name: string } | null
    },
    locale?: LineMessageLocale
  ): LineFlexMessage {
    const targetLocale = locale ?? this.getLocale()
    if (kind === 'completed') {
      return this.buildTrainingCompletedFlexMessage(session, targetLocale)
    }
    return this.buildTrainingFlexMessage(
      kind,
      {
        sessionId: session.sessionId,
        startTime: session.startTime,
        trainer: session.trainer,
        room: { name: session.room?.name ?? '' },
        planDay: session.planDay,
      },
      targetLocale
    )
  }

  /**
   * Dựng LineFlexMessage khi PT gán giáo án tập luyện mới cho học viên.
   */
  buildWorkoutPlanAssignedFlexMessage(
    params: {
      planName: string
      trainerName: string
      startDate: Date
      daysPerWeek?: number
      notes?: string | null
    },
    locale?: LineMessageLocale
  ): LineFlexMessage {
    const targetLocale = locale ?? this.getLocale()
    const dateLocale = LINE_MESSAGE_TEMPLATES[targetLocale].dateLocale
    return buildWorkoutPlanAssignedFlex(
      {
        planName: params.planName,
        trainerName: params.trainerName,
        startDate: this.formatDate(params.startDate, dateLocale),
        daysPerWeek: params.daysPerWeek,
        notes: params.notes,
      },
      targetLocale,
      this.buildLiffUrl('/member/workout/plan')
    )
  }

  /**
   * Dựng LineFlexMessage khi PT gán hoặc chia sẻ giáo án dinh dưỡng cho học viên.
   */
  buildNutritionPlanAssignedFlexMessage(
    params: {
      mode: 'assigned' | 'shared'
      planName: string
      goalType: FlexNutritionGoalType
      trainerName: string
      startDate?: Date
      mealCount?: number
      macros?: MacroSummaryInput
      notes?: string | null
      memberHasActiveNutritionPlan?: boolean
    },
    locale?: LineMessageLocale
  ): LineFlexMessage {
    const targetLocale = locale ?? this.getLocale()
    const dateLocale = LINE_MESSAGE_TEMPLATES[targetLocale].dateLocale
    const canOpenNutrition =
      params.mode === 'assigned' || Boolean(params.memberHasActiveNutritionPlan)
    const redirectPath = canOpenNutrition ? '/member/nutrition' : '/member/chat'

    return buildNutritionPlanAssignedFlex(
      {
        mode: params.mode,
        planName: params.planName,
        goalType: params.goalType,
        trainerName: params.trainerName,
        startDate: params.startDate ? this.formatDate(params.startDate, dateLocale) : undefined,
        mealCount: params.mealCount,
        macros: params.macros,
        notes: params.notes,
        ctaKind: canOpenNutrition ? 'nutrition' : 'chat',
      },
      targetLocale,
      this.buildLiffUrl(redirectPath)
    )
  }

  /**
   * Dựng LineFlexMessage khi PT gửi thẻ tư vấn dinh dưỡng trong Chat.
   */
  buildNutritionAdviceFlexMessage(
    params: {
      topic: string
      advice: string
      trainerName: string
      macros?: MacroSummaryInput
      hasActiveNutritionPlan?: boolean
    },
    locale?: LineMessageLocale
  ): LineFlexMessage {
    const targetLocale = locale ?? this.getLocale()
    const redirectPath = params.hasActiveNutritionPlan ? '/member/nutrition' : '/member/chat'
    return buildNutritionAdviceFlex(
      {
        topic: params.topic,
        advice: params.advice,
        trainerName: params.trainerName,
        macros: params.macros,
        hasActiveNutritionPlan: params.hasActiveNutritionPlan,
      },
      targetLocale,
      this.buildLiffUrl(redirectPath)
    )
  }

  /**
   * Dựng LineFlexMessage cho thực đơn từng bữa ăn (dùng chung Cron tự động & PT gửi thủ công).
   */
  buildNutritionMealReminderFlexMessage(
    params: {
      mealType: FlexNutritionMealType
      mealName: string
      macros?: MacroSummaryInput
      items?: FlexNutritionMealItemInput[]
      portion?: string | null
      notes?: string | null
    },
    locale?: LineMessageLocale
  ): LineFlexMessage {
    const targetLocale = locale ?? this.getLocale()
    return buildNutritionMealReminderFlex(
      params,
      targetLocale,
      this.buildLiffUrl('/member/nutrition')
    )
  }

  /**
   * Đẩy Flex Message tới LINE của 1 user và trả về trạng thái gửi cụ thể cho UI/caller.
   */
  async safePushFlexToUser(
    userId: bigint,
    flexMessage: LineFlexMessage,
    contextLabel: string
  ): Promise<LineDeliveryStatus> {
    try {
      if (!this.canPushMessages()) return 'disabled'

      const user = await this.prisma.user.findUnique({
        where: { userId },
        select: { lineId: true, deletedAt: true },
      })
      if (!user || user.deletedAt || !user.lineId) return 'not_linked'

      const ok = await this.pushMessage(user.lineId, [flexMessage])
      return ok ? 'sent' : 'failed'
    } catch (error) {
      this.logger.warn(
        `LINE flex push failed (${contextLabel}, userId=${userId.toString()}): ${this.describeError(error)}`
      )
      return 'failed'
    }
  }

  async safeAssignRichMenu(lineUserId: string): Promise<boolean> {
    try {
      return await this.assignRichMenu(lineUserId)
    } catch (error) {
      this.logger.warn(
        `LINE Rich Menu assignment failed for user ${lineUserId}: ${this.describeError(error)}`
      )
      return false
    }
  }

  async assignRichMenu(lineUserId: string): Promise<boolean> {
    if (!lineUserId) return false

    const richMenuId = this.config.get<string>('LINE_RICH_MENU_ID')
    if (!richMenuId) return false

    if (this.isMockEnabled()) {
      this.addMockOutbox({
        kind: 'rich-menu',
        recipient: lineUserId,
        payload: { userId: lineUserId, richMenuId },
      })
      return true
    }

    const token = this.config.get<string>('LINE_CHANNEL_ACCESS_TOKEN')
    if (!this.isMessagingEnabled() || !token) return false

    const res = await fetch(`https://api.line.me/v2/bot/user/${lineUserId}/richmenu/${richMenuId}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })

    if (!res.ok) {
      const detail = await res.text().catch(() => '<no body>')
      this.logger.warn(`LINE assign rich menu failed (${res.status}): ${detail}`)
      return false
    }
    return true
  }

  async safeUnsend(messageId: string): Promise<boolean> {
    try {
      return await this.unsend(messageId)
    } catch (error) {
      this.logger.warn(
        `LINE unsend failed (messageId=${messageId}): ${this.describeError(error)}`
      )
      return false
    }
  }

  async unsend(messageId: string): Promise<boolean> {
    if (!messageId) {
      throw new BadRequestException({
        success: false,
        code: 'LINE_UNSEND_MESSAGE_ID_REQUIRED',
        message: 'messageId khong duoc de rong',
      })
    }

    if (this.isMockEnabled()) {
      this.addMockOutbox({
        kind: 'unsend',
        recipient: 'system',
        payload: { messageId },
      })
      return true
    }

    const token = this.config.get<string>('LINE_CHANNEL_ACCESS_TOKEN')
    if (!this.isMessagingEnabled() || !token) return false

    const res = await fetch('https://api.line.me/v2/bot/message/unsend', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ messageId }),
    })

    if (!res.ok) {
      const detail = await res.text().catch(() => '<no body>')
      this.logger.warn(`LINE unsend failed (${res.status}): ${detail}`)
      return false
    }
    return true
  }

  @Cron('* * * * *', { timeZone: 'Asia/Ho_Chi_Minh' })
  async sendUpcomingSessionReminders() {
    await this.sendSessionReminder(this.getReminderMinutes(), 'reminder')
    await this.sendSessionReminder(0, 'starting')
  }

  private async sendSessionReminder(
    reminderMinutes: number,
    kind: Extract<TrainingLineEvent, 'reminder' | 'starting'>
  ) {
    const target = Date.now() + reminderMinutes * 60 * 1000
    const from = new Date(target - 30 * 1000)
    const to = new Date(target + 30 * 1000)

    const sessions = await this.prisma.trainingSession.findMany({
      where: {
        deletedAt: null,
        status: TrainingSessionStatus.scheduled,
        startTime: { gte: from, lte: to },
        member: {
          user: {
            deletedAt: null,
          },
        },
      },
      include: {
        member: { select: { userId: true, user: { select: { lineId: true, fullName: true } } } },
        trainer: { select: { user: { select: { fullName: true } } } },
        room: { select: { name: true } },
        planDay: { select: { name: true } },
      },
      take: 100,
    })

    for (const session of sessions) {
      const created = await this.notifications.safeNotifyUser(session.member.userId, {
        type: kind === 'reminder' ? 'training.reminder' : 'training.starting',
        title: kind === 'reminder' ? 'Sap den gio tap' : 'Den gio tap',
        message:
          kind === 'reminder'
            ? `Buoi tap voi PT ${session.trainer.user.fullName} se bat dau sau ${reminderMinutes} phut.`
            : `Buoi tap voi PT ${session.trainer.user.fullName} bat dau ngay bay gio.`,
        resourceType: 'training_session',
        resourceId: session.sessionId.toString(),
        metadata: { trainerName: session.trainer.user.fullName, reminderMinutes },
        dedupeKey:
          kind === 'reminder'
            ? `training:${session.sessionId.toString()}:reminder:${reminderMinutes}`
            : `training:${session.sessionId.toString()}:starting`,
      })
      if (created) {
        await this.safePushTrainingSessionEvent(kind, session.sessionId)
      }
    }
  }

  private async handleEvent(event: LineWebhookEvent) {
    const lineUserId = event.source?.type === 'user' ? event.source.userId : undefined
    if (!lineUserId) return

    const locale = this.getLocale()

    if (event.type === 'follow' && event.replyToken) {
      let message: LineMessage
      try {
        message = buildWelcomeFlex(locale, this.buildLiffUrl('/member'), this.getCoverImageUrl())
      } catch (error) {
        this.logger.warn(
          `Flex builder failed for webhook.follow: ${this.describeError(error)}, falling back to text`
        )
        const template = this.getMessageTemplate()
        message = this.withLiffButton(template.followText, template.followButton, '/member')
      }
      await this.replyMessage(event.replyToken, [message])
      await this.safeAssignRichMenu(lineUserId)
      return
    }

    if (event.type === 'unfollow') {
      const result = await this.prisma.user.updateMany({
        where: { lineId: lineUserId, deletedAt: null },
        data: { lineId: null },
      })
      if (result.count > 0) {
        this.logger.log(`LINE user ${lineUserId} unfollowed; unlinked ${result.count} app user(s)`)
      }
      return
    }

    if (event.type === 'message' && event.replyToken) {
      let message: LineMessage
      try {
        message = buildHelpAutoReplyFlex(locale, this.buildLiffUrl('/member'))
      } catch (error) {
        this.logger.warn(
          `Flex builder failed for webhook.message: ${this.describeError(error)}, falling back to text`
        )
        const template = this.getMessageTemplate()
        message = this.withLiffButton(template.helpText, template.helpButton, '/member')
      }
      await this.replyMessage(event.replyToken, [message])
    }
  }

  private async pushTrainingSessionEvent(kind: TrainingLineEvent, sessionId: bigint) {
    if (!this.canPushMessages()) return false

    const session = await this.prisma.trainingSession.findFirst({
      where: { sessionId, deletedAt: null },
      include: {
        member: { select: { userId: true, user: { select: { lineId: true, fullName: true } } } },
        trainer: { select: { user: { select: { fullName: true } } } },
        room: { select: { name: true } },
        planDay: { select: { name: true } },
      },
    })
    if (!session?.member.user.lineId) return false
    if (kind === 'reminder' && session.status !== TrainingSessionStatus.scheduled) return false

    const locale = this.getLocale()
    let message: LineMessage

    try {
      message = this.buildTrainingFlexMessage(kind, session, locale)
    } catch (error) {
      this.logger.warn(
        `Flex builder failed for training.${kind} (sessionId=${sessionId.toString()}): ${this.describeError(error)}, falling back to text`
      )
      message = this.buildTrainingLegacyTextMessage(kind, session, locale)
    }

    return this.pushMessage(session.member.user.lineId, [message])
  }

  private buildTrainingFlexMessage(
    kind: TrainingLineEvent,
    session: {
      sessionId: bigint
      startTime: Date
      trainer: { user: { fullName: string } }
      room: { name: string }
      planDay?: { name: string } | null
    },
    locale: LineMessageLocale
  ): LineFlexMessage {
    const template = this.getMessageTemplate()
    const when = this.formatDateTime(session.startTime, template.dateLocale)
    const sessionName = session.planDay?.name
    const trainerName = session.trainer.user.fullName
    const roomName = session.room.name
    const redirectUrl = this.buildLiffUrl(this.buildTrainingRedirect(session.sessionId))

    switch (kind) {
      case 'created':
        return buildTrainingBookingCreatedFlex(
          { sessionName, when, trainerName, roomName },
          locale,
          redirectUrl,
          this.getCoverImageUrl()
        )
      case 'updated':
        return buildTrainingBookingUpdatedFlex(
          { sessionName, when, trainerName, roomName },
          locale,
          redirectUrl
        )
      case 'cancelled':
        return buildTrainingBookingCancelledFlex(
          { sessionName, when, trainerName },
          locale,
          this.buildLiffUrl('/member/workout/sessions')
        )
      case 'reminder':
        return buildTrainingReminderFlex(
          {
            sessionName,
            when,
            trainerName,
            roomName,
            reminderMinutes: this.getReminderMinutes(),
          },
          locale,
          redirectUrl
        )
      case 'starting':
        return buildTrainingStartingFlex(
          { sessionName, when, trainerName, roomName },
          locale,
          redirectUrl
        )
    }
  }

  private buildTrainingLegacyTextMessage(
    kind: TrainingLineEvent,
    session: {
      sessionId: bigint
      startTime: Date
      trainer: { user: { fullName: string } }
      room: { name: string }
      planDay?: { name: string } | null
    },
    locale: LineMessageLocale
  ): LineMessage {
    const template = LINE_MESSAGE_TEMPLATES[locale]
    const text = this.buildTrainingText(kind, {
      trainerName: session.trainer.user.fullName,
      roomName: session.room.name,
      startTime: session.startTime,
      reminderMinutes: this.getReminderMinutes(),
      sessionName: session.planDay?.name,
    })
    const redirect =
      kind === 'cancelled'
        ? '/member/workout/sessions'
        : this.buildTrainingRedirect(session.sessionId)
    return this.withLiffButton(text, template.detailButton, redirect)
  }

  private async pushAttendanceCheckin(attendanceId: bigint) {
    if (!this.canPushMessages()) return false

    const attendance = await this.prisma.attendanceLog.findFirst({
      where: { attendanceId },
      include: {
        member: { select: { user: { select: { lineId: true } } } },
      },
    })
    if (!attendance?.member.user.lineId) return false

    const locale = this.getLocale()
    let message: LineMessage

    try {
      message = this.buildAttendanceFlexMessage(attendance, locale)
    } catch (error) {
      this.logger.warn(
        `Flex builder failed for attendance.checkin (attendanceId=${attendanceId.toString()}): ${this.describeError(error)}, falling back to text`
      )
      message = this.buildAttendanceLegacyTextMessage(locale)
    }

    return this.pushMessage(attendance.member.user.lineId, [message])
  }

  private buildAttendanceFlexMessage(
    attendance: { startTime: Date },
    locale: LineMessageLocale
  ): LineFlexMessage {
    const template = this.getMessageTemplate()
    const checkinTime = this.formatDateTime(attendance.startTime, template.dateLocale)
    return buildAttendanceCheckinFlex(
      { checkinTime },
      locale,
      this.buildLiffUrl('/member/attendance')
    )
  }

  private buildAttendanceLegacyTextMessage(locale: LineMessageLocale): LineMessage {
    const template = LINE_MESSAGE_TEMPLATES[locale]
    return this.withLiffButton(
      template.attendanceCheckin,
      template.detailButton,
      '/member/attendance'
    )
  }

  private async pushSubscriptionExpiringReminder(subscriptionId: bigint) {
    if (!this.canPushMessages()) return false

    const subscription = await this.prisma.subscription.findFirst({
      where: { subscriptionId, deletedAt: null },
      include: {
        package: { select: { name: true } },
        member: { select: { user: { select: { lineId: true } } } },
      },
    })
    if (!subscription?.member.user.lineId) return false

    const locale = this.getLocale()
    let message: LineMessage

    try {
      message = this.buildSubscriptionExpiringFlexMessage(subscription, locale)
    } catch (error) {
      this.logger.warn(
        `Flex builder failed for subscription.expiring_soon (subscriptionId=${subscriptionId.toString()}): ${this.describeError(error)}, falling back to text`
      )
      message = this.buildSubscriptionExpiringLegacyTextMessage(subscription, locale)
    }

    return this.pushMessage(subscription.member.user.lineId, [message])
  }

  private buildSubscriptionExpiringFlexMessage(
    subscription: { endDate: Date; package?: { name: string } | null },
    locale: LineMessageLocale
  ): LineFlexMessage {
    const template = this.getMessageTemplate()
    const endDateFormatted = this.formatDate(subscription.endDate, template.dateLocale)
    return buildSubscriptionExpiringFlex(
      {
        packageName: subscription.package?.name ?? 'Gói tập',
        endDate: endDateFormatted,
      },
      locale,
      this.buildLiffUrl('/member/subscription/current'),
      this.buildLiffUrl('/member/profile')
    )
  }

  private buildSubscriptionExpiringLegacyTextMessage(
    subscription: { endDate: Date; package?: { name: string } | null },
    locale: LineMessageLocale
  ): LineMessage {
    const template = LINE_MESSAGE_TEMPLATES[locale]
    const endDateFormatted = this.formatDate(subscription.endDate, template.dateLocale)
    const text = template.subscriptionExpiring({
      packageName: subscription.package?.name ?? 'Gói tập',
      endDate: endDateFormatted,
    })
    return this.withLiffButton(text, template.renewButton, '/member/subscription/current')
  }

  private async pushPaymentSuccess(paymentId: bigint): Promise<boolean> {
    if (!this.canPushMessages()) return false

    const payment = await this.prisma.payment.findFirst({
      where: { paymentId },
      include: {
        subscription: {
          include: {
            package: { select: { name: true } },
          },
        },
        member: {
          select: {
            user: { select: { lineId: true } },
          },
        },
      },
    })
    if (!payment?.member.user.lineId) return false

    const locale = this.getLocale()
    let message: LineMessage

    try {
      message = this.buildPaymentSuccessFlexMessage(payment, locale)
    } catch (error) {
      this.logger.warn(
        `Flex builder failed for payment.success (paymentId=${paymentId.toString()}): ${this.describeError(error)}, falling back to text`
      )
      message = this.buildPaymentSuccessLegacyTextMessage(payment, locale)
    }

    return this.pushMessage(payment.member.user.lineId, [message])
  }

  private buildPaymentSuccessFlexMessage(
    payment: {
      amount: { toString(): string } | number | string
      method: string
      transactionReference?: string | null
      paymentId: bigint
      paidAt?: Date | null
      subscription?: { package?: { name: string } | null } | null
    },
    locale: LineMessageLocale
  ): LineFlexMessage {
    const template = this.getMessageTemplate()
    const packageName = payment.subscription?.package?.name ?? 'Gói tập hội viên'
    const paymentCode = payment.transactionReference || payment.paymentId.toString()
    const paidAtFormatted = payment.paidAt
      ? this.formatDateTime(payment.paidAt, template.dateLocale)
      : undefined
    return buildPaymentSuccessFlex(
      {
        packageName,
        amount: payment.amount.toString(),
        paymentMethod: payment.method,
        paymentCode,
        paidAt: paidAtFormatted,
      },
      locale,
      this.buildLiffUrl('/member/subscription/current'),
      this.getCoverImageUrl()
    )
  }

  private buildPaymentSuccessLegacyTextMessage(
    payment: {
      amount: { toString(): string } | number | string
      method: string
      transactionReference?: string | null
      paymentId: bigint
      subscription?: { package?: { name: string } | null } | null
    },
    locale: LineMessageLocale
  ): LineMessage {
    const template = LINE_MESSAGE_TEMPLATES[locale]
    const packageName = payment.subscription?.package?.name ?? 'Gói tập hội viên'
    const formattedAmount = formatAmount(payment.amount.toString(), locale)
    const text = template.paymentSuccess({
      packageName,
      amount: formattedAmount,
      paymentMethod: payment.method,
      paymentCode: payment.transactionReference || payment.paymentId.toString(),
    })
    return this.withLiffButton(text, template.detailButton, '/member/subscription/current')
  }

  private async pushTrainingSessionCompleted(sessionId: bigint): Promise<boolean> {
    if (!this.canPushMessages()) return false

    const session = await this.prisma.trainingSession.findFirst({
      where: { sessionId, deletedAt: null },
      include: {
        member: { select: { userId: true, user: { select: { lineId: true, fullName: true } } } },
        trainer: { select: { user: { select: { fullName: true } } } },
        room: { select: { name: true } },
        planDay: { select: { name: true } },
      },
    })
    if (!session?.member.user.lineId) return false

    const locale = this.getLocale()
    let message: LineMessage

    try {
      message = this.buildTrainingCompletedFlexMessage(session, locale)
    } catch (error) {
      this.logger.warn(
        `Flex builder failed for training.completed (sessionId=${sessionId.toString()}): ${this.describeError(error)}, falling back to text`
      )
      message = this.buildTrainingCompletedLegacyTextMessage(session, locale)
    }

    return this.pushMessage(session.member.user.lineId, [message])
  }

  private buildTrainingCompletedFlexMessage(
    session: {
      sessionId: bigint
      startTime: Date
      trainer: { user: { fullName: string } }
      room?: { name: string } | null
      planDay?: { name: string } | null
    },
    locale: LineMessageLocale
  ): LineFlexMessage {
    const template = this.getMessageTemplate()
    const when = this.formatDateTime(session.startTime, template.dateLocale)
    const sessionName = session.planDay?.name
    const trainerName = session.trainer.user.fullName
    const roomName = session.room?.name
    const reviewUrl = this.buildLiffUrl('/member/feedback/send')
    const historyUrl = this.buildLiffUrl('/member/workout/sessions')

    return buildTrainingCompletedFlex(
      { sessionName, when, trainerName, roomName },
      locale,
      reviewUrl,
      historyUrl
    )
  }

  private buildTrainingCompletedLegacyTextMessage(
    session: {
      trainer: { user: { fullName: string } }
      planDay?: { name: string } | null
    },
    locale: LineMessageLocale
  ): LineMessage {
    const template = LINE_MESSAGE_TEMPLATES[locale]
    const text = template.trainingCompleted({
      trainerName: session.trainer.user.fullName,
      sessionName: session.planDay?.name,
    })
    return this.withLiffButton(text, template.reviewButton, '/member/feedback/send')
  }

  private async pushFeedbackResponded(feedbackId: bigint): Promise<boolean> {
    if (!this.canPushMessages()) return false

    const feedback = await this.prisma.feedback.findFirst({
      where: { feedbackId, deletedAt: null },
      include: {
        member: { select: { user: { select: { lineId: true } } } },
        handledByStaff: { select: { user: { select: { fullName: true } } } },
      },
    })
    if (!feedback?.member.user.lineId) return false

    const locale = this.getLocale()
    let message: LineMessage

    try {
      message = this.buildFeedbackRespondedFlexMessage(feedback, locale)
    } catch (error) {
      this.logger.warn(
        `Flex builder failed for feedback.responded (feedbackId=${feedbackId.toString()}): ${this.describeError(error)}, falling back to text`
      )
      message = this.buildFeedbackRespondedLegacyTextMessage(feedback, locale)
    }

    return this.pushMessage(feedback.member.user.lineId, [message])
  }

  private buildFeedbackRespondedFlexMessage(
    feedback: {
      content: string
      handledAt?: Date | null
      resolutionNote?: string | null
      handledByStaff?: { user: { fullName: string } } | null
    },
    locale: LineMessageLocale
  ): LineFlexMessage {
    const template = this.getMessageTemplate()
    const respondedAt = feedback.handledAt
      ? this.formatDateTime(feedback.handledAt, template.dateLocale)
      : this.formatDateTime(new Date(), template.dateLocale)
    const feedbackTitle = formatFeedbackTitle(feedback.content)
    const responderName = feedback.handledByStaff?.user.fullName

    return buildFeedbackRespondedFlex(
      {
        feedbackTitle,
        respondedAt,
        responderName,
      },
      locale,
      this.buildLiffUrl('/member/feedback')
    )
  }

  private buildFeedbackRespondedLegacyTextMessage(
    feedback: {
      content: string
    },
    locale: LineMessageLocale
  ): LineMessage {
    const template = LINE_MESSAGE_TEMPLATES[locale]
    const feedbackTitle = formatFeedbackTitle(feedback.content)
    const text = template.feedbackResponded({ feedbackTitle })
    return this.withLiffButton(text, template.feedbackButton, '/member/feedback')
  }

  private buildTrainingText(
    kind: TrainingLineEvent,
    session: {
      trainerName: string
      roomName: string
      startTime: Date
      reminderMinutes: number
      sessionName?: string
    }
  ) {
    const template = this.getMessageTemplate()
    const when = this.formatDateTime(session.startTime, template.dateLocale)
    return template.training[kind]({ ...session, when })
  }

  private withLiffButton(text: string, label: string, redirectPath: string): LineMessage {
    return {
      type: 'text',
      text,
      quickReply: {
        items: [
          {
            type: 'action',
            action: {
              type: 'uri',
              label,
              uri: this.buildLiffUrl(redirectPath),
            },
          },
        ],
      },
    }
  }

  private buildLiffUrl(redirectPath: string) {
    if (this.isMockEnabled()) {
      const url = new URL('/liff', this.config.get<string>('CLIENT_URL') ?? 'http://localhost:5173')
      url.searchParams.set('redirect', redirectPath)
      return url.toString()
    }

    const base = this.config.get<string>('LINE_LIFF_URL')
    if (!base) throw new Error('LINE_LIFF_URL is required when LINE messaging is enabled')
    const url = new URL(base)
    url.searchParams.set('redirect', redirectPath)
    return url.toString()
  }

  private async replyMessage(replyToken: string, messages: LineMessage[]) {
    return this.postLine('reply', { replyToken, messages })
  }

  private async pushMessage(to: string, messages: LineMessage[]) {
    return this.postLine('push', { to, messages })
  }

  private async multicastMessage(to: string[], messages: LineMessage[]) {
    return this.postLine('multicast', { to, messages })
  }

  private async postLine(endpoint: 'reply' | 'push' | 'multicast', body: unknown) {
    if (this.isMockEnabled()) {
      const payload = structuredClone(body) as Record<string, unknown>
      this.addMockOutbox({
        kind: endpoint,
        recipient: this.getMockRecipient(endpoint, payload),
        payload,
        liffUrl: this.findLiffUrl(payload),
      })
      return true
    }

    const token = this.config.get<string>('LINE_CHANNEL_ACCESS_TOKEN')
    if (!this.isMessagingEnabled() || !token) return false

    const res = await fetch(`https://api.line.me/v2/bot/message/${endpoint}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    })

    if (!res.ok) {
      const detail = await res.text().catch(() => '<no body>')
      this.logger.warn(`LINE ${endpoint} failed (${res.status}): ${detail}`)
      return false
    }
    return true
  }

  private assertValidSignature(rawBody: Buffer, signature?: string) {
    const secret = this.isMockEnabled()
      ? LINE_MOCK_WEBHOOK_SECRET
      : this.config.get<string>('LINE_CHANNEL_SECRET')
    if (!secret || !signature) {
      throw new UnauthorizedException({
        success: false,
        code: 'LINE_WEBHOOK_SIGNATURE_REQUIRED',
        message: 'LINE webhook signature khong hop le',
      })
    }

    const expected = createHmac('sha256', secret).update(rawBody).digest('base64')
    const actualBuffer = Buffer.from(signature)
    const expectedBuffer = Buffer.from(expected)
    if (
      actualBuffer.length !== expectedBuffer.length ||
      !timingSafeEqual(actualBuffer, expectedBuffer)
    ) {
      throw new UnauthorizedException({
        success: false,
        code: 'LINE_WEBHOOK_SIGNATURE_INVALID',
        message: 'LINE webhook signature khong hop le',
      })
    }
  }

  private isMessagingEnabled() {
    return this.isMockEnabled() || this.config.get<string>('LINE_MESSAGING_ENABLED') === 'true'
  }

  private canPushMessages() {
    if (this.isMockEnabled()) return true
    return (
      this.isMessagingEnabled() &&
      !!this.config.get<string>('LINE_CHANNEL_ACCESS_TOKEN') &&
      !!this.config.get<string>('LINE_LIFF_URL')
    )
  }

  private getReminderMinutes() {
    const value = this.config.get<number>('LINE_REMINDER_MINUTES') ?? 30
    return Number.isFinite(value) && value > 0 ? value : 30
  }

  private buildTrainingRedirect(sessionId: bigint) {
    return `/member/workout/sessions?sessionId=${sessionId.toString()}`
  }

  private getCoverImageUrl(): string | undefined {
    const customUrl = this.config.get<string>('LINE_COVER_IMAGE_URL')
    if (customUrl) return customUrl

    const clientUrl = this.config.get<string>('CLIENT_URL')
    if (clientUrl) {
      return `${clientUrl.replace(/\/$/, '')}/cover_photo.jpg`
    }
    return undefined
  }

  /**
   * Giải phân giải URL ảnh bìa đảm bảo là HTTPS công khai hợp lệ cho LINE Flex hero.
   * Không bao giờ trả về http://localhost hoặc đường dẫn tương đối cho LINE API thật.
   */
  private resolvePublicHttpsHeroUrl(coverImageUrl?: string | null): string | undefined {
    const isPublicHttps = (candidate?: string | null): string | undefined => {
      if (!candidate) return undefined
      const trimmed = candidate.trim()
      if (!trimmed) return undefined
      try {
        const parsed = new URL(trimmed)
        if (parsed.protocol !== 'https:') return undefined
        if (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1') return undefined
        return parsed.toString()
      } catch {
        return undefined
      }
    }

    const directHttps = isPublicHttps(coverImageUrl)
    if (directHttps) return directHttps

    if (coverImageUrl?.trim().startsWith('/uploads/')) {
      const publicApiBase = isPublicHttps(this.config.get<string>('PUBLIC_API_URL'))
      if (publicApiBase) {
        return `${publicApiBase.replace(/\/$/, '')}${coverImageUrl.trim()}`
      }
    }

    return isPublicHttps(this.config.get<string>('LINE_COVER_IMAGE_URL'))
  }

  getLocale(): LineMessageLocale {
    const locale = this.config.get<string>('LINE_MESSAGE_LOCALE')
    return locale === 'ja' ? 'ja' : 'vi'
  }

  private getMessageTemplate() {
    return LINE_MESSAGE_TEMPLATES[this.getLocale()]
  }

  private formatDateTime(value: Date, locale: string) {
    return new Intl.DateTimeFormat(locale, {
      timeZone: 'Asia/Ho_Chi_Minh',
      hour: '2-digit',
      minute: '2-digit',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }).format(value)
  }

  private formatDate(value: Date, locale: string) {
    return new Intl.DateTimeFormat(locale, {
      timeZone: 'Asia/Ho_Chi_Minh',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }).format(value)
  }

  private describeError(error: unknown) {
    if (error instanceof Error) return error.message
    return String(error)
  }

  private assertMockEnabled() {
    if (!this.isMockEnabled()) {
      throw new Error('LINE Mock is disabled')
    }
  }

  private getMockRecipient(
    endpoint: 'reply' | 'push' | 'multicast',
    payload: Record<string, unknown>
  ) {
    if (endpoint === 'multicast') {
      const recipients = payload.to
      if (Array.isArray(recipients) && recipients.length > 0) {
        return recipients.length === 1
          ? String(recipients[0])
          : `${String(recipients[0])} (+${recipients.length - 1})`
      }
      return 'unknown'
    }
    const key = endpoint === 'reply' ? 'replyToken' : 'to'
    return typeof payload[key] === 'string' ? payload[key] : 'unknown'
  }

  private addMockOutbox(entry: Omit<LineMockOutboxMessage, 'id' | 'createdAt'>) {
    this.mockOutbox.push({
      id: `${Date.now()}-${this.mockOutbox.length + 1}`,
      createdAt: new Date().toISOString(),
      ...entry,
    })
  }

  private richMenuArea(x: number, label: string, uri: string) {
    return {
      bounds: { x, y: 0, width: 625, height: 843 },
      action: { type: 'uri', label, uri },
    }
  }

  private findLiffUrl(payload: Record<string, unknown>): string | undefined {
    const messages = payload.messages
    if (!Array.isArray(messages)) return undefined

    const extractUri = (obj: unknown): string | undefined => {
      if (!obj || typeof obj !== 'object') return undefined
      if (Array.isArray(obj)) {
        for (const item of obj) {
          const found = extractUri(item)
          if (found) return found
        }
        return undefined
      }
      const record = obj as Record<string, unknown>
      if (
        record.action &&
        typeof record.action === 'object' &&
        typeof (record.action as Record<string, unknown>).uri === 'string'
      ) {
        return (record.action as Record<string, unknown>).uri as string
      }
      for (const key of Object.keys(record)) {
        const found = extractUri(record[key])
        if (found) return found
      }
      return undefined
    }

    return extractUri(messages)
  }
}

function formatFeedbackTitle(content?: string): string | undefined {
  if (!content) return undefined
  return content.length > 30 ? `${content.slice(0, 30)}...` : content
}

