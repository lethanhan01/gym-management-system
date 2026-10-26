import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import TrainerDashboardPage from './DashboardPage'
import { memberService } from '@/services/member.service'
import { trainingSessionService } from '@/services/training-session.service'

vi.mock('@/services/member.service', () => ({
  memberService: {
    list: vi.fn(),
  },
}))

vi.mock('@/services/training-session.service', () => ({
  trainingSessionService: {
    getSessions: vi.fn(),
    updateSessionStatus: vi.fn(),
  },
}))

describe('TrainerDashboardPage', () => {
  let queryClient: QueryClient

  beforeEach(() => {
    vi.clearAllMocks()
    queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
      },
    })
  })

  it('renders dashboard with stats and empty session state when no sessions', async () => {
    vi.mocked(memberService.list).mockResolvedValue({
      data: [],
      meta: { total: 0, page: 1, limit: 10, totalPages: 0 },
    } as any)
    vi.mocked(trainingSessionService.getSessions).mockResolvedValue({
      data: [],
      meta: { total: 0, page: 1, limit: 10, totalPages: 0 },
    } as any)

    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter>
          <TrainerDashboardPage />
        </MemoryRouter>
      </QueryClientProvider>
    )

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1 })).toBeDefined()
      expect(screen.getByText('Tổng quan hôm nay')).toBeDefined()
    })
  })
})
