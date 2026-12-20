import { useQuery, type UseQueryResult } from '@tanstack/react-query'
import workoutService from '@/services/workout.service'
import type { WorkoutPlan } from '@/types/workout'
import { queryKeys } from '@/lib/query-keys'

export function useTrainerPlansQuery(): UseQueryResult<WorkoutPlan[], Error> {
  return useQuery({
    queryKey: queryKeys.workouts.plans(),
    queryFn: ({ signal }) => workoutService.getPlans({ signal }),
    staleTime: 1000 * 60 * 5,
  })
}
