/**
 * ============================================================================
 * TRAINING SESSION & 1-ON-1 PT BOOKING TYPES
 * ============================================================================
 */

import type { AttendanceLog } from './attendance'

// 1. ENUMS & UNION TYPES
export type TrainingSessionStatus = 'scheduled' | 'in_progress' | 'completed' | 'cancelled'
export type BookingPlanDayStatus = 'available' | 'completed' | 'scheduled'
export type SlotUnavailableReason = 'PAST_TIME' | 'TRAINER_BUSY' | 'MEMBER_BUSY'
export type SubscriptionPtReason = 'NO_ACTIVE_SUBSCRIPTION' | 'SUBSCRIPTION_WITHOUT_PT'

// 2. DOMAIN MODELS & ENTITIES
export interface TrainingSessionWorkoutPlan {
  planId: string
  name: string
  description: string | null
  status: 'draft' | 'active' | 'archived'
}

export interface TrainingSessionPlanExercise {
  planExerciseId: string
  planDayId: string
  exerciseId: string
  orderIndex: number
  targetSets: number
  targetReps: number | null
  targetDurationSec: number | null
  targetWeightKg: string | null
  restSeconds: number | null
  notes: string | null
  exercise: {
    exerciseId: string
    name: string
    bodyPart: { name: string } | null
    targetMuscle: { name: string } | null
    equipment: { name: string } | null
    description: string | null
    gifUrl: string | null
    imageUrl: string | null
    createdByStaffId: string | null
    createdAt: string
    deletedAt: string | null
  } | null
}

export interface TrainingSessionPlanDay {
  planDayId: string
  planId: string
  dayNumber: number
  weekNumber: number
  dayOfWeek: number
  name: string
  notes: string | null
  exercises?: TrainingSessionPlanExercise[]
}

export interface TrainingSession {
  sessionId: string
  memberId: string
  memberName: string
  trainerStaffId: string | null
  trainerName: string | null
  roomId: string | null
  roomName: string | null
  assignmentId: string | null
  planDayId: string | null
  workoutPlan: TrainingSessionWorkoutPlan | null
  planDay: TrainingSessionPlanDay | null
  startTime: string
  endTime: string
  status: TrainingSessionStatus
}

export interface TrainingSessionDetail extends TrainingSession {
  attendanceLogs: AttendanceLog[]
}

export interface TrainerAvailabilitySlot {
  slotIndex: number
  startTime: string
  endTime: string
  available: boolean
  reason?: SlotUnavailableReason
}

export interface TrainerAvailabilityData {
  date: string
  trainer: {
    staffId: string
    fullName: string
    avatarFileId: string | null
  }
  slots: TrainerAvailabilitySlot[]
}

export interface BookingPlanDay {
  planDayId: string
  dayNumber: number
  weekNumber: number
  dayOfWeek: number
  name: string
  notes: string | null
  exerciseCount: number
  status: BookingPlanDayStatus
}

export interface MemberActivePlanBookingData {
  hasPtBenefit: boolean
  subscriptionReason?: SubscriptionPtReason
  hasActivePlan: boolean
  allCompletedOrScheduled: boolean
  trainerStaffId: string | null
  assignmentId?: string
  planId?: string
  planName?: string
  days: BookingPlanDay[]
}

// 3. DTOS & REQUEST PAYLOADS
export interface TrainingSessionPayload {
  memberId?: string
  trainerStaffId?: string
  roomId?: string
  assignmentId?: string
  planDayId?: string
  startTime?: string
  endTime?: string
}

export interface CreateMemberBookingPayload {
  startTime: string
  endTime: string
  assignmentId: string
  planDayId: string
}

// 4. QUERY PARAMS
export interface GetTrainingSessionsParams {
  memberId?: string
  trainerStaffId?: string
  status?: string
  from?: string
  to?: string
}
