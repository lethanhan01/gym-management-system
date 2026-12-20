/**
 * ============================================================================
 * OWNER TYPES
 * ============================================================================
 */

// 1. DOMAIN MODELS & ENTITIES
export interface OwnerProfile {
  userId: string
  email: string
  fullName: string
  phone: string | null
  status: string
  roles: string[]
}
