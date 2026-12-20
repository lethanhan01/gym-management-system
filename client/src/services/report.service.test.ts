import { beforeEach, describe, expect, it, vi } from 'vitest'
import api from './api'
import { reportService } from './report.service'

vi.mock('./api', () => ({ default: { get: vi.fn() } }))

describe('reportService AbortSignal contract', () => {
  beforeEach(() => vi.clearAllMocks())

  it('forwards AbortSignal for all 7 report GET endpoints', async () => {
    const controller = new AbortController()
    const { signal } = controller

    vi.mocked(api.get).mockResolvedValue({ data: { success: true, data: [] } } as never)

    await reportService.getRevenue({ from: '2026-01-01', to: '2026-01-31', method: 'cash', signal })
    expect(api.get).toHaveBeenLastCalledWith('/reports/revenue', {
      params: { from: '2026-01-01', to: '2026-01-31', method: 'cash' },
      signal,
    })

    await reportService.getMembers({ from: '2026-01-01', to: '2026-01-31', signal })
    expect(api.get).toHaveBeenLastCalledWith('/reports/members', {
      params: { from: '2026-01-01', to: '2026-01-31' },
      signal,
    })

    await reportService.getRenewals({ from: '2026-01-01', to: '2026-01-31', signal })
    expect(api.get).toHaveBeenLastCalledWith('/reports/renewals', {
      params: { from: '2026-01-01', to: '2026-01-31' },
      signal,
    })

    await reportService.getTopPackages({ from: '2026-01-01', to: '2026-01-31', signal })
    expect(api.get).toHaveBeenLastCalledWith('/reports/top-packages', {
      params: { from: '2026-01-01', to: '2026-01-31' },
      signal,
    })

    await reportService.getStaffPerformance({
      from: '2026-01-01',
      to: '2026-01-31',
      staffId: 'st-1',
      signal,
    })
    expect(api.get).toHaveBeenLastCalledWith('/reports/staff-performance', {
      params: { from: '2026-01-01', to: '2026-01-31', staffId: 'st-1' },
      signal,
    })

    await reportService.getEmployeePerformance({ from: '2026-01-01', to: '2026-01-31', signal })
    expect(api.get).toHaveBeenLastCalledWith('/reports/employee-performance', {
      params: { from: '2026-01-01', to: '2026-01-31' },
      signal,
    })

    await reportService.getEmployeePerformanceDetail({
      staffId: 'st-1',
      from: '2026-01-01',
      to: '2026-01-31',
      signal,
    })
    expect(api.get).toHaveBeenLastCalledWith('/reports/employee-performance/st-1/detail', {
      params: { from: '2026-01-01', to: '2026-01-31' },
      signal,
    })
  })
})
