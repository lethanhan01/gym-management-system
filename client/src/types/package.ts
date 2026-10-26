/**
 * ============================================================================
 * GYM PACKAGE & MEMBERSHIP TYPES
 * ============================================================================
 */

import type { LegacyPaginationMeta } from './common'

// 1. ENUMS & UNION TYPES
export type PackageStatus = 'active' | 'inactive'
export type PackageFilterStatus = 'active' | 'inactive' | 'deleted'

// 2. DOMAIN MODELS & ENTITIES
export interface Package {
  packageId: string
  packageCode: string
  name: string
  durationDays: number
  price: string
  benefits: string | null
  includesPt: boolean
  status: PackageStatus
  stats: {
    activeSubscriptions: number
    pendingSubscriptions: number
    totalSubscriptions: number
  } | null
  createdAt: string
  deletedAt: string | null
}

// 3. DTOS & REQUEST PAYLOADS
export interface CreatePackageDto {
  packageCode?: string
  name: string
  durationDays: number
  price: number
  benefits?: string
  includesPt?: boolean
  status?: PackageStatus
}

export interface UpdatePackageDto {
  packageCode?: string
  name?: string
  durationDays?: number
  price?: number
  benefits?: string
  includesPt?: boolean
}

// 4. QUERY PARAMS & RESULT SETS
export interface ListPackagesParams {
  page?: number
  pageSize?: number
  status?: PackageFilterStatus
  search?: string
  minDuration?: number
  maxDuration?: number
  minPrice?: string
  maxPrice?: string
  includeDeleted?: boolean
  sort?: string
}

export type PackageMeta = LegacyPaginationMeta

export interface PackageListResult {
  data: Package[]
  meta: PackageMeta
}
