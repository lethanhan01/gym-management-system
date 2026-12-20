import { describe, expect, it, vi, beforeEach } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { useTrainerPlansQuery } from './useTrainerPlansQuery'
import workoutService from '@/services/workout.service'
import type { WorkoutPlan } from '@/types/workout'
import { createQueryWrapper } from '@/test/query-test-utils'

vi.mock('@/services/workout.service', () => ({
  default: {
    getPlans: vi.fn(),
  },
}))

const samplePlans: WorkoutPlan[] = [
  {
    planId: 'plan-1',
    name: 'Giáo án tăng cơ 30 ngày',
    description: 'Tập trung cơ ngực và lưng',
    status: 'active',
    creatorType: 'staff',
    creatorStaffId: 'staff-1',
    creatorMemberId: null,
    createdAt: '2026-01-01',
    deletedAt: null,
  },
]

describe('useTrainerPlansQuery', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('fetches workout plans successfully', async () => {
    vi.mocked(workoutService.getPlans).mockResolvedValue(samplePlans)

    const { result } = renderHook(() => useTrainerPlansQuery(), {
      wrapper: createQueryWrapper(),
    })

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true)
    })

    expect(result.current.data).toEqual(samplePlans)
    expect(workoutService.getPlans).toHaveBeenCalledWith({ signal: expect.any(AbortSignal) })
  })

  it('handles error when fetching workout plans fails', async () => {
    vi.mocked(workoutService.getPlans).mockRejectedValue(new Error('Network failure'))

    const { result } = renderHook(() => useTrainerPlansQuery(), {
      wrapper: createQueryWrapper(),
    })

    await waitFor(() => {
      expect(result.current.isError).toBe(true)
    })

    expect(result.current.error).toBeInstanceOf(Error)
    expect(result.current.error?.message).toBe('Network failure')
  })
})
