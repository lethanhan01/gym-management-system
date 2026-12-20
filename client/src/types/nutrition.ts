export type NutritionGoalType =
  | 'fat_loss'
  | 'muscle_gain'
  | 'maintenance'
  | 'athletic'
  | 'custom'

export type NutritionScheduleMode = 'daily' | 'weekly'

export type NutritionPlanStatus = 'draft' | 'active' | 'archived'

export type NutritionMealType =
  | 'breakfast'
  | 'lunch'
  | 'dinner'
  | 'snack'
  | 'pre_workout'
  | 'post_workout'

export type NutritionAssignmentStatus = 'active' | 'completed' | 'replaced'

export type LineDeliveryStatus = 'sent' | 'not_linked' | 'disabled' | 'failed'

export interface NutritionPlanMealItem {
  itemId: string
  mealId: string
  orderIndex: number
  foodName: string
  quantity: number
  unit: string
}

export interface NutritionMealItemInput {
  foodName: string
  quantity: number
  unit: string
  orderIndex?: number
}

export interface NutritionPlanMeal {
  mealId: string
  planId: string
  dayOfWeek: number | null
  mealType: NutritionMealType
  orderIndex: number
  name: string
  portion: string | null
  calories: number | null
  proteinG: number | null
  carbsG: number | null
  fatG: number | null
  notes: string | null
  items?: NutritionPlanMealItem[]
}

export interface MacroBucketSummary {
  calories: number
  proteinG: number
  carbsG: number
  fatG: number
  mealCount: number
}

export interface NutritionMealsSummary {
  totalMeals: number
  dailyTotals: MacroBucketSummary
  byDay: Record<string, MacroBucketSummary>
}

export interface NutritionPlan {
  planId: string
  creatorStaffId: string | null
  name: string
  description: string | null
  goalType: NutritionGoalType
  scheduleMode: NutritionScheduleMode
  targetCalories: number | null
  targetProteinG: number | null
  targetCarbsG: number | null
  targetFatG: number | null
  targetWaterMl: number | null
  status: NutritionPlanStatus
  createdAt: string
  updatedAt: string
  meals: NutritionPlanMeal[]
  mealsSummary: NutritionMealsSummary
  activeAssignmentsCount?: number
}

export interface MemberNutritionAssignment {
  assignmentId: string
  memberId: string
  planId: string
  assignedByStaffId: string | null
  assignedByTrainerName: string | null
  startDate: string
  status: NutritionAssignmentStatus
  endedAt: string | null
  notes: string | null
  createdAt: string
  plan: NutritionPlan | null
}

export interface CreateNutritionPlanDto {
  name: string
  description?: string
  goalType?: NutritionGoalType
  scheduleMode?: NutritionScheduleMode
  targetCalories?: number
  targetProteinG?: number
  targetCarbsG?: number
  targetFatG?: number
  targetWaterMl?: number
}

export interface UpdateNutritionPlanDto {
  name?: string
  description?: string | null
  goalType?: NutritionGoalType
  scheduleMode?: NutritionScheduleMode
  targetCalories?: number | null
  targetProteinG?: number | null
  targetCarbsG?: number | null
  targetFatG?: number | null
  targetWaterMl?: number | null
  status?: NutritionPlanStatus
}

export interface UpsertNutritionMealDto {
  dayOfWeek?: number | null
  mealType: NutritionMealType
  orderIndex?: number
  name?: string
  portion?: string | null
  calories?: number | null
  proteinG?: number | null
  carbsG?: number | null
  fatG?: number | null
  notes?: string | null
  items?: NutritionMealItemInput[]
}

export interface CopyNutritionDayDto {
  targetDays: number[]
}

export interface AssignNutritionPlanDto {
  planId: string
  startDate: string
  notes?: string
}

export interface SendNutritionConsultationDto {
  memberId: string
  mode: 'advice' | 'plan' | 'meal'
  locale?: 'vi' | 'ja'
  topic?: string
  advice?: string
  targetCalories?: number
  targetProteinG?: number
  targetCarbsG?: number
  targetFatG?: number
  targetWaterMl?: number
  planId?: string
  assignPlanToMember?: boolean
  startDate?: string
  mealId?: string
  notes?: string
}
