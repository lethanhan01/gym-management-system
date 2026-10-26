import { useQuery, type UseQueryResult } from '@tanstack/react-query'
import { memberService } from '@/services/member.service'
import type { TrainerSummary } from '@/types/member'
import { queryKeys } from '@/lib/query-keys'

export function useAvailableTrainersQuery(): UseQueryResult<TrainerSummary[], Error> {
  return useQuery({
    queryKey: queryKeys.trainers.available(),
    queryFn: () => memberService.getAvailableTrainers(),
    staleTime: 1000 * 60 * 5,
  })
}
