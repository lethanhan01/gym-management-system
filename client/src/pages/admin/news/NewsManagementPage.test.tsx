import { beforeEach, describe, expect, it, vi } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { newsService } from '@/services/news.service'
import { renderWithQueryClient } from '@/test/query-test-utils'
import type { NewsArticle } from '@/types/news'
import NewsManagementPage from './NewsManagementPage'

vi.mock('@/services/news.service', () => ({
  newsService: {
    listAdmin: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    updateStatus: vi.fn(),
    updatePin: vi.fn(),
    resendLineNotification: vi.fn(),
    remove: vi.fn(),
    uploadCover: vi.fn(),
  },
}))

vi.mock('@/lib/toast', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
  },
}))

const mockedService = vi.mocked(newsService)

function makeArticle(overrides: Partial<NewsArticle> = {}): NewsArticle {
  return {
    newsId: '1',
    slug: 'tin-khuyen-mai',
    title: 'Ưu đãi cuối năm 25%',
    summary: 'Giảm giá gói tập dài hạn trong tháng 12.',
    content: '## Chi tiết ưu đãi\n\nNội dung khuyến mãi hấp dẫn dành cho hội viên.',
    category: 'promotion',
    status: 'draft',
    isPinned: false,
    coverImageUrl: 'https://images.unsplash.com/photo-1571902943202-507ec2618e8f',
    coverFileId: null,
    publishedAt: null,
    lineNotifiedAt: null,
    createdAt: '2026-12-18T01:00:00.000Z',
    updatedAt: '2026-12-18T01:00:00.000Z',
    ...overrides,
  }
}

describe('NewsManagementPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    localStorage.setItem('gym-locale', 'vi')
  })

  it('lists articles and confirms first-time publish, manual LINE resend, pin toggle, and delete', async () => {
    const user = userEvent.setup()
    const draftArticle = makeArticle({ newsId: '1', status: 'draft', lineNotifiedAt: null })
    const publishedArticle = makeArticle({
      newsId: '2',
      title: 'Mr. Olympia 2026',
      category: 'fitness_news',
      status: 'published',
      isPinned: true,
      publishedAt: '2026-12-17T02:00:00.000Z',
      lineNotifiedAt: '2026-12-17T02:00:00.000Z',
    })

    mockedService.listAdmin.mockResolvedValue({
      data: [draftArticle, publishedArticle],
      meta: { page: 1, pageSize: 10, totalItems: 2, totalPages: 1 },
    })
    mockedService.updateStatus.mockResolvedValue({ ...draftArticle, status: 'published' })
    mockedService.resendLineNotification.mockResolvedValue({
      eligibleRecipients: 20,
      sentBatches: 1,
      failedBatches: 0,
      lineNotifiedAt: '2026-12-18T03:00:00.000Z',
    })
    mockedService.updatePin.mockResolvedValue({ ...draftArticle, isPinned: true })
    mockedService.remove.mockResolvedValue(undefined)

    renderWithQueryClient(
      <MemoryRouter>
        <NewsManagementPage />
      </MemoryRouter>
    )

    expect(await screen.findByText('Ưu đãi cuối năm 25%')).toBeInTheDocument()
    expect(screen.getByText('Mr. Olympia 2026')).toBeInTheDocument()

    // Xuất bản bài nháp lần đầu -> hiện hộp thoại xác nhận gửi LINE
    await user.click(screen.getByRole('button', { name: 'Xuất bản' }))
    expect(await screen.findByText('Xuất bản bài viết & gửi LINE?')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Xuất bản & Gửi LINE' }))
    await waitFor(() => {
      expect(mockedService.updateStatus).toHaveBeenCalledWith('1', 'published')
    })

    // Gửi lại LINE cho bài đã xuất bản
    await user.click(screen.getByRole('button', { name: 'Gửi lại LINE' }))
    expect(await screen.findByText('Gửi lại thông báo LINE?')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Gửi thông báo LINE' }))
    await waitFor(() => {
      expect(mockedService.resendLineNotification).toHaveBeenCalledWith('2')
    })

    // Ghim nổi bật
    await user.click(screen.getByRole('button', { name: 'Ghim nổi bật' }))
    await waitFor(() => {
      expect(mockedService.updatePin).toHaveBeenCalledWith('1', true)
    })

    // Xóa bài
    const deleteBtns = screen.getAllByRole('button', { name: 'Xóa bài' })
    await user.click(deleteBtns[0])
    expect(await screen.findByText('Xóa bài viết này?')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Xóa' }))
    await waitFor(() => {
      expect(mockedService.remove).toHaveBeenCalledWith('1')
    })
  })

  it('opens create modal, validates required fields with Zod, previews Markdown, and submits', async () => {
    const user = userEvent.setup()
    mockedService.listAdmin.mockResolvedValue({
      data: [],
      meta: { page: 1, pageSize: 10, totalItems: 0, totalPages: 1 },
    })
    mockedService.create.mockResolvedValue(makeArticle({ newsId: '99' }))

    renderWithQueryClient(
      <MemoryRouter>
        <NewsManagementPage />
      </MemoryRouter>
    )

    await user.click(await screen.findByRole('button', { name: 'Tạo bài viết' }))
    expect(await screen.findByText('Tạo bài viết mới')).toBeInTheDocument()

    // Submit rỗng để kiểm tra Zod validation
    await user.click(screen.getByRole('button', { name: 'Lưu bài viết' }))
    expect(await screen.findByText('Tiêu đề cần ít nhất 3 ký tự.')).toBeInTheDocument()

    await user.type(screen.getByLabelText(/Tiêu đề bài viết/i), 'Giải thể hình thế giới 2026')
    await user.type(
      screen.getByLabelText(/Tóm tắt ngắn/i),
      'Tóm tắt ngắn gọn về sự kiện thể hình lớn.'
    )
    await user.type(
      screen.getByLabelText(/Nội dung bài viết/i),
      '## Điểm nhấn\n\nNội dung chi tiết đủ dài trên hai mươi ký tự.'
    )

    // Chuyển sang tab Xem trước
    await user.click(screen.getByRole('button', { name: 'Xem trước' }))
    expect(screen.getByRole('heading', { name: 'Điểm nhấn' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Lưu bài viết' }))
    await waitFor(() => {
      expect(mockedService.create).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'Giải thể hình thế giới 2026',
          status: 'draft',
        })
      )
    })
  })
})
