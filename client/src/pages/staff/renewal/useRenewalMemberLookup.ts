import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { getApiError } from '@/lib/api-error'
import { memberService } from '@/services/member.service'
import type { TrainerStudentSummary } from '@/types/member'

export function useRenewalMemberLookup() {
  const { t } = useTranslation('staff')
  const [search, setSearch] = useState('')
  const [appliedSearch, setAppliedSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [page, setPage] = useState(1)

  const [members, setMembers] = useState<TrainerStudentSummary[]>([])
  const [totalPages, setTotalPages] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(() => {
    setLoading(true)
    setError(null)
    memberService
      .list({
        page,
        pageSize: 12,
        search: appliedSearch || undefined,
        status: statusFilter || undefined,
      })
      .then((res) => {
        setMembers(res.data)
        setTotalPages(Math.max(1, Math.ceil(res.total / 12)))
      })
      .catch((err) => setError(getApiError(err, t('renewal.loadMembersFailed'))))
      .finally(() => setLoading(false))
  }, [page, appliedSearch, statusFilter, t])

  useEffect(() => {
    load()
  }, [load])

  function applySearch() {
    setPage(1)
    setAppliedSearch(search)
  }

  function changeStatus(val: string) {
    setPage(1)
    setStatusFilter(val)
  }

  return {
    search,
    setSearch,
    statusFilter,
    page,
    setPage,
    members,
    totalPages,
    loading,
    error,
    load,
    applySearch,
    changeStatus,
  }
}
