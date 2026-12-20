import api from './api'

import type {
  RevenueData,
  MemberData,
  RenewalData,
  TopPackageItem,
  StaffPerformanceItem,
  EmployeePerformanceItem,
  EmployeePerformanceDetail,
} from '@/types/report'

export const reportService = {
  getRevenue: async ({
    from,
    to,
    method,
    signal,
  }: {
    from: string
    to: string
    method?: string
    signal?: AbortSignal
  }): Promise<RevenueData> => {
    const res = await api.get<{ success: boolean; data: RevenueData }>('/reports/revenue', {
      params: { from, to, ...(method ? { method } : {}) },
      signal,
    })
    return res.data.data
  },

  getMembers: async ({
    from,
    to,
    signal,
  }: {
    from: string
    to: string
    signal?: AbortSignal
  }): Promise<MemberData> => {
    const res = await api.get<{ success: boolean; data: MemberData }>('/reports/members', {
      params: { from, to },
      signal,
    })
    return res.data.data
  },

  getRenewals: async ({
    from,
    to,
    signal,
  }: {
    from: string
    to: string
    signal?: AbortSignal
  }): Promise<RenewalData> => {
    const res = await api.get<{ success: boolean; data: RenewalData }>('/reports/renewals', {
      params: { from, to },
      signal,
    })
    return res.data.data
  },

  getTopPackages: async ({
    from,
    to,
    signal,
  }: {
    from: string
    to: string
    signal?: AbortSignal
  }): Promise<TopPackageItem[]> => {
    const res = await api.get<{ success: boolean; data: TopPackageItem[] }>(
      '/reports/top-packages',
      { params: { from, to }, signal },
    )
    return res.data.data
  },

  getStaffPerformance: async ({
    from,
    to,
    staffId,
    signal,
  }: {
    from: string
    to: string
    staffId?: string
    signal?: AbortSignal
  }): Promise<StaffPerformanceItem[]> => {
    const res = await api.get<{ success: boolean; data: StaffPerformanceItem[] }>(
      '/reports/staff-performance',
      {
        params: { from, to, ...(staffId ? { staffId } : {}) },
        signal,
      }
    )
    return res.data.data
  },

  getEmployeePerformance: async ({
    from,
    to,
    signal,
  }: {
    from: string
    to: string
    signal?: AbortSignal
  }): Promise<EmployeePerformanceItem[]> => {
    const res = await api.get<{ success: boolean; data: EmployeePerformanceItem[] }>(
      '/reports/employee-performance',
      {
        params: { from, to },
        signal,
      }
    )
    return res.data.data
  },

  getEmployeePerformanceDetail: async ({
    staffId,
    from,
    to,
    signal,
  }: {
    staffId: string
    from: string
    to: string
    signal?: AbortSignal
  }): Promise<EmployeePerformanceDetail> => {
    const res = await api.get<{ success: boolean; data: EmployeePerformanceDetail }>(
      `/reports/employee-performance/${staffId}/detail`,
      { params: { from, to }, signal },
    )
    return res.data.data
  },
}
