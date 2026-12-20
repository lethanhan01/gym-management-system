/**
 * ============================================================================
 * ROLE-BASED ACCESS CONTROL (RBAC) & PERMISSIONS TYPES
 * ============================================================================
 */

import type { PaginationMeta } from './common'

// 1. DOMAIN MODELS & ENTITIES
export interface Permission {
  permissionId: string
  code: string
  name: string
  description: string | null
}

export interface Group {
  groupId: string
  name: string
  description: string | null
  memberCount: number
  permissionCount: number
  permissions?: Permission[]
  createdAt: string
  deletedAt: string | null
}

export interface GroupDetail extends Group {
  permissions: Permission[]
}

export interface User {
  userId: string
  email: string
  fullName: string
  phone: string | null
  status: string
  roles: string[]
  createdAt: string
  deletedAt: string | null
}

// 2. DTOS & REQUEST PAYLOADS
export interface CreateGroupDto {
  name: string
  description?: string
  permissionIds?: string[]
}

export interface UpdateGroupDto {
  name?: string
  description?: string
  permissionIds?: string[]
}

export interface AssignUserGroupsDto {
  groupIds: string[]
}

// 3. QUERY PARAMS & RESULT SETS
export interface ListPermissionsParams {
  page?: number
  pageSize?: number
  resource?: string
}

export interface ListGroupsParams {
  page?: number
  pageSize?: number
  search?: string
}

export interface ListUsersParams {
  page?: number
  pageSize?: number
  search?: string
  role?: string
}

export interface PermissionsListResult {
  data: Permission[]
  total: number
  meta?: PaginationMeta
}

export interface GroupsListResult {
  data: Group[]
  total: number
  meta?: PaginationMeta
}

export interface UsersListResult {
  data: User[]
  total: number
  meta?: PaginationMeta
}
