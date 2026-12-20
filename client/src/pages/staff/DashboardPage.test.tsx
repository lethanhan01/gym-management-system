import { beforeEach, describe, expect, it, vi } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import StaffDashboardPage from './DashboardPage'
import { renderWithQueryClient } from '@/test/query-test-utils'
import { staffService } from '@/services/staff.service'
import { attendanceService } from '@/services/attendance.service'
import { feedbackService } from '@/services/feedback.service'
import { memberService } from '@/services/member.service'

vi.mock('@/services/staff.service', () => ({
  staffService: { getMe: vi.fn() },
}))

vi.mock('@/services/attendance.service', () => ({
  attendanceService: { getAttendance: vi.fn() },
}))

vi.mock('@/services/feedback.service', () => ({
  feedbackService: { list: vi.fn() },
}))

vi.mock('@/services/member.service', () => ({
  memberService: { list: vi.fn() },
}))

vi.mock('@/hooks/queries/useStaffAttendanceQueries', () => ({
  useStaffAttendanceToday: () => ({ data: { openLog: null, todayLogs: [] } }),
  useStaffCheckIn: () => ({ isPending: false, mutateAsync: vi.fn() }),
  useStaffCheckOut: () => ({ isPending: false, mutateAsync: vi.fn() }),
}))

describe('StaffDashboardPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('loads overview data via TanStack Query and displays totals', async () => {
    vi.mocked(staffService.getMe).mockResolvedValue({
      staffId: 's1',
      userId: 'u1',
      staffCode: 'ST01',
      fullName: 'Linh Staff',
      email: 'staff@gym.local',
      phone: '0900000000',
      position: 'staff',
      status: 'active',
    })
    vi.mocked(attendanceService.getAttendance).mockResolvedValue({
      data: [],
      total: 0,
    })
    vi.mocked(feedbackService.list).mockResolvedValue({
      data: [],
      total: 0,
    })
    vi.mocked(memberService.list).mockResolvedValue({
      data: [],
      total: 18,
      page: 1,
      totalPages: 1,
    })

    renderWithQueryClient(
      <MemoryRouter>
        <StaffDashboardPage />
      </MemoryRouter>
    )

    await waitFor(() => {
      expect(screen.getByText('18')).toBeDefined()
    })
  })

  it('renders error state when overview fetch fails', async () => {
    vi.mocked(staffService.getMe).mockRejectedValue(new Error('Server error'))
    vi.mocked(attendanceService.getAttendance).mockResolvedValue({ data: [], total: 0 })
    vi.mocked(feedbackService.list).mockResolvedValue({ data: [], total: 0 })
    vi.mocked(memberService.list).mockResolvedValue({ data: [], total: 0, page: 1, totalPages: 1 })

    renderWithQueryClient(
      <MemoryRouter>
        <StaffDashboardPage />
      </MemoryRouter>
    )

    await waitFor(() => {
      expect(screen.getByText('Server error')).toBeDefined()
    })
  })
})
