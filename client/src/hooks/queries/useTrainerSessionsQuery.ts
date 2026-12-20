import { useQuery, type UseQueryResult } from '@tanstack/react-query'
import { trainingSessionService } from '@/services/training-session.service'
import type { TrainingSession } from '@/types/training-session'
import { queryKeys } from '@/lib/query-keys'

export interface TrainerSessionFilters {
  memberId?: string
  trainerStaffId?: string
  roomId?: string
  status?: string
  from?: string
  to?: string
  sort?: string
  page?: number
  pageSize?: number
}

export function useTrainerSessionsQuery(
  filters: TrainerSessionFilters = {}
): UseQueryResult<{ data: TrainingSession[]; total: number }, Error> {
  return useQuery({
    queryKey: queryKeys.sessions.list(filters as Record<string, unknown>),
    queryFn: ({ signal }) => trainingSessionService.getSessions({ ...filters, signal }),
    staleTime: 1000 * 60 * 3,
  })
}
