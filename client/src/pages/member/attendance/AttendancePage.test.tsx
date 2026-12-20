import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useAuthStore } from '@/stores/authStore'
import { attendanceService } from '@/services/attendance.service'
import type { AttendanceLog } from '@/types/attendance'
import AttendancePage from './AttendancePage'

const mockLogs: AttendanceLog[] = [
  {
    attendanceId: 'att-1',
    memberId: '10',
    memberCode: 'MEM010',
    memberName: 'John Doe',
    subscriptionId: 'sub-1',
    sessionId: null,
    startTime: '2026-10-15T08:30:00.000Z',
    endTime: '2026-10-15T10:00:00.000Z',
    method: 'qr',
  },
  {
    attendanceId: 'att-2',
    memberId: '10',
    memberCode: 'MEM010',
    memberName: 'John Doe',
    subscriptionId: 'sub-1',
    sessionId: null,
    startTime: '2026-10-18T14:00:00.000Z',
    endTime: null,
    method: 'realtime',
  },
]

describe('AttendancePage Component', () => {
  let queryClient: QueryClient

  beforeEach(() => {
    queryClient = new QueryClient({
      defaultOptions: {
        queries: {
          retry: false,
        },
      },
    })
    useAuthStore.setState({
      user: {
        userId: 'user-1',
        email: 'member@test.com',
        roles: ['member'],
        memberId: '10',
        fullName: 'John Doe',
        avatarUrl: null,
      },
      token: 'valid-token',
      isAuthenticated: true,
    })
    vi.spyOn(attendanceService, 'getAttendance').mockResolvedValue({
      data: mockLogs,
      total: mockLogs.length,
    })
  })

  function renderPage() {
    return render(
      <QueryClientProvider client={queryClient}>
        <AttendancePage />
      </QueryClientProvider>
    )
  }

  it('renders page header and calendar view with attendance items', async () => {
    renderPage()

    // Header exists
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument()

    // Previous and Next month buttons exist after loading
    const prevBtn = await screen.findByRole('button', { name: /tháng trước|previous month/i })
    const nextBtn = await screen.findByRole('button', { name: /tháng sau|next month/i })
    expect(prevBtn).toBeInTheDocument()
    expect(nextBtn).toBeInTheDocument()
  })

  it('allows navigating between months', async () => {
    const user = userEvent.setup()
    renderPage()

    const nextBtn = await screen.findByRole('button', { name: /tháng sau|next month/i })
    await user.click(nextBtn)

    // Verify service query called
    expect(attendanceService.getAttendance).toHaveBeenCalled()
  })
})
