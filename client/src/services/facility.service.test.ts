import { beforeEach, describe, expect, it, vi } from 'vitest'
import api from './api'
import { facilityService } from './facility.service'

vi.mock('./api', () => ({
  default: { get: vi.fn(), post: vi.fn(), patch: vi.fn(), delete: vi.fn() },
}))

describe('facilityService AbortSignal contract', () => {
  beforeEach(() => vi.clearAllMocks())

  it('forwards AbortSignal for all room and equipment GET endpoints', async () => {
    const controller = new AbortController()
    const { signal } = controller

    vi.mocked(api.get).mockResolvedValueOnce({ data: { success: true, data: [] } } as never)
    await facilityService.listRooms({ search: 'cardio', signal })
    expect(api.get).toHaveBeenLastCalledWith('/rooms/lookup', {
      params: { search: 'cardio', pageSize: 100 },
      signal,
    })

    vi.mocked(api.get).mockResolvedValueOnce({ data: { success: true, data: { roomId: 'r-1' } } } as never)
    await facilityService.getRoom({ roomId: 'r-1', signal })
    expect(api.get).toHaveBeenLastCalledWith('/rooms/r-1', { signal })

    vi.mocked(api.get).mockResolvedValueOnce({
      data: { success: true, data: { equipmentId: 'eq-1' } },
    } as never)
    await facilityService.getEquipment({ equipmentId: 'eq-1', signal })
    expect(api.get).toHaveBeenLastCalledWith('/equipment/eq-1', { signal })

    vi.mocked(api.get).mockResolvedValueOnce({ data: { success: true, data: [] } } as never)
    await facilityService.listMaintenanceLogs({ equipmentId: 'eq-1', signal })
    expect(api.get).toHaveBeenLastCalledWith('/equipment/eq-1/maintenance-logs', { signal })
  })
})
