import { useQuery, type UseQueryResult } from '@tanstack/react-query'
import packageService from '@/services/package.service'
import type { Package } from '@/types/package'
import { queryKeys } from '@/lib/query-keys'

export function useActivePackagesQuery(): UseQueryResult<Package[], Error> {
  return useQuery({
    queryKey: queryKeys.packages.active(),
    queryFn: async ({ signal }) => {
      const res = await packageService.list({ status: 'active', signal })
      return res.data
    },
    staleTime: 1000 * 60 * 5,
  })
}
