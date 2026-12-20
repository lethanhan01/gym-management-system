import { useQuery } from '@tanstack/react-query'
import { queryKeys } from '@/lib/query-keys'
import workoutService from '@/services/workout.service'
import type { ExerciseBodyPart, ExerciseMuscle, ExerciseEquipment } from '@/types/workout'

export interface ExerciseMetadata {
  bodyParts: ExerciseBodyPart[]
  muscles: ExerciseMuscle[]
  equipments: ExerciseEquipment[]
}

export function useExerciseMetadataQuery() {
  return useQuery<ExerciseMetadata>({
    queryKey: queryKeys.workouts.metadata(),
    queryFn: async ({ signal }) => {
      const [bodyParts, muscles, equipments] = await Promise.all([
        workoutService.getBodyParts({ signal }),
        workoutService.getMuscles({ signal }),
        workoutService.getEquipments({ signal }),
      ])
      return { bodyParts, muscles, equipments }
    },
    staleTime: 5 * 60 * 1000,
  })
}
