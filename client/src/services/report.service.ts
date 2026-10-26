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
  getRevenue: async (from: string, to: string, method?: string): Promise<RevenueData> => {
    const res = await api.get<{ success: boolean; data: RevenueData }>('/reports/revenue', {
      params: { from, to, ...(method ? { method } : {}) },
    })
    return res.data.data
  },

  getMembers: async (from: string, to: string): Promise<MemberData> => {
    const res = await api.get<{ success: boolean; data: MemberData }>('/reports/members', {
      params: { from, to },
    })
    return res.data.data
  },

  getRenewals: async (from: string, to: string): Promise<RenewalData> => {
    const res = await api.get<{ success: boolean; data: RenewalData }>('/reports/renewals', {
      params: { from, to },
    })
    return res.data.data
  },

  getTopPackages: async (from: string, to: string): Promise<TopPackageItem[]> => {
    const res = await api.get<{ success: boolean; data: TopPackageItem[] }>(
      '/reports/top-packages',
      { params: { from, to } },
    )
    return res.data.data
  },

  getStaffPerformance: async (
    from: string,
    to: string,
    staffId?: string
  ): Promise<StaffPerformanceItem[]> => {
    const res = await api.get<{ success: boolean; data: StaffPerformanceItem[] }>(
      '/reports/staff-performance',
      {
        params: { from, to, ...(staffId ? { staffId } : {}) },
      }
    )
    return res.data.data
  },

  getEmployeePerformance: async (from: string, to: string): Promise<EmployeePerformanceItem[]> => {
    const res = await api.get<{ success: boolean; data: EmployeePerformanceItem[] }>(
      '/reports/employee-performance',
      {
        params: { from, to },
      }
    )
    return res.data.data
  },

  getEmployeePerformanceDetail: async (
    staffId: string,
    from: string,
    to: string,
  ): Promise<EmployeePerformanceDetail> => {
    const res = await api.get<{ success: boolean; data: EmployeePerformanceDetail }>(
      `/reports/employee-performance/${staffId}/detail`,
      { params: { from, to } },
    )
    return res.data.data
  },
}
