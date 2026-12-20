import { Injectable, Logger } from '@nestjs/common'
import { ChatGateway } from '../chat/chat.gateway'
import { ChatService } from '../chat/chat.service'
import { LineFlexMessage } from '../line-messaging/line-flex-builder'
import { LineMessagingService } from '../line-messaging/line-messaging.service'
import { NotificationsService } from '../notifications/notifications.service'
import { SessionRow } from './training.types'

@Injectable()
export class TrainingSessionNotificationService {
  private readonly logger = new Logger(TrainingSessionNotificationService.name)

  constructor(
    private readonly notifications: NotificationsService,
    private readonly lineMessaging: LineMessagingService,
    private readonly chatService: ChatService,
    private readonly chatGateway: ChatGateway
  ) {}

  async notifyCreated(session: SessionRow, actorUserId: bigint) {
    const sessionTitle = session.planDay?.name ? ` "${session.planDay.name}"` : ''
    const payload = {
      type: 'training.created',
      title: 'Lich tap moi',
      message: `Ban co lich tap${sessionTitle} voi PT ${session.trainer.user.fullName}.`,
      resourceType: 'training_session',
      resourceId: session.sessionId.toString(),
      metadata: { trainerName: session.trainer.user.fullName, sessionName: session.planDay?.name },
      dedupeKey: `training:${session.sessionId.toString()}:created`,
    }
    await this.notifications.safeNotifyUser(session.member.userId, payload)
    const senderUserId =
      actorUserId === session.member.userId ? session.member.userId : session.trainer.userId
    await this.dispatchSessionFlex('created', session, senderUserId)
    await this.notifications.safeNotifyManyUsers(
      [session.trainer.userId],
      {
        ...payload,
        message: `Ban co lich tap moi${sessionTitle} voi hoi vien ${session.member.user.fullName}.`,
        metadata: { memberName: session.member.user.fullName, sessionName: session.planDay?.name },
      },
      { excludeActorUserId: actorUserId }
    )
  }

  async notifyUpdated(before: SessionRow, after: SessionRow, actorUserId: bigint) {
    const changed =
      before.startTime.getTime() !== after.startTime.getTime() ||
      before.endTime?.getTime() !== after.endTime?.getTime() ||
      before.roomId !== after.roomId ||
      before.trainerStaffId !== after.trainerStaffId
    if (!changed) return

    const sessionTitle = after.planDay?.name ? ` "${after.planDay.name}"` : ''
    const memberPayload = {
      type: 'training.updated',
      title: 'Lich tap da cap nhat',
      message: `Lich tap${sessionTitle} voi PT ${after.trainer.user.fullName} da duoc cap nhat.`,
      resourceType: 'training_session',
      resourceId: after.sessionId.toString(),
      metadata: { trainerName: after.trainer.user.fullName, sessionName: after.planDay?.name },
      dedupeKey: `training:${after.sessionId.toString()}:updated:${after.startTime.getTime()}:${after.roomId?.toString() ?? 'none'}:${after.trainerStaffId.toString()}`,
    }
    await this.notifications.safeNotifyManyUsers([after.member.userId], memberPayload, {
      excludeActorUserId: actorUserId,
    })
    const senderUserId =
      actorUserId === after.member.userId ? after.member.userId : after.trainer.userId
    await this.dispatchSessionFlex('updated', after, senderUserId)
    await this.notifications.safeNotifyManyUsers(
      [before.trainer.userId, after.trainer.userId],
      {
        ...memberPayload,
        message: `Lich tap${sessionTitle} voi hoi vien ${after.member.user.fullName} da duoc cap nhat.`,
        metadata: { memberName: after.member.user.fullName, sessionName: after.planDay?.name },
      },
      { excludeActorUserId: actorUserId }
    )
  }

  async notifyCancelled(session: SessionRow, actorUserId: bigint) {
    const sessionTitle = session.planDay?.name ? ` "${session.planDay.name}"` : ''
    const memberPayload = {
      type: 'training.cancelled',
      title: 'Lich tap da huy',
      message: `Lich tap${sessionTitle} voi PT ${session.trainer.user.fullName} da duoc huy.`,
      resourceType: 'training_session',
      resourceId: session.sessionId.toString(),
      metadata: { trainerName: session.trainer.user.fullName, sessionName: session.planDay?.name },
      dedupeKey: `training:${session.sessionId.toString()}:cancelled`,
    }
    await this.notifications.safeNotifyManyUsers([session.member.userId], memberPayload, {
      excludeActorUserId: actorUserId,
    })
    const senderUserId =
      actorUserId === session.member.userId ? session.member.userId : session.trainer.userId
    await this.dispatchSessionFlex('cancelled', session, senderUserId)
    await this.notifications.safeNotifyManyUsers(
      [session.trainer.userId],
      {
        ...memberPayload,
        message: `Lich tap${sessionTitle} voi hoi vien ${session.member.user.fullName} da duoc huy.`,
        metadata: { memberName: session.member.user.fullName, sessionName: session.planDay?.name },
      },
      { excludeActorUserId: actorUserId }
    )
  }

  async notifyCompleted(session: SessionRow) {
    const planDaySuffix = session.planDay?.name ? ` "${session.planDay.name}"` : ''
    await this.notifications.safeNotifyUser(session.member.userId, {
      type: 'training.completed',
      title: 'Buoi tap da hoan thanh',
      message: `Buoi tap${planDaySuffix} voi PT ${session.trainer.user.fullName} da duoc danh dau hoan thanh.`,
      resourceType: 'training_session',
      resourceId: session.sessionId.toString(),
      metadata: { trainerName: session.trainer.user.fullName, sessionName: session.planDay?.name },
      dedupeKey: `training:${session.sessionId.toString()}:completed`,
    })
    await this.dispatchSessionFlex('completed', session, session.trainer.userId)
  }

  /**
   * Dựng duy nhất 1 LineFlexMessage và phát đồng bộ sang LINE Push + Chat 1-1.
   * Quy tắc Q2: nếu thiếu LINE_LIFF_URL (khi không bật mock) -> log warn, bỏ qua ghi Chat Flex
   * và fallback LINE sang cơ chế cũ để không làm gián đoạn nghiệp vụ buổi tập.
   */
  private async dispatchSessionFlex(
    kind: 'created' | 'updated' | 'cancelled' | 'completed',
    session: SessionRow,
    senderUserId: bigint
  ): Promise<void> {
    let flex: LineFlexMessage
    try {
      flex = this.lineMessaging.buildTrainingSessionFlexForEvent(kind, session)
    } catch (error) {
      this.logger.warn(
        `Skip Chat/LINE Flex sync for training.${kind} (sessionId=${session.sessionId.toString()}): ${error instanceof Error ? error.message : String(error)}`
      )
      if (kind === 'completed') {
        await this.lineMessaging.safePushTrainingSessionCompleted(session.sessionId)
      } else {
        await this.lineMessaging.safePushTrainingSessionEvent(kind, session.sessionId)
      }
      return
    }

    await this.lineMessaging.safePushFlexToUser(session.member.userId, flex, `training.${kind}`)

    try {
      const chatMessage = await this.chatService.createFlexMessageForPrimaryPair({
        memberId: session.memberId,
        trainerStaffId: session.trainerStaffId,
        senderUserId,
        flexMessage: flex,
      })
      if (chatMessage) {
        await this.chatGateway.broadcastNewMessage(chatMessage.conversationId, chatMessage)
      }
    } catch (error) {
      this.logger.warn(
        `Chat Flex dispatch failed for training.${kind} (sessionId=${session.sessionId.toString()}): ${error instanceof Error ? error.message : String(error)}`
      )
    }
  }
}
