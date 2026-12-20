import 'reflect-metadata'
import { BadRequestException } from '@nestjs/common'
import { NewsCategory, NewsStatus } from '@prisma/client'
import { PERMISSION_KEY } from '../common/decorators/require-permission.decorator'
import { NewsController } from './news.controller'
import { NewsService } from './news.service'

const mockNewsService = {
  listFeed: jest.fn(),
  getFeedById: jest.fn(),
  listAdmin: jest.fn(),
  getAdminById: jest.fn(),
  create: jest.fn(),
  update: jest.fn(),
  updateStatus: jest.fn(),
  updatePin: jest.fn(),
  resendLineNotification: jest.fn(),
  remove: jest.fn(),
  saveUploadedCover: jest.fn(),
}

const mockUser = {
  userId: 5n,
  sub: '5',
  email: 'staff@rogym.vn',
  roles: ['staff'],
} as any

describe('NewsController', () => {
  let controller: NewsController

  beforeEach(() => {
    jest.clearAllMocks()
    controller = new NewsController(mockNewsService as unknown as NewsService)
  })

  it('enforces news.read on feed endpoints and news.manage on admin endpoints', () => {
    expect(Reflect.getMetadata(PERMISSION_KEY, NewsController.prototype.listFeed)).toBe(
      'news.read'
    )
    expect(Reflect.getMetadata(PERMISSION_KEY, NewsController.prototype.feedDetail)).toBe(
      'news.read'
    )
    expect(Reflect.getMetadata(PERMISSION_KEY, NewsController.prototype.listAdmin)).toBe(
      'news.manage'
    )
    expect(Reflect.getMetadata(PERMISSION_KEY, NewsController.prototype.detail)).toBe(
      'news.manage'
    )
    expect(Reflect.getMetadata(PERMISSION_KEY, NewsController.prototype.create)).toBe(
      'news.manage'
    )
    expect(Reflect.getMetadata(PERMISSION_KEY, NewsController.prototype.uploadCover)).toBe(
      'news.manage'
    )
    expect(Reflect.getMetadata(PERMISSION_KEY, NewsController.prototype.update)).toBe(
      'news.manage'
    )
    expect(Reflect.getMetadata(PERMISSION_KEY, NewsController.prototype.updateStatus)).toBe(
      'news.manage'
    )
    expect(Reflect.getMetadata(PERMISSION_KEY, NewsController.prototype.updatePin)).toBe(
      'news.manage'
    )
    expect(Reflect.getMetadata(PERMISSION_KEY, NewsController.prototype.notifyLine)).toBe(
      'news.manage'
    )
    expect(Reflect.getMetadata(PERMISSION_KEY, NewsController.prototype.remove)).toBe(
      'news.manage'
    )
  })

  it('delegates feed, admin CRUD, status, pin, notify-line and delete calls to NewsService', async () => {
    mockNewsService.listFeed.mockResolvedValueOnce({ data: [], meta: { page: 1 } })
    await expect(controller.listFeed({ page: 1 })).resolves.toEqual({
      success: true,
      data: [],
      meta: { page: 1 },
    })

    mockNewsService.getFeedById.mockResolvedValueOnce({ data: { newsId: '7' } })
    await expect(controller.feedDetail(7)).resolves.toEqual({
      success: true,
      data: { newsId: '7' },
    })
    expect(mockNewsService.getFeedById).toHaveBeenCalledWith(7n)

    mockNewsService.create.mockResolvedValueOnce({ data: { newsId: '8' } })
    await controller.create(
      {
        title: 'Test',
        summary: 'Summary long enough',
        content: 'Content long enough for test',
        category: NewsCategory.event,
      },
      mockUser
    )
    expect(mockNewsService.create).toHaveBeenCalledWith(expect.any(Object), 5n)

    mockNewsService.updateStatus.mockResolvedValueOnce({ data: { newsId: '8' } })
    await controller.updateStatus(8, { status: NewsStatus.published }, mockUser)
    expect(mockNewsService.updateStatus).toHaveBeenCalledWith(8n, NewsStatus.published, 5n)

    mockNewsService.updatePin.mockResolvedValueOnce({ data: { newsId: '8', isPinned: true } })
    await controller.updatePin(8, { isPinned: true }, mockUser)
    expect(mockNewsService.updatePin).toHaveBeenCalledWith(8n, true, 5n)

    mockNewsService.resendLineNotification.mockResolvedValueOnce({ data: { sentBatches: 1 } })
    await controller.notifyLine(8, mockUser)
    expect(mockNewsService.resendLineNotification).toHaveBeenCalledWith(8n, 5n)

    await controller.remove(8, mockUser)
    expect(mockNewsService.remove).toHaveBeenCalledWith(8n, 5n)
  })

  it('throws BadRequestException when uploadCover receives no file', async () => {
    await expect(
      controller.uploadCover(undefined as unknown as Express.Multer.File, mockUser)
    ).rejects.toBeInstanceOf(BadRequestException)
  })
})
