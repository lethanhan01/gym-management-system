import { Prisma } from '@prisma/client'
import { NotificationsService } from './notifications.service'

const mockPrisma = {
  notification: {
    findMany: jest.fn(),
    count: jest.fn(),
    updateMany: jest.fn(),
    create: jest.fn(),
    createMany: jest.fn(),
  },
  user: {
    findMany: jest.fn(),
  },
}

function makeNotification(overrides: object = {}) {
  return {
    notificationId: 10n,
    recipientUserId: 1n,
    type: 'test',
    title: 'Title',
    message: 'Message',
    resourceType: 'feedback',
    resourceId: '5',
    metadata: null,
    readAt: null,
    createdAt: new Date('2026-01-01T00:00:00Z'),
    ...overrides,
  }
}

describe('NotificationsService', () => {
  let service: NotificationsService

  beforeEach(() => {
    service = new NotificationsService(mockPrisma as any)
    jest.clearAllMocks()
  })

  it('lists notifications for the current user and caps pageSize at 50', async () => {
    mockPrisma.notification.findMany.mockResolvedValue([makeNotification()])
    mockPrisma.notification.count.mockResolvedValue(1)

    const result = await service.list(1n, { page: 1, pageSize: 100, status: 'unread' })

    expect(mockPrisma.notification.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { recipientUserId: 1n, readAt: null },
        take: 50,
      })
    )
    expect(result.data[0]).toMatchObject({ notificationId: '10', unread: true })
    expect(result.meta.pageSize).toBe(50)
  })

  it('returns only new notifications after the baseline id', async () => {
    mockPrisma.notification.findMany.mockResolvedValue([makeNotification({ notificationId: 11n })])

    await service.listNew(1n, 10n, 20)

    expect(mockPrisma.notification.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { recipientUserId: 1n, notificationId: { gt: 10n } },
        orderBy: { notificationId: 'asc' },
      })
    )
  })

  it('marks only the current user notification as read', async () => {
    mockPrisma.notification.updateMany.mockResolvedValue({ count: 1 })

    const result = await service.markRead(1n, 10n)

    expect(mockPrisma.notification.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { notificationId: 10n, recipientUserId: 1n, readAt: null },
      })
    )
    expect(result.data.updated).toBe(1)
  })

  it('notifyGroups filters active users through the group relation and excludes actor recipients', async () => {
    mockPrisma.user.findMany.mockResolvedValue([{ userId: 1n }, { userId: 2n }, { userId: 2n }])
    mockPrisma.notification.create.mockResolvedValue({})

    await service.notifyGroups(
      ['owner', 'staff'],
      { type: 'test', title: 'Title', message: 'Message', dedupeKey: 'event:1' },
      { excludeActorUserId: 1n }
    )

    expect(mockPrisma.user.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          status: 'active',
          deletedAt: null,
        }),
      })
    )
    expect(mockPrisma.notification.create).toHaveBeenCalledTimes(1)
    expect(mockPrisma.notification.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          recipientUserId: 2n,
          dedupeKey: 'event:1:user:2',
        }),
      })
    )
  })

  it('ignores duplicate dedupe key writes from Prisma P2002', async () => {
    const duplicate = new Prisma.PrismaClientKnownRequestError('Unique constraint failed', {
      code: 'P2002',
      clientVersion: 'test',
      meta: { target: ['dedupe_key'] },
    })
    mockPrisma.notification.create.mockRejectedValue(duplicate)

    await expect(
      service.notifyUser(2n, {
        type: 'test',
        title: 'Title',
        message: 'Message',
        dedupeKey: 'event:1',
      })
    ).resolves.toBe(false)

    expect(mockPrisma.notification.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          recipientUserId: 2n,
          dedupeKey: 'event:1:user:2',
        }),
      })
    )
  })

  it('notifyManyUsersBulk chunks recipients into 500-row createMany batches with skipDuplicates', async () => {
    const userIds: bigint[] = []
    for (let i = 1; i <= 1100; i++) {
      userIds.push(BigInt(i))
    }
    // Thêm 1 phần tử trùng và actor cần loại trừ
    userIds.push(2n)
    mockPrisma.notification.createMany
      .mockResolvedValueOnce({ count: 500 })
      .mockResolvedValueOnce({ count: 500 })
      .mockResolvedValueOnce({ count: 99 })

    const created = await service.notifyManyUsersBulk(
      userIds,
      {
        type: 'news.published',
        title: 'Tin mới',
        message: 'Tóm tắt tin',
        resourceType: 'news_article',
        resourceId: '7',
        dedupeKey: 'news.published:7',
      },
      { excludeActorUserId: 1n }
    )

    expect(created).toBe(1099)
    expect(mockPrisma.notification.createMany).toHaveBeenCalledTimes(3)
    const firstCall = mockPrisma.notification.createMany.mock.calls[0][0]
    const secondCall = mockPrisma.notification.createMany.mock.calls[1][0]
    const thirdCall = mockPrisma.notification.createMany.mock.calls[2][0]
    expect(firstCall.skipDuplicates).toBe(true)
    expect(firstCall.data).toHaveLength(500)
    expect(secondCall.data).toHaveLength(500)
    expect(thirdCall.data).toHaveLength(99)
    expect(firstCall.data[0]).toMatchObject({
      recipientUserId: 2n,
      type: 'news.published',
      dedupeKey: 'news.published:7:user:2',
    })
  })

  it('safeNotifyActiveGroupMembersBulk queries active members and swallows DB errors', async () => {
    mockPrisma.user.findMany.mockResolvedValue([{ userId: 10n }, { userId: 11n }])
    mockPrisma.notification.createMany.mockResolvedValue({ count: 2 })

    const count = await service.safeNotifyActiveGroupMembersBulk(['member'], {
      type: 'news.published',
      title: 'Tin mới',
      message: 'Nội dung',
      dedupeKey: 'news.published:9',
    })

    expect(count).toBe(2)
    expect(mockPrisma.user.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          status: 'active',
          deletedAt: null,
        }),
        select: { userId: true },
      })
    )

    mockPrisma.user.findMany.mockRejectedValueOnce(new Error('DB connection lost'))
    await expect(
      service.safeNotifyActiveGroupMembersBulk(['member'], {
        type: 'news.published',
        title: 'Tin mới',
        message: 'Nội dung',
      })
    ).resolves.toBe(0)
  })
})
