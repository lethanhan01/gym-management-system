import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { memberService } from '@/services/member.service'
import {
  useMemberNutritionAssignments,
  useNutritionPlans,
} from '@/hooks/queries/useNutritionQueries'
import { getMealTypeSortWeight } from '@/pages/trainer/nutrition/nutrition-labels'

export function useNutritionConsultData(
  open: boolean,
  memberId: string,
  selectedDay: number,
  mealId: string
) {
  const progressQuery = useQuery({
    queryKey: ['members', 'progress', memberId, 'latest'],
    queryFn: ({ signal }) => memberService.getProgress({ memberId, limit: 1, signal }),
    enabled: open && Boolean(memberId),
  })
  const assignmentsQuery = useMemberNutritionAssignments(open ? memberId : undefined)
  const plansQuery = useNutritionPlans(open)

  const latestProgress = progressQuery.data?.[0]
  const activeAssignment = useMemo(
    () => assignmentsQuery.data?.find((item) => item.status === 'active') ?? null,
    [assignmentsQuery.data]
  )
  const activePlan = activeAssignment?.plan ?? null
  const activePlans = useMemo(
    () => (plansQuery.data ?? []).filter((plan) => plan.status === 'active'),
    [plansQuery.data]
  )

  const availableMeals = useMemo(() => {
    if (!activePlan) return []
    const filtered =
      activePlan.scheduleMode === 'weekly'
        ? activePlan.meals.filter((meal) => meal.dayOfWeek === selectedDay)
        : activePlan.meals.filter((meal) => meal.dayOfWeek == null)
    return [...filtered].sort(
      (a, b) =>
        getMealTypeSortWeight(a.mealType) - getMealTypeSortWeight(b.mealType) ||
        a.orderIndex - b.orderIndex
    )
  }, [activePlan, selectedDay])

  const effectiveMealId = useMemo(() => {
    if (availableMeals.length === 0) return ''
    return availableMeals.some((meal) => meal.mealId === mealId) ? mealId : availableMeals[0].mealId
  }, [availableMeals, mealId])

  const selectedMeal = useMemo(
    () => availableMeals.find((meal) => meal.mealId === effectiveMealId) ?? null,
    [availableMeals, effectiveMealId]
  )

  return {
    latestProgress,
    activeAssignment,
    activePlan,
    activePlans,
    availableMeals,
    effectiveMealId,
    selectedMeal,
  }
}
