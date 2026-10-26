import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi, beforeEach } from 'vitest'
import CheckInPage from './CheckInPage'
import { attendanceService } from '@/services/attendance.service'
import type { AttendanceLog, QrTokenResponse } from '@/types/attendance'

vi.mock('@/services/attendance.service', () => ({
  attendanceService: {
    getAttendance: vi.fn(),
    getQrToken: vi.fn(),
    manualCheckin: vi.fn(),
  },
}))

describe('Staff CheckInPage Component', () => {
  const mockQrToken: QrTokenResponse = {
    token: 'STAFF_QR_TOKEN_123',
    payload: { version: 'v1', date: '2026-10-12' },
    validDate: '2026-10-12',
    expiresAt: new Date(Date.now() + 3600000).toISOString(),
  }

  const mockAttendanceLogs: AttendanceLog[] = [
    {
      attendanceId: 'att-001',
      memberId: 'mem-001',
      memberCode: 'MEM001',
      memberName: 'Nguyen Van A',
      subscriptionId: 'sub-001',
      sessionId: null,
      startTime: new Date().toISOString(),
      endTime: null,
      method: 'qr',
    },
  ]

  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(attendanceService.getAttendance).mockResolvedValue({
      data: mockAttendanceLogs,
      total: 1,
    })
    vi.mocked(attendanceService.getQrToken).mockResolvedValue(mockQrToken)
  })

  it('TC-STAFF-CK-01: renders member code form, search input, and today checkins', async () => {
    render(
      <MemoryRouter>
        <CheckInPage />
      </MemoryRouter>
    )

    expect(document.querySelector('form')).toBeInTheDocument()
    expect(screen.getByRole('searchbox')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Check-in/i })).toBeInTheDocument()

    await waitFor(() => {
      expect(screen.getByText('Nguyen Van A')).toBeInTheDocument()
      expect(screen.getByText('MEM001')).toBeInTheDocument()
    })
  })

  it('TC-STAFF-CK-02: executes manual check-in when form is submitted with member code', async () => {
    const user = userEvent.setup()
    const newLog: AttendanceLog = {
      attendanceId: 'att-002',
      memberId: 'mem-002',
      memberCode: 'MEM002',
      memberName: 'Tran Thi B',
      subscriptionId: 'sub-002',
      sessionId: null,
      startTime: new Date().toISOString(),
      endTime: null,
      method: 'manual',
    }
    vi.mocked(attendanceService.manualCheckin).mockResolvedValue(newLog)

    render(
      <MemoryRouter>
        <CheckInPage />
      </MemoryRouter>
    )

    const input = screen.getByRole('searchbox')
    await user.type(input, 'mem002')

    const submitBtn = screen.getByRole('button', { name: /Check-in/i })
    await waitFor(() => expect(submitBtn).not.toBeDisabled())
    await user.click(submitBtn)

    await waitFor(() => {
      expect(attendanceService.manualCheckin).toHaveBeenCalledWith(
        expect.objectContaining({
          memberCode: 'MEM002',
        })
      )
      expect(screen.getByText('Tran Thi B')).toBeInTheDocument()
    })
  })

  it('TC-STAFF-CK-03: refreshes QR code token when refresh button is clicked', async () => {
    const user = userEvent.setup()

    render(
      <MemoryRouter>
        <CheckInPage />
      </MemoryRouter>
    )

    const refreshBtn = screen.getByRole('button', { name: /Làm mới QR/i })
    await waitFor(() => expect(refreshBtn).not.toBeDisabled())
    await user.click(refreshBtn)

    await waitFor(() => {
      expect(attendanceService.getQrToken).toHaveBeenCalledTimes(2)
    })
  })
})
