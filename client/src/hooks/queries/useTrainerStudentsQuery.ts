import { useQuery, type UseQueryResult } from '@tanstack/react-query'
import { memberService } from '@/services/member.service'
import type { TrainerStudentSummary } from '@/types/member'
import { queryKeys } from '@/lib/query-keys'

export interface TrainerStudentsParams {
  page?: number
  pageSize?: number
  search?: string
  status?: string
}

export interface TrainerStudentsResponse {
  data: TrainerStudentSummary[]
  total: number
  page: number
  totalPages: number
}

export function useTrainerStudentsQuery(
  params: TrainerStudentsParams = {}
): UseQueryResult<TrainerStudentsResponse, Error> {
  return useQuery({
    queryKey: queryKeys.members.list(params as Record<string, unknown>),
    queryFn: ({ signal }) => memberService.list({ ...params, signal }),
    staleTime: 1000 * 60 * 5,
  })
}
