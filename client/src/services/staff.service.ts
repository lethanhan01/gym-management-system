import api from './api'

import type {
  StaffProfile,
  UpdateMyProfileDto,
  StaffSchedule,
  ScheduleWithStaff,
  ListStaffParams,
  CreateStaffDto,
  UpdateStaffDto,
} from '@/types/staff'

export const staffService = {
  getMe: async ({ signal }: { signal?: AbortSignal } = {}): Promise<StaffProfile> => {
    const res = await api.get<{ success: boolean; data: StaffProfile }>('/staff/me', { signal })
    return res.data.data
  },

  updateMe: async (dto: UpdateMyProfileDto): Promise<StaffProfile> => {
    const res = await api.patch<{ success: boolean; data: StaffProfile }>('/staff/me', dto)
    return res.data.data
  },

  uploadAvatar: async (file: File): Promise<{ avatarFileId: string; avatarUrl: string }> => {
    const formData = new FormData()
    formData.append('avatar', file)
    const res = await api.post<{
      success: boolean
      data: { avatarFileId: string; avatarUrl: string }
    }>('/staff/me/avatar', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
    return res.data.data
  },

  deleteAvatar: async (): Promise<void> => {
    await api.delete('/staff/me/avatar')
  },


  list: async (
    { signal, ...params }: ListStaffParams & { signal?: AbortSignal } = {}
  ): Promise<{ data: StaffProfile[]; total: number }> => {
    // Backend returns: { success, data: { data: [...], meta: { totalItems } } }
    const res = await api.get<{
      success: boolean
      data: { data: StaffProfile[]; meta: { totalItems: number } }
    }>('/staff', { params, ...(signal ? { signal } : {}) })
    return {
      data: res.data.data.data,
      total: res.data.data.meta.totalItems,
    }
  },

  get: async ({ staffId, signal }: { staffId: string; signal?: AbortSignal }): Promise<StaffProfile> => {
    const res = await api.get<{ success: boolean; data: StaffProfile }>(`/staff/${staffId}`, {
      signal,
    })
    return res.data.data
  },

  create: async (dto: CreateStaffDto): Promise<StaffProfile> => {
    const res = await api.post<{ success: boolean; data: StaffProfile }>('/staff', dto)
    return res.data.data
  },

  update: async (staffId: string, dto: UpdateStaffDto): Promise<StaffProfile> => {
    const res = await api.patch<{ success: boolean; data: StaffProfile }>(`/staff/${staffId}`, dto)
    return res.data.data
  },

  delete: async (staffId: string): Promise<void> => {
    await api.delete(`/staff/${staffId}`)
  },
  getSchedules: async ({
    staffId,
    signal,
  }: {
    staffId: string
    signal?: AbortSignal
  }): Promise<StaffSchedule[]> => {
    const res = await api.get<{ success: boolean; data: StaffSchedule[] }>(
      `/staff/${staffId}/schedules`,
      { signal }
    )
    return res.data.data
  },

  createSchedules: async (
    staffId: string,
    schedules: { shift: string; workDate: string }[]
  ): Promise<{ created: number }> => {
    const res = await api.post<{ success: boolean; data: { created: number } }>(
      `/staff/${staffId}/schedules`,
      { schedules }
    )
    return res.data.data
  },

  deleteSchedule: async (staffId: string, scheduleId: string): Promise<void> => {
    await api.delete(`/staff/${staffId}/schedules/${scheduleId}`)
  },

  getAllSchedules: async ({
    from,
    to,
    signal,
  }: {
    from: string
    to: string
    signal?: AbortSignal
  }): Promise<ScheduleWithStaff[]> => {
    const res = await api.get<{ success: boolean; data: ScheduleWithStaff[] }>(
      '/staff/schedules/range',
      { params: { from, to }, signal }
    )
    return res.data.data
  },
}
