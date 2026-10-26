import { useQuery } from '@tanstack/react-query'
import workoutService from '@/services/workout.service'
import type { ExerciseBodyPart, ExerciseMuscle, ExerciseEquipment } from '@/types/workout'

export interface ExerciseMetadata {
  bodyParts: ExerciseBodyPart[]
  muscles: ExerciseMuscle[]
  equipments: ExerciseEquipment[]
}

export function useExerciseMetadataQuery() {
  return useQuery<ExerciseMetadata>({
    queryKey: ['workout', 'metadata'] as const,
    queryFn: async () => {
      const [bodyParts, muscles, equipments] = await Promise.all([
        workoutService.getBodyParts(),
        workoutService.getMuscles(),
        workoutService.getEquipments(),
      ])
      return { bodyParts, muscles, equipments }
    },
    staleTime: 5 * 60 * 1000,
  })
}
