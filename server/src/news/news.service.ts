import {
  BadRequestException,
  HttpException,
  HttpStatus,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common'
import { FileType, NewsArticle, NewsCategory, NewsStatus, Prisma } from '@prisma/client'
import { randomBytes } from 'node:crypto'
import { AuditService } from '../common/audit/audit.service'
import { LineMessagingService } from '../line-messaging/line-messaging.service'
import { NotificationsService } from '../notifications/notifications.service'
import { PrismaService } from '../prisma/prisma.service'
import { CreateNewsDto } from './dto/create-news.dto'
import { ListNewsAdminDto, ListNewsFeedDto } from './dto/list-news.dto'
import { UpdateNewsDto } from './dto/update-news.dto'
import { slugifyNewsTitle } from './news-slug.util'

const ALLOWED_LOCAL_COVER_PATTERN = /^\/uploads\/news\/[a-zA-Z0-9._-]+$/
const LINE_RESEND_COOLDOWN_MS = 5 * 60 * 1000

export interface NewsArticleResponse {
  newsId: string
  slug: string
  title: string
  summary: string
  content: string
  category: NewsCategory
  status: NewsStatus
  isPinned: boolean
  coverImageUrl: string | null
  coverFileId: string | null
  publishedAt: string | null
  lineNotifiedAt: string | null
  createdAt: string
  updatedAt: string
}

@Injectable()
export class NewsService {
  private readonly logger = new Logger(NewsService.name)

  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
    private readonly notifications: NotificationsService,
    private readonly lineMessaging: LineMessagingService
  ) {}

  async listFeed(query: ListNewsFeedDto) {
    const page = Math.max(1, query.page ?? 1)
    const pageSize = Math.min(50, Math.max(1, query.pageSize ?? 12))
    const search = query.search?.trim()

    const where: Prisma.NewsArticleWhereInput = {
      deletedAt: null,
      status: NewsStatus.published,
      ...(query.category ? { category: query.category } : {}),
      ...(search
        ? {
            OR: [
              { title: { contains: search, mode: 'insensitive' } },
              { summary: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
    }

    const [rows, totalItems] = await Promise.all([
      this.prisma.newsArticle.findMany({
        where,
        orderBy: [{ isPinned: 'desc' }, { publishedAt: 'desc' }, { newsId: 'desc' }],
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.newsArticle.count({ where }),
    ])

    return {
      data: rows.map((row) => this.serialize(row)),
      meta: {
        page,
        pageSize,
        totalItems,
        totalPages: Math.max(1, Math.ceil(totalItems / pageSize)),
      },
    }
  }

  async getFeedById(newsId: bigint) {
    const row = await this.prisma.newsArticle.findFirst({
      where: { newsId, status: NewsStatus.published, deletedAt: null },
    })

    if (!row) {
      throw new NotFoundException({
        success: false,
        code: 'NEWS_NOT_FOUND',
        message: 'Bài viết không tồn tại hoặc đã bị gỡ',
      })
    }

    return { data: this.serialize(row) }
  }

  async listAdmin(query: ListNewsAdminDto) {
    const page = Math.max(1, query.page ?? 1)
    const pageSize = Math.min(50, Math.max(1, query.pageSize ?? 12))
    const search = query.search?.trim()

    const where: Prisma.NewsArticleWhereInput = {
      deletedAt: null,
      ...(query.category ? { category: query.category } : {}),
      ...(query.status ? { status: query.status } : {}),
      ...(search
        ? {
            OR: [
              { title: { contains: search, mode: 'insensitive' } },
              { summary: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
    }

    const [rows, totalItems] = await Promise.all([
      this.prisma.newsArticle.findMany({
        where,
        orderBy: [{ isPinned: 'desc' }, { createdAt: 'desc' }, { newsId: 'desc' }],
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.newsArticle.count({ where }),
    ])

    return {
      data: rows.map((row) => this.serialize(row)),
      meta: {
        page,
        pageSize,
        totalItems,
        totalPages: Math.max(1, Math.ceil(totalItems / pageSize)),
      },
    }
  }

  async getAdminById(newsId: bigint) {
    const row = await this.findExistingAdminRow(newsId)
    return { data: this.serialize(row) }
  }

  async create(dto: CreateNewsDto, actorUserId: bigint) {
    const title = dto.title.trim()
    const summary = dto.summary.trim()
    const content = dto.content.trim()
    const status = dto.status ?? NewsStatus.draft
    const coverImageUrl = this.normalizeCoverImageUrl(dto.coverImageUrl)
    const coverFileId = await this.resolveCoverFileId(dto.coverFileId)
    const slug = await this.generateUniqueSlug(title)

    const now = new Date()
    const shouldNotifyFirstPublish = status === NewsStatus.published

    const created = await this.prisma.newsArticle.create({
      data: {
        slug,
        title,
        summary,
        content,
        category: dto.category,
        status,
        isPinned: dto.isPinned ?? false,
        coverImageUrl,
        coverFileId,
        publishedAt: shouldNotifyFirstPublish ? now : null,
        lineNotifiedAt: shouldNotifyFirstPublish ? now : null,
        createdByUserId: actorUserId,
        updatedByUserId: actorUserId,
      },
    })

    await this.audit.log({
      actorUserId,
      action: 'news.create',
      resourceType: 'news_article',
      resourceId: created.newsId.toString(),
      afterData: this.auditSnapshot(created),
    })

    if (shouldNotifyFirstPublish) {
      this.dispatchFirstPublishNotifications(created)
    }

    return { data: this.serialize(created) }
  }

  async update(newsId: bigint, dto: UpdateNewsDto, actorUserId: bigint) {
    const existing = await this.findExistingAdminRow(newsId)

    const nextStatus = dto.status ?? existing.status
    const coverImageUrl =
      dto.coverImageUrl !== undefined
        ? this.normalizeCoverImageUrl(dto.coverImageUrl)
        : existing.coverImageUrl
    const coverFileId =
      dto.coverFileId !== undefined
        ? await this.resolveCoverFileId(dto.coverFileId)
        : existing.coverFileId

    const now = new Date()
    const isFirstPublish =
      nextStatus === NewsStatus.published && existing.lineNotifiedAt === null
    const nextPublishedAt =
      nextStatus === NewsStatus.published ? (existing.publishedAt ?? now) : existing.publishedAt
    const nextLineNotifiedAt = isFirstPublish ? now : existing.lineNotifiedAt

    const updated = await this.prisma.newsArticle.update({
      where: { newsId },
      data: {
        ...(dto.title !== undefined ? { title: dto.title.trim() } : {}),
        ...(dto.summary !== undefined ? { summary: dto.summary.trim() } : {}),
        ...(dto.content !== undefined ? { content: dto.content.trim() } : {}),
        ...(dto.category !== undefined ? { category: dto.category } : {}),
        status: nextStatus,
        ...(dto.isPinned !== undefined ? { isPinned: dto.isPinned } : {}),
        coverImageUrl,
        coverFileId,
        publishedAt: nextPublishedAt,
        lineNotifiedAt: nextLineNotifiedAt,
        updatedByUserId: actorUserId,
      },
    })

    await this.audit.log({
      actorUserId,
      action: 'news.update',
      resourceType: 'news_article',
      resourceId: newsId.toString(),
      beforeData: this.auditSnapshot(existing),
      afterData: this.auditSnapshot(updated),
    })

    if (isFirstPublish) {
      this.dispatchFirstPublishNotifications(updated)
    }

    return { data: this.serialize(updated) }
  }

  async updateStatus(newsId: bigint, status: NewsStatus, actorUserId: bigint) {
    const existing = await this.findExistingAdminRow(newsId)
    const now = new Date()
    const isFirstPublish = status === NewsStatus.published && existing.lineNotifiedAt === null

    const updated = await this.prisma.newsArticle.update({
      where: { newsId },
      data: {
        status,
        publishedAt: status === NewsStatus.published ? (existing.publishedAt ?? now) : existing.publishedAt,
        lineNotifiedAt: isFirstPublish ? now : existing.lineNotifiedAt,
        updatedByUserId: actorUserId,
      },
    })

    await this.audit.log({
      actorUserId,
      action: 'news.update_status',
      resourceType: 'news_article',
      resourceId: newsId.toString(),
      beforeData: { status: existing.status },
      afterData: { status: updated.status, lineNotifiedAt: updated.lineNotifiedAt?.toISOString() ?? null },
    })

    if (isFirstPublish) {
      this.dispatchFirstPublishNotifications(updated)
    }

    return { data: this.serialize(updated) }
  }

  async updatePin(newsId: bigint, isPinned: boolean, actorUserId: bigint) {
    const existing = await this.findExistingAdminRow(newsId)
    const updated = await this.prisma.newsArticle.update({
      where: { newsId },
      data: { isPinned, updatedByUserId: actorUserId },
    })

    await this.audit.log({
      actorUserId,
      action: 'news.update_pin',
      resourceType: 'news_article',
      resourceId: newsId.toString(),
      beforeData: { isPinned: existing.isPinned },
      afterData: { isPinned: updated.isPinned },
    })

    return { data: this.serialize(updated) }
  }

  async resendLineNotification(newsId: bigint, actorUserId: bigint) {
    const existing = await this.findExistingAdminRow(newsId)
    if (existing.status !== NewsStatus.published) {
      throw new BadRequestException({
        success: false,
        code: 'NEWS_NOT_PUBLISHED',
        message: 'Chỉ có thể gửi thông báo LINE cho bài viết đang xuất bản',
      })
    }

    if (existing.lineNotifiedAt) {
      const elapsedMs = Date.now() - existing.lineNotifiedAt.getTime()
      if (elapsedMs < LINE_RESEND_COOLDOWN_MS) {
        const remainingSeconds = Math.ceil((LINE_RESEND_COOLDOWN_MS - elapsedMs) / 1000)
        throw new HttpException(
          {
            success: false,
            code: 'NEWS_LINE_NOTIFY_COOLDOWN',
            message: `Vui lòng chờ ${remainingSeconds} giây trước khi gửi lại thông báo LINE`,
            retryAfterSeconds: remainingSeconds,
          },
          HttpStatus.TOO_MANY_REQUESTS
        )
      }
    }

    const now = new Date()
    const dispatchResult = await this.lineMessaging.safeMulticastNewsPublished({
      newsId: existing.newsId,
      title: existing.title,
      summary: existing.summary,
      category: existing.category,
      coverImageUrl: existing.coverImageUrl,
      publishedAt: existing.publishedAt ?? now,
    })

    await this.prisma.newsArticle.update({
      where: { newsId },
      data: { lineNotifiedAt: now, updatedByUserId: actorUserId },
    })

    await this.audit.log({
      actorUserId,
      action: 'news.notify_line',
      resourceType: 'news_article',
      resourceId: newsId.toString(),
      afterData: {
        ...dispatchResult,
        lineNotifiedAt: now.toISOString(),
      },
    })

    return {
      data: {
        ...dispatchResult,
        lineNotifiedAt: now.toISOString(),
      },
    }
  }

  async remove(newsId: bigint, actorUserId: bigint) {
    const existing = await this.findExistingAdminRow(newsId)
    await this.prisma.newsArticle.update({
      where: { newsId },
      data: { deletedAt: new Date(), updatedByUserId: actorUserId },
    })

    await this.audit.log({
      actorUserId,
      action: 'news.delete',
      resourceType: 'news_article',
      resourceId: newsId.toString(),
      beforeData: this.auditSnapshot(existing),
    })
  }

  async saveUploadedCover(file: Express.Multer.File, ownerUserId: bigint) {
    if (!file) {
      throw new BadRequestException({
        success: false,
        code: 'NEWS_COVER_REQUIRED',
        message: 'Vui lòng chọn tệp ảnh bìa',
      })
    }

    const storagePath = `uploads/news/${file.filename}`
    const publicUrl = `/${storagePath}`

    const record = await this.prisma.file.create({
      data: {
        ownerUserId,
        fileType: FileType.document,
        storagePath,
        publicUrl,
        mimeType: file.mimetype,
        sizeBytes: BigInt(file.size),
      },
    })

    return {
      data: {
        fileId: record.fileId.toString(),
        url: publicUrl,
      },
    }
  }

  private async findExistingAdminRow(newsId: bigint): Promise<NewsArticle> {
    const row = await this.prisma.newsArticle.findFirst({
      where: { newsId, deletedAt: null },
    })

    if (!row) {
      throw new NotFoundException({
        success: false,
        code: 'NEWS_NOT_FOUND',
        message: 'Bài viết không tồn tại hoặc đã bị xóa',
      })
    }

    return row
  }

  private normalizeCoverImageUrl(raw?: string | null): string | null {
    if (raw === undefined || raw === null) return null
    const trimmed = raw.trim()
    if (!trimmed) return null

    if (ALLOWED_LOCAL_COVER_PATTERN.test(trimmed)) {
      return trimmed
    }

    try {
      const parsed = new URL(trimmed)
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        return parsed.toString()
      }
    } catch {
      // Sẽ ném BadRequestException bên dưới
    }

    throw new BadRequestException({
      success: false,
      code: 'NEWS_INVALID_COVER_URL',
      message: 'URL ảnh bìa không hợp lệ. Chỉ chấp nhận đường dẫn HTTPS hoặc ảnh tải lên hệ thống.',
    })
  }

  private async resolveCoverFileId(raw?: string | null): Promise<bigint | null> {
    if (!raw || !raw.trim()) return null
    if (!/^[1-9]\d*$/.test(raw.trim())) {
      throw new BadRequestException({
        success: false,
        code: 'NEWS_INVALID_COVER_FILE',
        message: 'Mã tệp ảnh bìa không hợp lệ',
      })
    }
    const fileId = BigInt(raw.trim())
    const file = await this.prisma.file.findFirst({
      where: {
        fileId,
        deletedAt: null,
        storagePath: { startsWith: 'uploads/news/' },
      },
      select: { fileId: true },
    })
    if (!file) {
      throw new BadRequestException({
        success: false,
        code: 'NEWS_COVER_FILE_NOT_FOUND',
        message: 'Tệp ảnh bìa không tồn tại',
      })
    }
    return file.fileId
  }

  private async generateUniqueSlug(title: string): Promise<string> {
    const base = slugifyNewsTitle(title)
    const existing = await this.prisma.newsArticle.findUnique({
      where: { slug: base },
      select: { newsId: true },
    })
    if (!existing) return base
    return `${base.slice(0, 160)}-${randomBytes(3).toString('hex')}`
  }

  private dispatchFirstPublishNotifications(article: NewsArticle): void {
    const publishedAt = article.publishedAt ?? new Date()
    const newsIdStr = article.newsId.toString()

    void Promise.allSettled([
      this.lineMessaging.safeMulticastNewsPublished({
        newsId: article.newsId,
        title: article.title,
        summary: article.summary,
        category: article.category,
        coverImageUrl: article.coverImageUrl,
        publishedAt,
      }),
      this.notifications.safeNotifyActiveGroupMembersBulk(['member'], {
        type: 'news.published',
        title: article.title.slice(0, 160),
        message: article.summary,
        resourceType: 'news_article',
        resourceId: newsIdStr,
        metadata: {
          newsId: newsIdStr,
          category: article.category,
          title: article.title,
        },
        dedupeKey: `news.published:${newsIdStr}`,
      }),
    ]).catch((error: unknown) => {
      this.logger.warn(`Dispatch notifications failed for newsId=${newsIdStr}: ${String(error)}`)
    })
  }

  private auditSnapshot(article: NewsArticle): Record<string, unknown> {
    return {
      newsId: article.newsId.toString(),
      slug: article.slug,
      title: article.title,
      category: article.category,
      status: article.status,
      isPinned: article.isPinned,
      coverImageUrl: article.coverImageUrl,
      publishedAt: article.publishedAt?.toISOString() ?? null,
      lineNotifiedAt: article.lineNotifiedAt?.toISOString() ?? null,
    }
  }

  private serialize(row: NewsArticle): NewsArticleResponse {
    return {
      newsId: row.newsId.toString(),
      slug: row.slug,
      title: row.title,
      summary: row.summary,
      content: row.content,
      category: row.category,
      status: row.status,
      isPinned: row.isPinned,
      coverImageUrl: row.coverImageUrl,
      coverFileId: row.coverFileId ? row.coverFileId.toString() : null,
      publishedAt: row.publishedAt ? row.publishedAt.toISOString() : null,
      lineNotifiedAt: row.lineNotifiedAt ? row.lineNotifiedAt.toISOString() : null,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    }
  }
}
