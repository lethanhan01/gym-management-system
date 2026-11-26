import api from './api'

import type { Permission, Group, GroupDetail, User } from '@/types/rbac'

export const rbacService = {
  // Permissions
  listPermissions: async ({
    signal,
    ...params
  }: { page?: number; pageSize?: number; resource?: string; signal?: AbortSignal } = {}): Promise<{ data: Permission[]; total: number }> => {
    const res = await api.get<{
      success: boolean
      data: Permission[]
      meta: { total: number }
    }>('/permissions', { params, ...(signal ? { signal } : {}) })
    return { data: res.data.data, total: res.data.meta.total }
  },

  getPermission: async ({ id, signal }: { id: string; signal?: AbortSignal }): Promise<Permission> => {
    const res = await api.get<{ success: boolean; data: Permission }>(`/permissions/${id}`, { signal })
    return res.data.data
  },

  // Groups
  listGroups: async ({
    signal,
    ...params
  }: {
    page?: number; pageSize?: number; search?: string; includeDeleted?: boolean; signal?: AbortSignal
  } = {}): Promise<{ data: Group[]; total: number }> => {
    const res = await api.get<{
      success: boolean
      data: Group[]
      meta: { total: number; totalItems?: number }
    }>('/groups', { params, ...(signal ? { signal } : {}) })
    return { data: res.data.data, total: res.data.meta.totalItems ?? res.data.meta.total }
  },

  getGroup: async ({ id, signal }: { id: string; signal?: AbortSignal }): Promise<GroupDetail> => {
    const res = await api.get<{ success: boolean; data: GroupDetail }>(`/groups/${id}`, { signal })
    return res.data.data
  },

  updateGroup: async (id: string, data: { name?: string; description?: string }): Promise<GroupDetail> => {
    const res = await api.patch<{ success: boolean; data: GroupDetail }>(`/groups/${id}`, data)
    return res.data.data
  },

  deleteGroup: async (id: string): Promise<void> => {
    await api.delete(`/groups/${id}`)
  },

  assignPermissions: async (groupId: string, permissions: string[]): Promise<{ added: string[]; skipped: string[] }> => {
    const res = await api.post<{ success: boolean; data: { added: string[]; skipped: string[] } }>(
      `/groups/${groupId}/permissions`,
      { permissions }
    )
    return res.data.data
  },

  revokePermission: async (groupId: string, permissionId: string): Promise<void> => {
    await api.delete(`/groups/${groupId}/permissions/${permissionId}`)
  },

  // Users admin
  listUsers: async ({
    signal,
    ...params
  }: {
    page?: number; pageSize?: number; search?: string; groupId?: string; role?: string; status?: string; signal?: AbortSignal
  } = {}): Promise<{ data: User[]; total: number }> => {
    const res = await api.get<{
      success: boolean
      data: User[]
      meta: { total: number; totalItems?: number }
    }>('/users', { params, ...(signal ? { signal } : {}) })
    return { data: res.data.data, total: res.data.meta.totalItems ?? res.data.meta.total }
  },

  getUser: async ({ id, signal }: { id: string; signal?: AbortSignal }): Promise<User> => {
    const res = await api.get<{ success: boolean; data: User }>(`/users/${id}`, { signal })
    return res.data.data
  },

  assignGroup: async (userId: string, groupId: string): Promise<void> => {
    await api.post(`/users/${userId}/groups`, { groupId })
  },

  revokeGroup: async (userId: string, groupId: string): Promise<void> => {
    await api.delete(`/users/${userId}/groups/${groupId}`)
  },
}
