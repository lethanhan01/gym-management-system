import { beforeEach, describe, expect, it, vi } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { newsService } from '@/services/news.service'
import { renderWithQueryClient } from '@/test/query-test-utils'
import MemberNewsListPage from './MemberNewsListPage'

vi.mock('@/services/news.service', () => ({
  newsService: {
    listFeed: vi.fn(),
  },
}))

const mockedListFeed = vi.mocked(newsService.listFeed)

describe('MemberNewsListPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    localStorage.setItem('gym-locale', 'vi')
  })

  it('loads news feed with URL filters and renders empty state when no articles match', async () => {
    const user = userEvent.setup()
    mockedListFeed.mockResolvedValue({
      data: [],
      meta: { page: 1, pageSize: 9, totalItems: 0, totalPages: 1 },
    })

    renderWithQueryClient(
      <MemoryRouter initialEntries={['/member/news?category=fitness_news']}>
        <Routes>
          <Route path="/member/news" element={<MemberNewsListPage />} />
        </Routes>
      </MemoryRouter>
    )

    await waitFor(() => {
      expect(mockedListFeed).toHaveBeenCalledWith(
        expect.objectContaining({ category: 'fitness_news', page: 1, pageSize: 9 })
      )
    })
    expect(await screen.findByText('Chưa có bài viết nào')).toBeInTheDocument()

    const searchInput = screen.getByPlaceholderText(/Tìm theo tiêu đề/i)
    await user.type(searchInput, 'Olympia')

    await waitFor(() => {
      expect(mockedListFeed).toHaveBeenCalledWith(
        expect.objectContaining({ category: 'fitness_news', search: 'Olympia', page: 1 })
      )
    })
  })
})
