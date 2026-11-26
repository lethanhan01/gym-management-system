import { beforeEach, describe, expect, it, vi } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import OwnerDashboardPage from './DashboardPage'
import { renderWithQueryClient } from '@/test/query-test-utils'
import { memberService } from '@/services/member.service'
import { feedbackService } from '@/services/feedback.service'
import packageService from '@/services/package.service'
import { facilityService } from '@/services/facility.service'

vi.mock('@/services/member.service', () => ({
  memberService: { list: vi.fn() },
}))

vi.mock('@/services/feedback.service', () => ({
  feedbackService: { list: vi.fn() },
}))

vi.mock('@/services/package.service', () => ({
  default: { list: vi.fn() },
}))

vi.mock('@/services/facility.service', () => ({
  facilityService: { listEquipment: vi.fn() },
}))

describe('OwnerDashboardPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders aggregated KPI counts when queries succeed', async () => {
    vi.mocked(memberService.list).mockResolvedValue({
      data: [],
      total: 42,
      page: 1,
      totalPages: 1,
    })
    vi.mocked(feedbackService.list).mockResolvedValue({
      data: [],
      total: 9,
    })
    vi.mocked(packageService.list).mockResolvedValue({
      data: [],
      meta: { page: 1, pageSize: 1, total: 17 },
    })
    vi.mocked(facilityService.listEquipment)
      .mockResolvedValueOnce({ data: [], total: 2, totalPages: 1 })
      .mockResolvedValueOnce({ data: [], total: 1, totalPages: 1 })

    renderWithQueryClient(
      <MemoryRouter>
        <OwnerDashboardPage />
      </MemoryRouter>
    )

    await waitFor(() => {
      expect(screen.getAllByText('42').length).toBeGreaterThan(0)
      expect(screen.getAllByText('17').length).toBeGreaterThan(0)
      expect(screen.getAllByText('9').length).toBeGreaterThan(0)
    })
  })

  it('renders error state when overview query fails', async () => {
    vi.mocked(memberService.list).mockRejectedValue(new Error('Network down'))
    vi.mocked(feedbackService.list).mockResolvedValue({ data: [], total: 0 })
    vi.mocked(packageService.list).mockResolvedValue({ data: [], meta: { page: 1, pageSize: 1, total: 0 } })
    vi.mocked(facilityService.listEquipment).mockResolvedValue({ data: [], total: 0, totalPages: 1 })

    renderWithQueryClient(
      <MemoryRouter>
        <OwnerDashboardPage />
      </MemoryRouter>
    )

    await waitFor(() => {
      expect(screen.getByText('Network down')).toBeDefined()
    })
  })
})
