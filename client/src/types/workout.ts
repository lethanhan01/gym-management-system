/**
 * ============================================================================
 * WORKOUT, EXERCISES & TRAINING PLANS TYPES
 * ============================================================================
 */

// 1. ENUMS & UNION TYPES
export type WorkoutPlanStatus = 'draft' | 'active' | 'archived'
export type WorkoutAssignmentStatus = 'active' | 'completed' | 'replaced'
export type PlanCreatorType = 'staff' | 'member'
export type ExerciseSource = 'legacy' | 'manual' | 'exercisedb'

// 2. DOMAIN MODELS & ENTITIES
export interface ExerciseBodyPart {
  bodyPartId: number
  name: string
}

export interface ExerciseEquipment {
  equipmentId: number
  name: string
}

export interface ExerciseMuscle {
  muscleId: number
  name: string
}

export interface Exercise {
  exerciseId: string
  name: string
  bodyPartId: number | null
  targetMuscleId: number | null
  equipmentId: number | null
  description: string | null
  instructions: string[] | null
  gifUrl: string | null
  imageUrl?: string | null
  createdByStaffId: string | null
  createdAt: string
  deletedAt: string | null
  source?: ExerciseSource

  bodyPart?: ExerciseBodyPart
  targetMuscle?: ExerciseMuscle
  equipment?: ExerciseEquipment
  secondaryMuscles?: { muscle: ExerciseMuscle }[]
}

export interface WorkoutPlanExercise {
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
  exercise?: Exercise
}

export interface WorkoutPlanDay {
  planDayId: string
  planId: string
  dayNumber: number
  weekNumber: number
  dayOfWeek: number
  name: string
  notes: string | null
  exercises?: WorkoutPlanExercise[]
}

export interface WorkoutPlan {
  planId: string
  creatorStaffId: string | null
  creatorMemberId: string | null
  creatorType: PlanCreatorType
  name: string
  description: string | null
  status: WorkoutPlanStatus
  createdAt: string
  deletedAt: string | null
  days?: WorkoutPlanDay[]
  _count?: { assignments: number }
}

export interface WorkoutAssignmentProgress {
  completedSets: number
  totalTargetSets: number
  percentage: number
  completedDays: number
  totalDays: number
  totalSessionsLogged: number
}

export interface PlanAssignment {
  assignmentId: string
  memberId: string
  memberName: string
  planId: string
  startDate: string
  status: WorkoutAssignmentStatus
  endedAt: string | null
  notes: string | null
  createdAt: string
  progress?: WorkoutAssignmentProgress
}

export interface MemberWorkoutPlan {
  assignmentId: string
  memberId: string
  planId: string
  assignedByStaffId: string | null
  startDate: string
  status: WorkoutAssignmentStatus
  endedAt: string | null
  notes: string | null
  createdAt: string
  plan?: WorkoutPlan
  progress?: WorkoutAssignmentProgress
}

export interface WorkoutAssignmentSummary extends Omit<MemberWorkoutPlan, 'plan'> {
  plan: {
    planId: string
    name: string
    description: string | null
    status: WorkoutPlanStatus
    days: Array<
      Pick<WorkoutPlanDay, 'planDayId' | 'weekNumber' | 'dayOfWeek' | 'dayNumber' | 'name'>
    >
  } | null
}

export interface WorkoutLogSet {
  logSetId: string
  logId: string
  planExerciseId: string
  setNumber: number
  actualReps: number | null
  actualWeightKg: string | null
  actualDurationSec: number | null
  completed: boolean
  planExercise?: WorkoutPlanExercise
}

export interface WorkoutLog {
  logId: string
  memberId: string
  assignmentId: string
  planDayId: string
  clientCompletionKey?: string | null
  loggedAt: string
  durationMin: number | null
  notes: string | null
  planDay?: WorkoutPlanDay
  sets?: WorkoutLogSet[]
}

// 3. DTOS & REQUEST PAYLOADS
export interface CreateExerciseDto {
  name: string
  bodyPartId?: number
  targetMuscleId?: number
  equipmentId?: number
  description?: string
  instructions?: string[]
  gifUrl?: string
  imageUrl?: string
}

export interface UpdateExerciseDto {
  name?: string
  bodyPartId?: number
  targetMuscleId?: number
  equipmentId?: number
  description?: string
  instructions?: string[]
  gifUrl?: string
  imageUrl?: string
}

export interface CreateWorkoutPlanDto {
  name: string
  description?: string
}

export interface UpdateWorkoutPlanDto {
  name?: string
  description?: string
  status?: WorkoutPlanStatus
}

export interface AddPlanDayDto {
  weekNumber?: number
  dayOfWeek?: number
  dayNumber: number
  name: string
  notes?: string
}

export interface AddPlanExerciseDto {
  exerciseId: number
  orderIndex: number
  targetSets: number
  targetReps?: number
  targetDurationSec?: number
  targetWeightKg?: number
  restSeconds?: number
  notes?: string
}

export type UpdatePlanExerciseDto = Partial<
  Pick<
    AddPlanExerciseDto,
    'targetSets' | 'targetReps' | 'targetDurationSec' | 'targetWeightKg' | 'restSeconds' | 'notes'
  >
>

export interface AssignPlanDto {
  planId: number
  startDate: string
  notes?: string
}

export interface LogSetDto {
  planExerciseId: number
  setNumber: number
  actualReps?: number
  actualWeightKg?: number
  actualDurationSec?: number
  completed?: boolean
}

export interface CreateWorkoutLogDto {
  assignmentId: number
  planDayId: number
  loggedAt: string
  clientCompletionKey?: string
  durationMin?: number
  notes?: string
  sets: LogSetDto[]
}

// 4. QUERY PARAMS & RESULT SETS
export interface ExerciseCatalogPage {
  data: Exercise[]
  meta: { page: number; pageSize: number; total: number; totalPages: number }
}

export interface ListExercisesParams {
  search?: string
  bodyPartId?: number
  targetMuscleId?: number
  equipmentId?: number
  page?: number
  pageSize?: number
}

export interface ListWorkoutPlansParams {
  search?: string
  status?: WorkoutPlanStatus
  creatorType?: PlanCreatorType
  page?: number
  pageSize?: number
}
