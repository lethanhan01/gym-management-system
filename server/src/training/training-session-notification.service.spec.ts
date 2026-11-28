import { ChatGateway } from '../chat/chat.gateway'
import { ChatService } from '../chat/chat.service'
import { LineMessagingService } from '../line-messaging/line-messaging.service'
import { NotificationsService } from '../notifications/notifications.service'
import { TrainingSessionNotificationService } from './training-session-notification.service'
import { SessionRow } from './training.types'

describe('TrainingSessionNotificationService', () => {
  let service: TrainingSessionNotificationService
  let mockNotifications: {
    safeNotifyUser: jest.Mock
    safeNotifyManyUsers: jest.Mock
  }
  let mockLineMessaging: {
    buildTrainingSessionFlexForEvent: jest.Mock
    safePushFlexToUser: jest.Mock
    safePushTrainingSessionEvent: jest.Mock
    safePushTrainingSessionCompleted: jest.Mock
  }
  let mockChatService: {
    createFlexMessageForPrimaryPair: jest.Mock
  }
  let mockChatGateway: {
    broadcastNewMessage: jest.Mock
  }

  const mockFlex = {
    type: 'flex' as const,
    altText: '[RoGym] Thong bao lich tap',
    contents: { type: 'bubble' as const },
  }

  const makeSession = (overrides = {}): SessionRow =>
    ({
      sessionId: 100n,
      memberId: 10n,
      trainerStaffId: 20n,
      roomId: 30n,
      startTime: new Date('2026-08-20T08:00:00Z'),
      endTime: new Date('2026-08-20T09:00:00Z'),
      status: 'scheduled',
      member: {
        memberId: 10n,
        userId: 101n,
        user: { fullName: 'Member John' },
      },
      trainer: {
        staffId: 20n,
        userId: 202n,
        user: { fullName: 'Trainer Sarah' },
      },
      room: {
        roomId: 30n,
        name: 'Room A',
      },
      assignment: null,
      planDay: null,
      ...overrides,
    }) as unknown as SessionRow

  beforeEach(() => {
    mockNotifications = {
      safeNotifyUser: jest.fn(),
      safeNotifyManyUsers: jest.fn(),
    }
    mockLineMessaging = {
      buildTrainingSessionFlexForEvent: jest.fn().mockReturnValue(mockFlex),
      safePushFlexToUser: jest.fn().mockResolvedValue('sent'),
      safePushTrainingSessionEvent: jest.fn(),
      safePushTrainingSessionCompleted: jest.fn(),
    }
    mockChatService = {
      createFlexMessageForPrimaryPair: jest.fn().mockResolvedValue({
        messageId: '701',
        conversationId: '501',
        senderUserId: '101',
        senderName: 'Member John',
        senderAvatarUrl: null,
        isSender: true,
        messageType: 'flex',
        content: mockFlex.altText,
        flexPayload: mockFlex,
        attachmentUrl: null,
        createdAt: new Date().toISOString(),
      }),
    }
    mockChatGateway = {
      broadcastNewMessage: jest.fn().mockResolvedValue(undefined),
    }

    service = new TrainingSessionNotificationService(
      mockNotifications as unknown as NotificationsService,
      mockLineMessaging as unknown as LineMessagingService,
      mockChatService as unknown as ChatService,
      mockChatGateway as unknown as ChatGateway
    )
  })

  describe('notifyCreated', () => {
    it('sends notifications, pushes single Flex to LINE + Chat with member sender when member books', async () => {
      const session = makeSession()
      await service.notifyCreated(session, 101n)

      expect(mockNotifications.safeNotifyUser).toHaveBeenCalledWith(
        101n,
        expect.objectContaining({
          type: 'training.created',
          resourceId: '100',
        })
      )
      expect(mockLineMessaging.buildTrainingSessionFlexForEvent).toHaveBeenCalledWith(
        'created',
        session
      )
      expect(mockLineMessaging.safePushFlexToUser).toHaveBeenCalledWith(
        101n,
        mockFlex,
        'training.created'
      )
      expect(mockChatService.createFlexMessageForPrimaryPair).toHaveBeenCalledWith({
        memberId: 10n,
        trainerStaffId: 20n,
        senderUserId: 101n,
        flexMessage: mockFlex,
      })
      expect(mockChatGateway.broadcastNewMessage).toHaveBeenCalledWith('501', expect.any(Object))
      expect(mockNotifications.safeNotifyManyUsers).toHaveBeenCalledWith(
        [202n],
        expect.objectContaining({
          type: 'training.created',
          metadata: { memberName: 'Member John' },
        }),
        { excludeActorUserId: 101n }
      )
    })

    it('falls back to legacy LINE push and skips Chat when LINE_LIFF_URL is missing (Q2)', async () => {
      mockLineMessaging.buildTrainingSessionFlexForEvent.mockImplementation(() => {
        throw new Error('LINE_LIFF_URL is required')
      })

      const session = makeSession()
      await service.notifyCreated(session, 202n)

      expect(mockLineMessaging.safePushTrainingSessionEvent).toHaveBeenCalledWith('created', 100n)
      expect(mockChatService.createFlexMessageForPrimaryPair).not.toHaveBeenCalled()
    })
  })

  describe('notifyUpdated', () => {
    it('does nothing when no relevant fields have changed', async () => {
      const before = makeSession()
      const after = makeSession()

      await service.notifyUpdated(before, after, 101n)

      expect(mockNotifications.safeNotifyManyUsers).not.toHaveBeenCalled()
      expect(mockLineMessaging.safePushFlexToUser).not.toHaveBeenCalled()
    })

    it('sends update notifications + Flex with trainer sender when trainer reschedules', async () => {
      const before = makeSession()
      const after = makeSession({ startTime: new Date('2026-08-20T09:00:00Z') })

      await service.notifyUpdated(before, after, 202n)

      expect(mockNotifications.safeNotifyManyUsers).toHaveBeenCalledWith(
        [101n],
        expect.objectContaining({ type: 'training.updated' }),
        { excludeActorUserId: 202n }
      )
      expect(mockLineMessaging.safePushFlexToUser).toHaveBeenCalledWith(
        101n,
        mockFlex,
        'training.updated'
      )
      expect(mockChatService.createFlexMessageForPrimaryPair).toHaveBeenCalledWith(
        expect.objectContaining({ senderUserId: 202n })
      )
    })
  })

  describe('notifyCancelled', () => {
    it('notifies member and trainer and syncs cancellation Flex safely even if Chat throws', async () => {
      mockChatService.createFlexMessageForPrimaryPair.mockRejectedValue(new Error('DB glitch'))
      const session = makeSession()

      await expect(service.notifyCancelled(session, 101n)).resolves.toBeUndefined()

      expect(mockLineMessaging.safePushFlexToUser).toHaveBeenCalledWith(
        101n,
        mockFlex,
        'training.cancelled'
      )
      expect(mockNotifications.safeNotifyManyUsers).toHaveBeenCalledWith(
        [202n],
        expect.objectContaining({ type: 'training.cancelled' }),
        { excludeActorUserId: 101n }
      )
    })
  })

  describe('notifyCompleted', () => {
    it('notifies member about session completion and syncs completed Flex with trainer sender', async () => {
      const session = makeSession()
      await service.notifyCompleted(session)

      expect(mockNotifications.safeNotifyUser).toHaveBeenCalledWith(
        101n,
        expect.objectContaining({
          type: 'training.completed',
          resourceId: '100',
        })
      )
      expect(mockLineMessaging.safePushFlexToUser).toHaveBeenCalledWith(
        101n,
        mockFlex,
        'training.completed'
      )
      expect(mockChatService.createFlexMessageForPrimaryPair).toHaveBeenCalledWith(
        expect.objectContaining({ senderUserId: 202n })
      )
    })
  })
})
