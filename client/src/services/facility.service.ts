import api from './api'

import type {
  GymRoom,
  Equipment,
  MaintenanceLog,
  CreateRoomDto,
  CreateEquipmentDto,
  CreateMaintenanceLogDto,
} from '@/types/facility'

export const facilityService = {
  listRooms: async ({
    signal,
    ...params
  }: { search?: string; roomType?: string; signal?: AbortSignal } = {}): Promise<GymRoom[]> => {
    const res = await api.get<{ success: boolean; data: GymRoom[] }>('/rooms/lookup', {
      params: { ...params, pageSize: 100 },
      signal,
    })
    return res.data.data
  },

  listRoomsPaged: async ({
    signal,
    ...params
  }: {
    search?: string
    roomType?: string
    page?: number
    pageSize?: number
    signal?: AbortSignal
  } = {}): Promise<{ data: GymRoom[]; total: number; totalPages: number }> => {
    const res = await api.get<{
      success: boolean
      data: GymRoom[]
      meta?: { totalItems: number; totalPages: number; page: number }
    }>('/rooms', { params, ...(signal ? { signal } : {}) })
    return {
      data: res.data.data,
      total: res.data.meta?.totalItems ?? res.data.data.length,
      totalPages: res.data.meta?.totalPages ?? 1,
    }
  },

  getRoom: async ({ roomId, signal }: { roomId: string; signal?: AbortSignal }): Promise<GymRoom> => {
    const res = await api.get<{ success: boolean; data: GymRoom }>(`/rooms/${roomId}`, { signal })
    return res.data.data
  },

  createRoom: async (data: CreateRoomDto): Promise<GymRoom> => {
    const res = await api.post<{ success: boolean; data: GymRoom }>('/rooms', data)
    return res.data.data
  },

  updateRoom: async (roomId: string, data: Partial<CreateRoomDto>): Promise<GymRoom> => {
    const res = await api.patch<{ success: boolean; data: GymRoom }>(`/rooms/${roomId}`, data)
    return res.data.data
  },

  deleteRoom: async (roomId: string): Promise<void> => {
    await api.delete(`/rooms/${roomId}`)
  },

  listEquipment: async ({
    signal,
    ...params
  }: {
    roomId?: string
    status?: string
    search?: string
    page?: number
    pageSize?: number
    signal?: AbortSignal
  } = {}): Promise<{ data: Equipment[]; total: number; totalPages: number }> => {
    const res = await api.get<{
      success: boolean
      data: Equipment[]
      meta?: { totalItems: number; totalPages: number }
    }>('/equipment', { params, ...(signal ? { signal } : {}) })
    return {
      data: res.data.data,
      total: res.data.meta?.totalItems ?? res.data.data.length,
      totalPages: res.data.meta?.totalPages ?? 1,
    }
  },

  getEquipment: async ({
    equipmentId,
    signal,
  }: {
    equipmentId: string
    signal?: AbortSignal
  }): Promise<Equipment> => {
    const res = await api.get<{ success: boolean; data: Equipment }>(`/equipment/${equipmentId}`, {
      signal,
    })
    return res.data.data
  },

  createEquipment: async (data: CreateEquipmentDto): Promise<Equipment> => {
    const res = await api.post<{ success: boolean; data: Equipment }>('/equipment', data)
    return res.data.data
  },

  updateEquipment: async (
    equipmentId: string,
    data: Partial<CreateEquipmentDto & { status: string }>
  ): Promise<Equipment> => {
    const res = await api.patch<{ success: boolean; data: Equipment }>(
      `/equipment/${equipmentId}`,
      data
    )
    return res.data.data
  },

  deleteEquipment: async (equipmentId: string): Promise<void> => {
    await api.delete(`/equipment/${equipmentId}`)
  },

  listMaintenanceLogs: async ({
    equipmentId,
    signal,
  }: {
    equipmentId: string
    signal?: AbortSignal
  }): Promise<MaintenanceLog[]> => {
    const res = await api.get<{ success: boolean; data: MaintenanceLog[] }>(
      `/equipment/${equipmentId}/maintenance-logs`,
      { signal }
    )
    return res.data.data
  },

  createMaintenanceLog: async (
    equipmentId: string,
    data: CreateMaintenanceLogDto
  ): Promise<MaintenanceLog> => {
    const res = await api.post<{ success: boolean; data: MaintenanceLog }>(
      `/equipment/${equipmentId}/maintenance-logs`,
      data
    )
    return res.data.data
  },

  resolveMaintenanceLog: async (
    logId: string,
    data: { notes?: string; status: 'repairing' | 'resolved' | 'failed' }
  ): Promise<MaintenanceLog> => {
    const res = await api.patch<{ success: boolean; data: MaintenanceLog }>(
      `/maintenance-logs/${logId}`,
      data
    )
    return res.data.data
  },
}
