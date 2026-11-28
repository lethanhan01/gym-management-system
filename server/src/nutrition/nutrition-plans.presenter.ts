import {
  NutritionAssignmentStatus,
  NutritionGoalType,
  NutritionMealType,
  NutritionPlanStatus,
  NutritionScheduleMode,
} from '@prisma/client'

export interface PresentedNutritionMeal {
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

export interface PresentedNutritionPlan {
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
  meals: PresentedNutritionMeal[]
  mealsSummary: NutritionMealsSummary
  activeAssignmentsCount?: number
}

export interface PresentedNutritionAssignment {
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
  plan: PresentedNutritionPlan | null
}

type MealRow = {
  mealId: bigint
  planId: bigint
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
}

type PlanRow = {
  planId: bigint
  creatorStaffId: bigint | null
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
  createdAt: Date
  updatedAt: Date
  meals?: MealRow[]
  _count?: { assignments?: number }
}

type AssignmentRow = {
  assignmentId: bigint
  memberId: bigint
  planId: bigint
  assignedByStaffId: bigint | null
  startDate: Date
  status: NutritionAssignmentStatus
  endedAt: Date | null
  notes: string | null
  createdAt: Date
  assignedByStaff?: { user?: { fullName: string } | null } | null
  plan?: PlanRow | null
}

export function presentNutritionMeal(meal: MealRow): PresentedNutritionMeal {
  return {
    mealId: meal.mealId.toString(),
    planId: meal.planId.toString(),
    dayOfWeek: meal.dayOfWeek,
    mealType: meal.mealType,
    orderIndex: meal.orderIndex,
    name: meal.name,
    portion: meal.portion,
    calories: meal.calories,
    proteinG: meal.proteinG,
    carbsG: meal.carbsG,
    fatG: meal.fatG,
    notes: meal.notes,
  }
}

export function computeNutritionMealsSummary(meals: MealRow[]): NutritionMealsSummary {
  const byDay: Record<string, MacroBucketSummary> = {}
  const dailyTotals: MacroBucketSummary = {
    calories: 0,
    proteinG: 0,
    carbsG: 0,
    fatG: 0,
    mealCount: 0,
  }

  for (const meal of meals) {
    const dayKey = meal.dayOfWeek != null ? String(meal.dayOfWeek) : 'daily'
    if (!byDay[dayKey]) {
      byDay[dayKey] = { calories: 0, proteinG: 0, carbsG: 0, fatG: 0, mealCount: 0 }
    }
    byDay[dayKey].calories += meal.calories ?? 0
    byDay[dayKey].proteinG += meal.proteinG ?? 0
    byDay[dayKey].carbsG += meal.carbsG ?? 0
    byDay[dayKey].fatG += meal.fatG ?? 0
    byDay[dayKey].mealCount += 1

    if (meal.dayOfWeek == null) {
      dailyTotals.calories += meal.calories ?? 0
      dailyTotals.proteinG += meal.proteinG ?? 0
      dailyTotals.carbsG += meal.carbsG ?? 0
      dailyTotals.fatG += meal.fatG ?? 0
      dailyTotals.mealCount += 1
    }
  }

  return {
    totalMeals: meals.length,
    dailyTotals,
    byDay,
  }
}

export function presentNutritionPlan(plan: PlanRow): PresentedNutritionPlan {
  const meals = plan.meals ?? []
  return {
    planId: plan.planId.toString(),
    creatorStaffId: plan.creatorStaffId?.toString() ?? null,
    name: plan.name,
    description: plan.description,
    goalType: plan.goalType,
    scheduleMode: plan.scheduleMode,
    targetCalories: plan.targetCalories,
    targetProteinG: plan.targetProteinG,
    targetCarbsG: plan.targetCarbsG,
    targetFatG: plan.targetFatG,
    targetWaterMl: plan.targetWaterMl,
    status: plan.status,
    createdAt: plan.createdAt.toISOString(),
    updatedAt: plan.updatedAt.toISOString(),
    meals: meals.map(presentNutritionMeal),
    mealsSummary: computeNutritionMealsSummary(meals),
    ...(plan._count?.assignments !== undefined
      ? { activeAssignmentsCount: plan._count.assignments }
      : {}),
  }
}

export function presentNutritionAssignment(
  assignment: AssignmentRow
): PresentedNutritionAssignment {
  return {
    assignmentId: assignment.assignmentId.toString(),
    memberId: assignment.memberId.toString(),
    planId: assignment.planId.toString(),
    assignedByStaffId: assignment.assignedByStaffId?.toString() ?? null,
    assignedByTrainerName: assignment.assignedByStaff?.user?.fullName ?? null,
    startDate: assignment.startDate.toISOString().slice(0, 10),
    status: assignment.status,
    endedAt: assignment.endedAt ? assignment.endedAt.toISOString() : null,
    notes: assignment.notes,
    createdAt: assignment.createdAt.toISOString(),
    plan: assignment.plan ? presentNutritionPlan(assignment.plan) : null,
  }
}
