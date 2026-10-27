import { describe, expect, it, vi, beforeEach } from 'vitest'
import { renderHook, waitFor, act } from '@testing-library/react'
import {
  useStaffAttendanceToday,
  useStaffCheckIn,
  useStaffCheckOut,
} from './useStaffAttendanceQueries'
import staffAttendanceService from '@/services/staffAttendance.service'
import type { StaffAttendanceLog } from '@/types/staff-attendance'
import { createQueryWrapper } from '@/test/query-test-utils'

vi.mock('@/services/staffAttendance.service', () => ({
  default: {
    getMyAttendance: vi.fn(),
    checkIn: vi.fn(),
    checkOut: vi.fn(),
  },
}))

vi.mock('@/lib/toast', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
  },
}))

const sampleStaffLogs: StaffAttendanceLog[] = [
  {
    logId: 'log-1',
    staffId: 's-1',
    staffName: 'Staff Member',
    checkIn: '2026-10-27T08:00:00Z',
    checkOut: null,
    workShift: 'morning',
    totalHours: null,
  },
]

describe('useStaffAttendanceQueries', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('fetches today logs and computes openLog', async () => {
    vi.mocked(staffAttendanceService.getMyAttendance).mockResolvedValue({
      data: sampleStaffLogs,
      total: 1,
    })

    const { result } = renderHook(() => useStaffAttendanceToday(), {
      wrapper: createQueryWrapper(),
    })

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true)
    })

    expect(result.current.data?.todayLogs).toEqual(sampleStaffLogs)
    expect(result.current.data?.openLog?.logId).toBe('log-1')
  })

  it('performs check-in mutation successfully', async () => {
    const newLog: StaffAttendanceLog = {
      logId: 'log-2',
      staffId: 's-1',
      staffName: 'Staff Member',
      checkIn: '2026-10-27T13:00:00Z',
      checkOut: null,
      workShift: 'afternoon',
      totalHours: null,
    }
    vi.mocked(staffAttendanceService.checkIn).mockResolvedValue(newLog)

    const { result } = renderHook(() => useStaffCheckIn(), {
      wrapper: createQueryWrapper(),
    })

    act(() => {
      result.current.mutate()
    })

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true)
    })
    expect(staffAttendanceService.checkIn).toHaveBeenCalled()
  })

  it('performs check-out mutation successfully', async () => {
    const updatedLog: StaffAttendanceLog = {
      ...sampleStaffLogs[0],
      checkOut: '2026-10-27T12:00:00Z',
      totalHours: 4,
    }
    vi.mocked(staffAttendanceService.checkOut).mockResolvedValue(updatedLog)

    const { result } = renderHook(() => useStaffCheckOut(), {
      wrapper: createQueryWrapper(),
    })

    act(() => {
      result.current.mutate()
    })

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true)
    })
    expect(staffAttendanceService.checkOut).toHaveBeenCalled()
  })
})
