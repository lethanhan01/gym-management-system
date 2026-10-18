import { useQuery, type UseQueryResult } from '@tanstack/react-query'
import workoutService, { type WorkoutPlan } from '@/services/workout.service'
import { queryKeys } from '@/lib/query-keys'

export function useTrainerPlansQuery(): UseQueryResult<WorkoutPlan[], Error> {
  return useQuery({
    queryKey: queryKeys.workouts.plans(),
    queryFn: () => workoutService.getPlans(),
    staleTime: 1000 * 60 * 5,
  })
}
