import { describe, expect, it, vi, beforeEach } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { useTrainerSessionsQuery } from './useTrainerSessionsQuery'
import { trainingSessionService } from '@/services/training-session.service'
import type { TrainingSession } from '@/types/training-session'
import { createQueryWrapper } from '@/test/query-test-utils'

vi.mock('@/services/training-session.service', () => ({
  trainingSessionService: {
    getSessions: vi.fn(),
  },
}))

const sampleSessions: TrainingSession[] = [
  {
    sessionId: 'session-1',
    memberId: 'member-1',
    memberName: 'Nguyễn Văn A',
    trainerStaffId: 'staff-1',
    trainerName: 'HLV Minh',
    roomId: 'room-1',
    roomName: 'Phòng A',
    assignmentId: null,
    planDayId: null,
    workoutPlan: null,
    planDay: null,
    startTime: '2026-10-18T09:00:00Z',
    endTime: '2026-10-18T10:00:00Z',
    status: 'scheduled',
  },
]

describe('useTrainerSessionsQuery', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('fetches training sessions successfully with filters', async () => {
    vi.mocked(trainingSessionService.getSessions).mockResolvedValue({
      data: sampleSessions,
      total: 1,
    })

    const filters = { status: 'scheduled', page: 1, pageSize: 10 }
    const { result } = renderHook(() => useTrainerSessionsQuery(filters), {
      wrapper: createQueryWrapper(),
    })

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true)
    })

    expect(result.current.data).toEqual({
      data: sampleSessions,
      total: 1,
    })
    expect(trainingSessionService.getSessions).toHaveBeenCalledWith({
      ...filters,
      signal: expect.any(AbortSignal),
    })
  })

  it('handles error when fetching training sessions fails', async () => {
    vi.mocked(trainingSessionService.getSessions).mockRejectedValue(new Error('Server error'))

    const { result } = renderHook(() => useTrainerSessionsQuery(), {
      wrapper: createQueryWrapper(),
    })

    await waitFor(() => {
      expect(result.current.isError).toBe(true)
    })

    expect(result.current.error).toBeInstanceOf(Error)
    expect(result.current.error?.message).toBe('Server error')
  })
})
