import { beforeEach, describe, expect, it, vi } from 'vitest'
import { screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { newsService } from '@/services/news.service'
import { renderWithQueryClient } from '@/test/query-test-utils'
import MemberNewsDetailPage from './MemberNewsDetailPage'

vi.mock('@/services/news.service', () => ({
  newsService: {
    getFeedById: vi.fn(),
  },
}))

const mockedGetFeedById = vi.mocked(newsService.getFeedById)

describe('MemberNewsDetailPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    localStorage.setItem('gym-locale', 'vi')
  })

  it('renders minimalist read-only article view (cover, category, date, title, content) without author, reading time, related posts, or comment box', async () => {
    mockedGetFeedById.mockResolvedValueOnce({
      newsId: '42',
      slug: 'arnold-classic-2026',
      title: 'Arnold Classic 2026: Điểm nhấn kỹ thuật tạo khối',
      summary: 'Tổng hợp tiêu chí chấm điểm mới của IFBB Pro.',
      content: '## Điểm nhấn chính\n\n- Tỷ lệ đối xứng\n- Kiểm soát cơ lõi',
      category: 'fitness_news',
      status: 'published',
      isPinned: false,
      coverImageUrl: 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61',
      coverFileId: null,
      publishedAt: '2026-12-15T03:00:00.000Z',
      lineNotifiedAt: '2026-12-15T03:00:00.000Z',
      createdAt: '2026-12-15T03:00:00.000Z',
      updatedAt: '2026-12-15T03:00:00.000Z',
    })

    renderWithQueryClient(
      <MemoryRouter initialEntries={['/member/news/42']}>
        <Routes>
          <Route path="/member/news/:id" element={<MemberNewsDetailPage />} />
        </Routes>
      </MemoryRouter>
    )

    expect(
      await screen.findByRole('heading', { name: 'Arnold Classic 2026: Điểm nhấn kỹ thuật tạo khối' })
    ).toBeInTheDocument()
    expect(screen.getByText('Tin thể hình')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Điểm nhấn chính' })).toBeInTheDocument()
    expect(screen.getByText('Tỷ lệ đối xứng')).toBeInTheDocument()
    expect(screen.queryByText(/phút đọc/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/liên quan/i)).not.toBeInTheDocument()
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
  })

  it('renders dedicated not-found state with back link when API returns 404 (draft/archived/deleted)', async () => {
    mockedGetFeedById.mockRejectedValueOnce({ response: { status: 404 } })

    renderWithQueryClient(
      <MemoryRouter initialEntries={['/member/news/999']}>
        <Routes>
          <Route path="/member/news/:id" element={<MemberNewsDetailPage />} />
        </Routes>
      </MemoryRouter>
    )

    expect(await screen.findByText('Bài viết không tồn tại hoặc đã bị gỡ')).toBeInTheDocument()
    const backLinks = screen.getAllByRole('link', { name: 'Quay lại danh sách tin tức' })
    expect(backLinks.length).toBeGreaterThanOrEqual(1)
    for (const link of backLinks) {
      expect(link).toHaveAttribute('href', '/member/news')
    }
  })
})
