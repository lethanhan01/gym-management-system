/**
 * ============================================================================
 * ROGYM MASTER TYPES RE-EXPORT BARREL
 * ============================================================================
 * Tập hợp và export toàn bộ các types theo domain từ client/src/types/
 * Cho phép import linh hoạt:
 * - Direct import: `import type { WorkoutPlan } from '@/types/workout'`
 * - Root import:   `import type { WorkoutPlan, MemberProfile } from '@/types'`
 */

export type * from './common'
export type * from './auth'
export type * from './attendance'
export type * from './chat'
export type * from './facility'
export type * from './feedback'
export type * from './member'
export type * from './member-progress'
export type * from './notification'
export type * from './owner'
export type * from './package'
export type * from './payment'
export type * from './payment-account'
export type * from './rbac'
export type * from './report'
export type * from './staff'
export type * from './staff-attendance'
export type * from './subscription'
export type * from './trainer'
export type * from './training-session'
export type * from './workout'
