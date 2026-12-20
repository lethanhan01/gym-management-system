/**
 * ============================================================================
 * MEMBER PROGRESS & INBODY TRACKING TYPES
 * ============================================================================
 */

import type { MemberProgress } from './member'

// 1. RE-EXPORTS
export type { MemberProgress }

// 2. INTERNAL API PARSER TYPES
export type MemberProgressResponse = Omit<MemberProgress, 'weight' | 'height' | 'bmi'> & {
  weight: number | string | null
  height: number | string | null
  bmi: number | string | null
}
