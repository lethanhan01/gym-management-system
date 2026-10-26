/**
 * ============================================================================
 * COMMON API & PAGINATION TYPES
 * ============================================================================
 * Quy chuẩn kiểu dữ liệu dùng chung cho tầng API, Envelope response,
 * bộ phân trang (Pagination) và các tham số truy vấn cơ sở.
 */

// 1. ENUMS & UNION TYPES
export type SortOrder = 'asc' | 'desc'

// 2. DOMAIN MODELS & ENTITIES
export interface PaginationMeta {
  page: number
  pageSize: number
  totalItems: number
  totalPages: number
}

/** Tương thích với các endpoint cũ trả về total thay vì totalItems/totalPages */
export interface LegacyPaginationMeta {
  page: number
  pageSize: number
  total: number
}

// 3. API ENVELOPE RESPONSES
export interface ApiResponse<T> {
  success: boolean
  data: T
  message?: string
  meta?: PaginationMeta | LegacyPaginationMeta
}

export interface ApiErrorResponse {
  success: false
  message: string
  statusCode?: number
  errors?: Record<string, string[]>
}

// 4. QUERY PARAMS & FILTER OPTIONS
export interface BaseQueryParams {
  page?: number
  pageSize?: number
  search?: string
  sort?: string
  order?: SortOrder
}

export interface DateRangeParams {
  from?: string
  to?: string
}

export interface IdParam {
  id: string
}
