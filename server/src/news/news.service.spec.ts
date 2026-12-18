import { BadRequestException, HttpException, NotFoundException } from '@nestjs/common'
import { FileType, NewsCategory, NewsStatus } from '@prisma/client'
import { NewsService } from './news.service'
import { slugifyNewsTitle } from './news-slug.util'

const mockPrisma = {
  newsArticle: {
    findMany: jest.fn(),
    findFirst: jest.fn(),
    findUnique: jest.fn(),
    count: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
  },
  file: {
    findFirst: jest.fn(),
    create: jest.fn(),
  },
}

const mockAudit = {
  log: jest.fn().mockResolvedValue(undefined),
}

const mockNotifications = {
  safeNotifyActiveGroupMembersBulk: jest.fn().mockResolvedValue(10),
}

const mockLineMessaging = {
  safeMulticastNewsPublished: jest
    .fn()
    .mockResolvedValue({ eligibleRecipients: 5, sentBatches: 1, failedBatches: 0 }),
}

function makeNewsRow(overrides: Record<string, unknown> = {}) {
  const now = new Date('2026-12-18T03:00:00Z')
  return {
    newsId: 10n,
    slug: 'toan-canh-mr-olympia-2026',
    title: 'Toàn cảnh Mr. Olympia 2026',
    summary: 'Tổng hợp kết quả và điểm nhấn kỹ thuật tại Mr. Olympia 2026.',
    content: '## Điểm nhấn nổi bật\n\nNội dung bài viết chi tiết về giải đấu thể hình thế giới.',
    category: NewsCategory.fitness_news,
    status: NewsStatus.published,
    isPinned: false,
    coverImageUrl: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48',
    coverFileId: null,
    publishedAt: now,
    lineNotifiedAt: now,
    createdByUserId: 1n,
    updatedByUserId: 1n,
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
    ...overrides,
  }
}

describe('NewsService', () => {
  let service: NewsService

  beforeEach(() => {
    jest.clearAllMocks()
    service = new NewsService(
      mockPrisma as any,
      mockAudit as any,
      mockNotifications as any,
      mockLineMessaging as any
    )
  })

  it('slugifyNewsTitle converts Vietnamese diacritics and special characters cleanly', () => {
    expect(slugifyNewsTitle('Đội tuyển Thể hình Việt Nam — Giải Châu Á 2026!')).toBe(
      'doi-tuyen-the-hinh-viet-nam-giai-chau-a-2026'
    )
    expect(slugifyNewsTitle('   ')).toBe('tin-tuc')
  })

  it('listFeed returns only published, non-deleted articles ordered by pinned then publishedAt', async () => {
    mockPrisma.newsArticle.findMany.mockResolvedValueOnce([makeNewsRow({ isPinned: true })])
    mockPrisma.newsArticle.count.mockResolvedValueOnce(1)

    const result = await service.listFeed({
      category: NewsCategory.fitness_news,
      search: 'Olympia',
      page: 1,
      pageSize: 3,
    })

    expect(mockPrisma.newsArticle.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          deletedAt: null,
          status: NewsStatus.published,
          category: NewsCategory.fitness_news,
        }),
        orderBy: [{ isPinned: 'desc' }, { publishedAt: 'desc' }, { newsId: 'desc' }],
        take: 3,
      })
    )
    expect(result.data[0].newsId).toBe('10')
    expect(result.meta).toEqual({ page: 1, pageSize: 3, totalItems: 1, totalPages: 1 })
  })

  it('getFeedById throws NotFoundException when article is draft, archived, or deleted', async () => {
    mockPrisma.newsArticle.findFirst.mockResolvedValueOnce(null)

    await expect(service.getFeedById(99n)).rejects.toBeInstanceOf(NotFoundException)
    expect(mockPrisma.newsArticle.findFirst).toHaveBeenCalledWith({
      where: { newsId: 99n, status: NewsStatus.published, deletedAt: null },
    })
  })

  it('rejects javascript: or data: coverImageUrl with BadRequestException', async () => {
    await expect(
      service.create(
        {
          title: 'Bài kiểm thử XSS',
          summary: 'Tóm tắt hợp lệ dài hơn mười ký tự.',
          content: 'Nội dung hợp lệ đủ dài ít nhất hai mươi ký tự để qua kiểm tra.',
          category: NewsCategory.gym_announcement,
          coverImageUrl: 'javascript:alert(1)',
        },
        1n
      )
    ).rejects.toBeInstanceOf(BadRequestException)

    await expect(
      service.create(
        {
          title: 'Bài kiểm thử Data URI',
          summary: 'Tóm tắt hợp lệ dài hơn mười ký tự.',
          content: 'Nội dung hợp lệ đủ dài ít nhất hai mươi ký tự để qua kiểm tra.',
          category: NewsCategory.gym_announcement,
          coverImageUrl: 'data:image/svg+xml,<svg onload=alert(1)>',
        },
        1n
      )
    ).rejects.toBeInstanceOf(BadRequestException)
  })

  it('create with status=draft does not dispatch LINE or in-app notifications', async () => {
    mockPrisma.newsArticle.findUnique.mockResolvedValueOnce(null)
    mockPrisma.newsArticle.create.mockResolvedValueOnce(
      makeNewsRow({ status: NewsStatus.draft, publishedAt: null, lineNotifiedAt: null })
    )

    const result = await service.create(
      {
        title: 'Bản nháp khuyến mãi',
        summary: 'Tóm tắt bản nháp khuyến mãi mùa đông.',
        content: 'Nội dung bản nháp chi tiết đủ dài để qua validation.',
        category: NewsCategory.promotion,
        status: NewsStatus.draft,
      },
      1n
    )

    expect(result.data.status).toBe(NewsStatus.draft)
    expect(result.data.lineNotifiedAt).toBeNull()
    expect(mockLineMessaging.safeMulticastNewsPublished).not.toHaveBeenCalled()
    expect(mockNotifications.safeNotifyActiveGroupMembersBulk).not.toHaveBeenCalled()
  })

  it('create with status=published sets lineNotifiedAt and triggers fire-and-forget LINE + bulk notifications even if LINE rejects', async () => {
    mockPrisma.newsArticle.findUnique.mockResolvedValueOnce(null)
    const createdRow = makeNewsRow({ newsId: 55n })
    mockPrisma.newsArticle.create.mockResolvedValueOnce(createdRow)
    mockLineMessaging.safeMulticastNewsPublished.mockRejectedValueOnce(new Error('LINE timeout'))

    const result = await service.create(
      {
        title: 'Tin mới xuất bản ngay',
        summary: 'Tóm tắt tin mới xuất bản ngay cho hội viên.',
        content: 'Nội dung bài viết xuất bản ngay đủ dài cho kiểm thử.',
        category: NewsCategory.promotion,
        status: NewsStatus.published,
        coverImageUrl: '/uploads/news/banner.jpg',
      },
      1n
    )

    await Promise.resolve()

    expect(result.data.newsId).toBe('55')
    expect(mockLineMessaging.safeMulticastNewsPublished).toHaveBeenCalledTimes(1)
    expect(mockNotifications.safeNotifyActiveGroupMembersBulk).toHaveBeenCalledWith(
      ['member'],
      expect.objectContaining({
        type: 'news.published',
        resourceType: 'news_article',
        resourceId: '55',
        dedupeKey: 'news.published:55',
      })
    )
  })

  it('update on already-notified published article does NOT re-send LINE or in-app notifications', async () => {
    const existing = makeNewsRow({ status: NewsStatus.published, lineNotifiedAt: new Date() })
    mockPrisma.newsArticle.findFirst.mockResolvedValueOnce(existing)
    mockPrisma.newsArticle.update.mockResolvedValueOnce({
      ...existing,
      title: 'Tiêu đề đã sửa lỗi chính tả',
    })

    await service.update(10n, { title: 'Tiêu đề đã sửa lỗi chính tả' }, 1n)
    await Promise.resolve()

    expect(mockLineMessaging.safeMulticastNewsPublished).not.toHaveBeenCalled()
    expect(mockNotifications.safeNotifyActiveGroupMembersBulk).not.toHaveBeenCalled()
  })

  it('updateStatus notifies once on draft -> published, and never re-notifies on archived -> published', async () => {
    const draftRow = makeNewsRow({
      newsId: 20n,
      status: NewsStatus.draft,
      publishedAt: null,
      lineNotifiedAt: null,
    })
    mockPrisma.newsArticle.findFirst.mockResolvedValueOnce(draftRow)
    mockPrisma.newsArticle.update.mockResolvedValueOnce(
      makeNewsRow({ newsId: 20n, status: NewsStatus.published })
    )

    await service.updateStatus(20n, NewsStatus.published, 1n)
    await Promise.resolve()
    expect(mockLineMessaging.safeMulticastNewsPublished).toHaveBeenCalledTimes(1)
    expect(mockNotifications.safeNotifyActiveGroupMembersBulk).toHaveBeenCalledTimes(1)

    jest.clearAllMocks()
    const archivedNotifiedRow = makeNewsRow({
      newsId: 20n,
      status: NewsStatus.archived,
      lineNotifiedAt: new Date('2026-12-17T00:00:00Z'),
    })
    mockPrisma.newsArticle.findFirst.mockResolvedValueOnce(archivedNotifiedRow)
    mockPrisma.newsArticle.update.mockResolvedValueOnce(
      makeNewsRow({
        newsId: 20n,
        status: NewsStatus.published,
        lineNotifiedAt: new Date('2026-12-17T00:00:00Z'),
      })
    )

    await service.updateStatus(20n, NewsStatus.published, 1n)
    await Promise.resolve()
    expect(mockLineMessaging.safeMulticastNewsPublished).not.toHaveBeenCalled()
    expect(mockNotifications.safeNotifyActiveGroupMembersBulk).not.toHaveBeenCalled()
  })

  it('resendLineNotification rejects draft articles, enforces 5-minute cooldown, and succeeds after cooldown', async () => {
    mockPrisma.newsArticle.findFirst.mockResolvedValueOnce(
      makeNewsRow({ status: NewsStatus.draft })
    )
    await expect(service.resendLineNotification(10n, 1n)).rejects.toBeInstanceOf(
      BadRequestException
    )

    const recentNotified = makeNewsRow({
      status: NewsStatus.published,
      lineNotifiedAt: new Date(Date.now() - 60_000),
    })
    mockPrisma.newsArticle.findFirst.mockResolvedValueOnce(recentNotified)
    await expect(service.resendLineNotification(10n, 1n)).rejects.toBeInstanceOf(HttpException)
    mockPrisma.newsArticle.findFirst.mockResolvedValueOnce(recentNotified)
    await expect(service.resendLineNotification(10n, 1n)).rejects.toMatchObject({
      status: 429,
    })

    const oldNotified = makeNewsRow({
      status: NewsStatus.published,
      lineNotifiedAt: new Date(Date.now() - 10 * 60_000),
    })
    mockPrisma.newsArticle.findFirst.mockResolvedValueOnce(oldNotified)
    mockPrisma.newsArticle.update.mockResolvedValueOnce({
      ...oldNotified,
      lineNotifiedAt: new Date(),
    })

    const res = await service.resendLineNotification(10n, 1n)
    expect(res.data).toMatchObject({
      eligibleRecipients: 5,
      sentBatches: 1,
      failedBatches: 0,
    })
    expect(mockLineMessaging.safeMulticastNewsPublished).toHaveBeenCalledTimes(1)
    expect(mockAudit.log).toHaveBeenCalledWith(
      expect.objectContaining({ action: 'news.notify_line' })
    )
  })

  it('saveUploadedCover persists File record and returns /uploads/news URL', async () => {
    mockPrisma.file.create.mockResolvedValueOnce({
      fileId: 88n,
      storagePath: 'uploads/news/cover-123.jpg',
    })

    const res = await service.saveUploadedCover(
      {
        filename: 'cover-123.jpg',
        mimetype: 'image/jpeg',
        size: 102400,
      } as Express.Multer.File,
      1n
    )

    expect(mockPrisma.file.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          ownerUserId: 1n,
          fileType: FileType.document,
          storagePath: 'uploads/news/cover-123.jpg',
          publicUrl: '/uploads/news/cover-123.jpg',
        }),
      })
    )
    expect(res).toEqual({
      data: { fileId: '88', url: '/uploads/news/cover-123.jpg' },
    })
  })

  it('remove soft-deletes article and writes audit log', async () => {
    mockPrisma.newsArticle.findFirst.mockResolvedValueOnce(makeNewsRow())
    mockPrisma.newsArticle.update.mockResolvedValueOnce(makeNewsRow({ deletedAt: new Date() }))

    await service.remove(10n, 1n)

    expect(mockPrisma.newsArticle.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { newsId: 10n },
        data: expect.objectContaining({ deletedAt: expect.any(Date), updatedByUserId: 1n }),
      })
    )
    expect(mockAudit.log).toHaveBeenCalledWith(expect.objectContaining({ action: 'news.delete' }))
  })
})
