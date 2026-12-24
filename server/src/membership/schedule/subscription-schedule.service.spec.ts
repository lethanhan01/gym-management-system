import { SubscriptionScheduleService } from './subscription-schedule.service'

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function makeSubWithPayment(overrides: object = {}) {
  return { subscriptionId: 1n, payments: [{ paymentId: 100n }], ...overrides }
}

function makeSubWithoutPayment(overrides: object = {}) {
  return { subscriptionId: 2n, payments: [], ...overrides }
}

// ---------------------------------------------------------------------------
// Mocks
// ---------------------------------------------------------------------------

const mockPrisma = {
  subscription: {
    updateMany: jest.fn(),
    findMany: jest.fn(),
  },
  member: {
    updateMany: jest.fn(),
    update: jest.fn(),
  },
}

const mockNotifications = {
  safeNotifyUser: jest.fn(),
}

const mockLineMessaging = {
  safePushSubscriptionExpiringReminder: jest.fn(),
}

const mockChatService = {
  sendFirstTimeTrainerGreeting: jest.fn(),
}

const mockChatGateway = {
  broadcastNewMessage: jest.fn(),
}

const mockWorkoutPlans = {
  autoAssignDefaultPlanIfUnassigned: jest.fn(),
}

// ---------------------------------------------------------------------------
// Suite
// ---------------------------------------------------------------------------

describe('SubscriptionScheduleService', () => {
  let service: SubscriptionScheduleService

  beforeEach(() => {
    service = new SubscriptionScheduleService(
      mockPrisma as any,
      mockNotifications as any,
      mockLineMessaging as any,
      mockChatService as any,
      mockChatGateway as any,
      mockWorkoutPlans as any
    )
    jest.clearAllMocks()
  })

  // -------------------------------------------------------------------------
  // sendExpiringSubscriptionReminders
  // -------------------------------------------------------------------------

  describe('sendExpiringSubscriptionReminders', () => {
    it('finds active subscriptions expiring tomorrow and sends in-app & LINE notifications', async () => {
      mockPrisma.subscription.findMany.mockResolvedValue([
        {
          subscriptionId: 101n,
          package: { name: 'VIP 1 Tháng' },
          member: { userId: 50n },
        },
      ])
      mockNotifications.safeNotifyUser.mockResolvedValue(true)
      mockLineMessaging.safePushSubscriptionExpiringReminder.mockResolvedValue(true)

      await service.sendExpiringSubscriptionReminders()

      expect(mockPrisma.subscription.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            status: 'active',
            endDate: expect.any(Date),
            deletedAt: null,
          }),
          include: {
            package: { select: { name: true } },
            member: { select: { userId: true } },
          },
        })
      )

      expect(mockNotifications.safeNotifyUser).toHaveBeenCalledWith(
        50n,
        expect.objectContaining({
          type: 'subscription.expiring_soon',
          title: 'Gói tập sắp hết hạn',
          resourceType: 'subscription',
          resourceId: '101',
          dedupeKey: expect.stringMatching(/^subscription:101:expiring_1d:/),
          metadata: expect.objectContaining({
            packageName: 'VIP 1 Tháng',
            daysRemaining: 1,
          }),
        })
      )

      expect(mockLineMessaging.safePushSubscriptionExpiringReminder).toHaveBeenCalledWith(101n)
    })

    it('does not send notifications when no subscriptions expire tomorrow', async () => {
      mockPrisma.subscription.findMany.mockResolvedValue([])

      await service.sendExpiringSubscriptionReminders()

      expect(mockNotifications.safeNotifyUser).not.toHaveBeenCalled()
      expect(mockLineMessaging.safePushSubscriptionExpiringReminder).not.toHaveBeenCalled()
    })
  })

  // -------------------------------------------------------------------------
  // expireSubscriptions
  // -------------------------------------------------------------------------

  describe('expireSubscriptions', () => {
    it('calls updateMany with status=expired for active subscriptions past endDate', async () => {
      mockPrisma.subscription.findMany.mockResolvedValue([])
      mockPrisma.subscription.updateMany.mockResolvedValue({ count: 3 })

      await service.expireSubscriptions()

      expect(mockPrisma.subscription.updateMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            status: 'active',
            endDate: { lt: expect.any(Date) },
            deletedAt: null,
          }),
          data: { status: 'expired' },
        })
      )
    })

    it('resets primaryTrainerId for members whose PT subscription expired', async () => {
      mockPrisma.subscription.findMany.mockResolvedValue([{ memberId: 10n }, { memberId: 20n }])
      mockPrisma.subscription.updateMany.mockResolvedValue({ count: 2 })
      mockPrisma.member.updateMany.mockResolvedValue({ count: 2 })

      await service.expireSubscriptions()

      expect(mockPrisma.member.updateMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { memberId: { in: [10n, 20n] } },
          data: { primaryTrainerId: null },
        })
      )
      expect(mockPrisma.subscription.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            status: 'active',
            endDate: { lt: expect.any(Date) },
            trainerId: { not: null },
            deletedAt: null,
          }),
        })
      )
    })

    it('does not call member.updateMany when no PT subs expired', async () => {
      mockPrisma.subscription.findMany.mockResolvedValue([])
      mockPrisma.subscription.updateMany.mockResolvedValue({ count: 1 })

      await service.expireSubscriptions()

      expect(mockPrisma.member.updateMany).not.toHaveBeenCalled()
    })

    it('does not throw when count=0 (no subscriptions to expire)', async () => {
      mockPrisma.subscription.findMany.mockResolvedValue([])
      mockPrisma.subscription.updateMany.mockResolvedValue({ count: 0 })

      await expect(service.expireSubscriptions()).resolves.toBeUndefined()
    })
  })

  // -------------------------------------------------------------------------
  // activatePendingSubscriptions
  // -------------------------------------------------------------------------

  describe('activatePendingSubscriptions', () => {
    it('activates only pending subs that have a successful payment', async () => {
      mockPrisma.subscription.findMany.mockResolvedValue([
        makeSubWithPayment({ subscriptionId: 1n }),
        makeSubWithoutPayment({ subscriptionId: 2n }),
      ])
      mockPrisma.subscription.updateMany.mockResolvedValue({ count: 1 })

      await service.activatePendingSubscriptions()

      expect(mockPrisma.subscription.updateMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { subscriptionId: { in: [1n] } },
          data: { status: 'active' },
        })
      )
    })

    it('does not call updateMany when no pending subs have a successful payment', async () => {
      mockPrisma.subscription.findMany.mockResolvedValue([
        makeSubWithoutPayment({ subscriptionId: 2n }),
      ])

      await service.activatePendingSubscriptions()

      expect(mockPrisma.subscription.updateMany).not.toHaveBeenCalled()
    })

    it('does not call updateMany when no pending subs exist', async () => {
      mockPrisma.subscription.findMany.mockResolvedValue([])

      await service.activatePendingSubscriptions()

      expect(mockPrisma.subscription.updateMany).not.toHaveBeenCalled()
    })

    it('syncs primaryTrainerId, sends Japanese greeting + broadcast, and auto-assigns workout plan for activated PT subs only', async () => {
      const greetingMsg = {
        messageId: '801',
        conversationId: '77',
        senderUserId: '20',
        content: 'Greeting',
      }
      mockPrisma.subscription.findMany.mockResolvedValue([
        makeSubWithPayment({
          subscriptionId: 1n,
          memberId: 10n,
          trainerId: 5n,
          package: { includesPt: true },
        }),
        makeSubWithPayment({
          subscriptionId: 2n,
          memberId: 11n,
          trainerId: null,
          package: { includesPt: false },
        }),
      ])
      mockPrisma.subscription.updateMany.mockResolvedValue({ count: 2 })
      mockPrisma.member.update.mockResolvedValue({})
      mockChatService.sendFirstTimeTrainerGreeting.mockResolvedValue(greetingMsg)
      mockChatGateway.broadcastNewMessage.mockResolvedValue(undefined)
      mockWorkoutPlans.autoAssignDefaultPlanIfUnassigned.mockResolvedValue({ assignmentId: 99n })

      await service.activatePendingSubscriptions()

      expect(mockPrisma.member.update).toHaveBeenCalledTimes(1)
      expect(mockPrisma.member.update).toHaveBeenCalledWith({
        where: { memberId: 10n },
        data: { primaryTrainerId: 5n },
      })
      expect(mockChatService.sendFirstTimeTrainerGreeting).toHaveBeenCalledTimes(1)
      expect(mockChatService.sendFirstTimeTrainerGreeting).toHaveBeenCalledWith(10n, 5n)
      expect(mockChatGateway.broadcastNewMessage).toHaveBeenCalledWith('77', greetingMsg)
      expect(mockWorkoutPlans.autoAssignDefaultPlanIfUnassigned).toHaveBeenCalledTimes(1)
      expect(mockWorkoutPlans.autoAssignDefaultPlanIfUnassigned).toHaveBeenCalledWith(10n, 5n)
    })

    it('continues processing remaining PT subscriptions if one member greeting or auto-assign throws', async () => {
      mockPrisma.subscription.findMany.mockResolvedValue([
        makeSubWithPayment({
          subscriptionId: 1n,
          memberId: 10n,
          trainerId: 5n,
          package: { includesPt: true },
        }),
        makeSubWithPayment({
          subscriptionId: 2n,
          memberId: 12n,
          trainerId: 6n,
          package: { includesPt: true },
        }),
      ])
      mockPrisma.subscription.updateMany.mockResolvedValue({ count: 2 })
      mockPrisma.member.update.mockResolvedValue({})
      mockChatService.sendFirstTimeTrainerGreeting
        .mockRejectedValueOnce(new Error('chat failed'))
        .mockResolvedValueOnce({ messageId: '802', conversationId: '78' })
      mockChatGateway.broadcastNewMessage.mockResolvedValue(undefined)
      mockWorkoutPlans.autoAssignDefaultPlanIfUnassigned.mockResolvedValue(null)

      await expect(service.activatePendingSubscriptions()).resolves.toBeUndefined()

      expect(mockWorkoutPlans.autoAssignDefaultPlanIfUnassigned).toHaveBeenCalledWith(10n, 5n)
      expect(mockChatService.sendFirstTimeTrainerGreeting).toHaveBeenCalledWith(12n, 6n)
      expect(mockChatGateway.broadcastNewMessage).toHaveBeenCalledWith('78', {
        messageId: '802',
        conversationId: '78',
      })
      expect(mockWorkoutPlans.autoAssignDefaultPlanIfUnassigned).toHaveBeenCalledWith(12n, 6n)
    })

    it('does not trigger post-activation hooks for unpaid pending PT subscriptions', async () => {
      mockPrisma.subscription.findMany.mockResolvedValue([
        makeSubWithoutPayment({
          subscriptionId: 3n,
          memberId: 13n,
          trainerId: 5n,
          package: { includesPt: true },
        }),
      ])

      await service.activatePendingSubscriptions()

      expect(mockPrisma.member.update).not.toHaveBeenCalled()
      expect(mockChatService.sendFirstTimeTrainerGreeting).not.toHaveBeenCalled()
      expect(mockWorkoutPlans.autoAssignDefaultPlanIfUnassigned).not.toHaveBeenCalled()
    })
  })

  // -------------------------------------------------------------------------
  // cancelUnpaidPendingSubscriptions
  // -------------------------------------------------------------------------

  describe('cancelUnpaidPendingSubscriptions', () => {
    it('cancels pending subs older than 24h with no successful payment', async () => {
      mockPrisma.subscription.findMany.mockResolvedValue([
        makeSubWithoutPayment({ subscriptionId: 3n }),
      ])
      mockPrisma.subscription.updateMany.mockResolvedValue({ count: 1 })

      await service.cancelUnpaidPendingSubscriptions()

      expect(mockPrisma.subscription.updateMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { subscriptionId: { in: [3n] } },
          data: expect.objectContaining({
            status: 'cancelled',
            cancelledAt: expect.any(Date),
          }),
        })
      )
    })

    it('does not cancel subs that have a successful payment', async () => {
      mockPrisma.subscription.findMany.mockResolvedValue([
        makeSubWithPayment({ subscriptionId: 1n }),
      ])

      await service.cancelUnpaidPendingSubscriptions()

      expect(mockPrisma.subscription.updateMany).not.toHaveBeenCalled()
    })

    it('does not call updateMany when no pending subs older than 24h exist', async () => {
      mockPrisma.subscription.findMany.mockResolvedValue([])

      await service.cancelUnpaidPendingSubscriptions()

      expect(mockPrisma.subscription.updateMany).not.toHaveBeenCalled()
    })
  })
})
