import { beforeEach, describe, expect, it, vi } from 'vitest'
import api from './api'
import workoutService from './workout.service'

vi.mock('./api', () => ({
  default: { get: vi.fn(), post: vi.fn(), patch: vi.fn(), delete: vi.fn() },
}))

describe('workoutService AbortSignal contract', () => {
  beforeEach(() => vi.clearAllMocks())

  it('forwards AbortSignal for exercise catalog and metadata GET endpoints', async () => {
    const controller = new AbortController()
    const { signal } = controller

    vi.mocked(api.get).mockResolvedValueOnce({
      data: { success: true, data: [], meta: { page: 1, pageSize: 20, totalItems: 0, totalPages: 1 } },
    } as never)
    await workoutService.getExercises({ q: 'squat', page: 1, signal })
    expect(api.get).toHaveBeenLastCalledWith('/exercises', {
      params: { q: 'squat', page: 1 },
      signal,
    })

    vi.mocked(api.get).mockResolvedValueOnce({ data: { success: true, data: [] } } as never)
    await workoutService.getBodyParts({ signal })
    expect(api.get).toHaveBeenLastCalledWith('/exercises/body-parts', { signal })

    vi.mocked(api.get).mockResolvedValueOnce({ data: { success: true, data: [] } } as never)
    await workoutService.getEquipments({ signal })
    expect(api.get).toHaveBeenLastCalledWith('/exercises/equipments', { signal })

    vi.mocked(api.get).mockResolvedValueOnce({ data: { success: true, data: [] } } as never)
    await workoutService.getMuscles({ signal })
    expect(api.get).toHaveBeenLastCalledWith('/exercises/muscles', { signal })
  })

  it('forwards AbortSignal for workout plan, assignment, and log GET endpoints', async () => {
    const controller = new AbortController()
    const { signal } = controller

    vi.mocked(api.get).mockResolvedValueOnce({ data: { success: true, data: [] } } as never)
    await workoutService.getPlanAssignments({ planId: 'plan-1', signal })
    expect(api.get).toHaveBeenLastCalledWith('/workout-plans/plan-1/assignments', { signal })

    vi.mocked(api.get).mockResolvedValueOnce({ data: { success: true, data: [] } } as never)
    await workoutService.getPlans({ signal })
    expect(api.get).toHaveBeenLastCalledWith('/workout-plans', { signal })

    vi.mocked(api.get).mockResolvedValueOnce({ data: { success: true, data: [] } } as never)
    await workoutService.getSuggestedPlans({ signal })
    expect(api.get).toHaveBeenLastCalledWith('/workout-plans/suggested', { signal })

    vi.mocked(api.get).mockResolvedValueOnce({ data: { success: true, data: { planId: 'plan-1' } } } as never)
    await workoutService.getPlan({ id: 'plan-1', signal })
    expect(api.get).toHaveBeenLastCalledWith('/workout-plans/plan-1', { signal })

    vi.mocked(api.get).mockResolvedValueOnce({ data: { success: true, data: [] } } as never)
    await workoutService.getAssignments({ memberId: 'mem-1', status: 'active', limit: 5, signal })
    expect(api.get).toHaveBeenLastCalledWith('/workout-plans/members/mem-1/assignments', {
      params: { status: 'active', limit: 5 },
      signal,
    })

    vi.mocked(api.get).mockResolvedValueOnce({ data: { success: true, data: [] } } as never)
    await workoutService.getLogs({ assignmentId: 'asg-1', limit: 10, signal })
    expect(api.get).toHaveBeenLastCalledWith('/workout-logs', {
      params: { assignmentId: 'asg-1', limit: 10 },
      signal,
    })
  })
})
