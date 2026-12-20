import { beforeEach, describe, expect, it, vi } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { newsService } from '@/services/news.service'
import { renderWithQueryClient } from '@/test/query-test-utils'
import type { NewsArticle } from '@/types/news'
import { DashboardNewsSection } from './DashboardNewsSection'

vi.mock('@/services/news.service', () => ({
  newsService: {
    listFeed: vi.fn(),
  },
}))

const mockedListFeed = vi.mocked(newsService.listFeed)

function makeArticle(overrides: Partial<NewsArticle> = {}): NewsArticle {
  return {
    newsId: '1',
    slug: 'mr-olympia-2026',
    title: 'Toàn cảnh Mr. Olympia 2026',
    summary: 'Tổng hợp điểm nhấn các hạng mục thi đấu đỉnh cao.',
    content: '## Điểm nhấn\n\nNội dung chi tiết.',
    category: 'fitness_news',
    status: 'published',
    isPinned: true,
    coverImageUrl: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48',
    coverFileId: null,
    publishedAt: '2026-12-18T02:00:00.000Z',
    lineNotifiedAt: '2026-12-18T02:00:00.000Z',
    createdAt: '2026-12-18T02:00:00.000Z',
    updatedAt: '2026-12-18T02:00:00.000Z',
    ...overrides,
  }
}

describe('DashboardNewsSection', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    localStorage.setItem('gym-locale', 'vi')
  })

  it('renders latest articles, filters by category tab, links to /member/news, and exposes no comment/reaction UI', async () => {
    const user = userEvent.setup()
    mockedListFeed.mockResolvedValue({
      data: [
        makeArticle({ newsId: '1', title: 'Toàn cảnh Mr. Olympia 2026', isPinned: true }),
        makeArticle({
          newsId: '2',
          title: 'Ưu đãi gói 12 tháng giảm 25%',
          category: 'promotion',
          isPinned: false,
        }),
      ],
      meta: { page: 1, pageSize: 3, totalItems: 2, totalPages: 1 },
    })

    renderWithQueryClient(
      <MemoryRouter>
        <DashboardNewsSection />
      </MemoryRouter>
    )

    expect(await screen.findByText('Toàn cảnh Mr. Olympia 2026')).toBeInTheDocument()
    expect(screen.getByText('Ưu đãi gói 12 tháng giảm 25%')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Xem tất cả/i })).toHaveAttribute('href', '/member/news')
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()

    const promoTab = screen.getByRole('tab', { name: 'Khuyến mãi' })
    await user.click(promoTab)

    await waitFor(() => {
      expect(mockedListFeed).toHaveBeenCalledWith(
        expect.objectContaining({ category: 'promotion', page: 1, pageSize: 3 })
      )
    })
  })
})
