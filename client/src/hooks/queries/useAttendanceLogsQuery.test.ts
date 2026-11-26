import { describe, expect, it, vi, beforeEach } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { useAttendanceLogsQuery } from './useAttendanceLogsQuery'
import { attendanceService } from '@/services/attendance.service'
import type { AttendanceLog } from '@/types/attendance'
import { createQueryWrapper } from '@/test/query-test-utils'

vi.mock('@/services/attendance.service', () => ({
  attendanceService: {
    getAttendance: vi.fn(),
  },
}))

const sampleLogs: AttendanceLog[] = [
  {
    attendanceId: 'att-1',
    memberId: 'm-1',
    memberCode: 'MEM-001',
    memberName: 'Nguyễn Văn A',
    subscriptionId: 'sub-1',
    sessionId: null,
    startTime: '2026-10-18T08:00:00Z',
    endTime: '2026-10-18T09:30:00Z',
    method: 'qr',
  },
]

describe('useAttendanceLogsQuery', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('fetches attendance logs successfully when memberId is provided', async () => {
    vi.mocked(attendanceService.getAttendance).mockResolvedValue({
      data: sampleLogs,
      total: 1,
    })

    const filters = { memberId: 'm-1', from: '2026-10-01', to: '2026-10-31', pageSize: 100 }
    const { result } = renderHook(() => useAttendanceLogsQuery(filters), {
      wrapper: createQueryWrapper(),
    })

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true)
    })

    expect(result.current.data).toEqual({
      data: sampleLogs,
      total: 1,
    })
    expect(attendanceService.getAttendance).toHaveBeenCalledWith({
      ...filters,
      signal: expect.any(AbortSignal),
    })
  })

  it('does not trigger query when memberId is empty', () => {
    const { result } = renderHook(() => useAttendanceLogsQuery({ memberId: '' }), {
      wrapper: createQueryWrapper(),
    })

    expect(result.current.fetchStatus).toBe('idle')
    expect(attendanceService.getAttendance).not.toHaveBeenCalled()
  })

  it('handles error when fetching attendance logs fails', async () => {
    vi.mocked(attendanceService.getAttendance).mockRejectedValue(new Error('Network error'))

    const { result } = renderHook(() => useAttendanceLogsQuery({ memberId: 'm-1' }), {
      wrapper: createQueryWrapper(),
    })

    await waitFor(() => {
      expect(result.current.isError).toBe(true)
    })

    expect(result.current.error).toBeInstanceOf(Error)
    expect(result.current.error?.message).toBe('Network error')
  })
})
