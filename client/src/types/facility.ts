/**
 * ============================================================================
 * FACILITY, EQUIPMENT & MAINTENANCE TYPES
 * ============================================================================
 */

import type { PaginationMeta } from './common'

// 1. ENUMS & UNION TYPES
export type EquipmentStatus = 'active' | 'repairing' | 'broken' | 'retired'
export type MaintenanceStatus = 'reported' | 'repairing' | 'resolved' | 'failed'

// 2. DOMAIN MODELS & ENTITIES
export interface GymRoom {
  roomId: string
  roomCode: string
  name: string
  roomType: string | null
  capacity: number
  description: string | null
}

export interface Equipment {
  equipmentId: string
  equipmentCode: string
  name: string
  roomId: string | null
  roomName: string | null
  status: EquipmentStatus
  importDate: string | null
  warrantyUntil: string | null
}

export interface MaintenanceLog {
  maintenanceId: string
  equipmentId: string
  reportedByStaff: { staffId: string; staffCode: string; fullName: string } | null
  description: string
  status: MaintenanceStatus
  reportedAt: string
  resolvedAt: string | null
}

// 3. DTOS & REQUEST PAYLOADS
export interface CreateRoomDto {
  name: string
  roomType?: string
  capacity: number
  description?: string
}

export interface UpdateRoomDto extends Partial<CreateRoomDto> {}

export interface CreateEquipmentDto {
  name: string
  roomId?: string
  importDate?: string
  warrantyUntil?: string
}

export interface UpdateEquipmentDto extends Partial<CreateEquipmentDto> {
  status?: EquipmentStatus
}

export interface CreateMaintenanceLogDto {
  description: string
}

// 4. QUERY PARAMS & RESULT SETS
export interface ListRoomsParams {
  search?: string
  roomType?: string
  page?: number
  pageSize?: number
}

export interface ListEquipmentParams {
  search?: string
  roomId?: string
  status?: EquipmentStatus
  page?: number
  pageSize?: number
}

export interface ListMaintenanceLogsParams {
  equipmentId?: string
  status?: MaintenanceStatus
  page?: number
  pageSize?: number
}

export interface RoomsListResult {
  data: GymRoom[]
  meta?: PaginationMeta
}

export interface EquipmentListResult {
  data: Equipment[]
  meta?: PaginationMeta
}
