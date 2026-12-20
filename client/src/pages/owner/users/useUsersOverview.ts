import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { getApiError } from '@/lib/api-error'
import { memberService } from '@/services/member.service'
import type { TrainerStudentSummary } from '@/types/member'
import { staffService } from '@/services/staff.service'
import type { StaffPosition, StaffProfile } from '@/types/staff'

export type UsersOverviewTab = 'members' | 'staff'

export function useUsersOverview() {
  const { t: tCommon } = useTranslation('common')
  const [searchParams, setSearchParams] = useSearchParams()

  const tab = (searchParams.get('tab') as UsersOverviewTab | null) ?? 'members'
  const page = Number(searchParams.get('page') ?? 1)
  const search = searchParams.get('search') ?? ''
  const memberStatus = searchParams.get('status') ?? ''
  const memberSubStatus = searchParams.get('subStatus') ?? ''
  const staffPosition = searchParams.get('position') ?? ''

  const [members, setMembers] = useState<TrainerStudentSummary[]>([])
  const [memberTotal, setMemberTotal] = useState(0)
  const [memberTotalPages, setMemberTotalPages] = useState(1)

  const [staffList, setStaffList] = useState<StaffProfile[]>([])
  const [staffTotal, setStaffTotal] = useState(0)
  const [staffTotalPages, setStaffTotalPages] = useState(1)

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setLoading(true)
    setError(null)

    if (tab === 'members') {
      memberService
        .list({
          page,
          pageSize: 15,
          search: searchParams.get('search') ?? undefined,
          status: memberStatus || undefined,
          subStatus: (memberSubStatus as 'active' | 'expired') || undefined,
        })
        .then((result) => {
          setMembers(result.data)
          setMemberTotal(result.total)
          setMemberTotalPages(Math.max(1, Math.ceil(result.total / 15)))
        })
        .catch((err) => setError(getApiError(err, tCommon('error.loadFailed'))))
        .finally(() => setLoading(false))
    } else {
      staffService
        .list({
          page,
          pageSize: 15,
          search: searchParams.get('search') ?? undefined,
          position: ['owner', 'staff', 'trainer', 'member'].includes(staffPosition)
            ? (staffPosition as StaffPosition)
            : undefined,
        })
        .then((result) => {
          setStaffList(result.data)
          setStaffTotal(result.total)
          setStaffTotalPages(Math.max(1, Math.ceil(result.total / 15)))
        })
        .catch((err) => setError(getApiError(err, tCommon('error.loadFailed'))))
        .finally(() => setLoading(false))
    }
  }, [tab, page, memberStatus, memberSubStatus, staffPosition, searchParams, tCommon])

  function handleSearchChange(searchVal: string) {
    const next = new URLSearchParams(searchParams)
    if (searchVal) {
      next.set('search', searchVal)
    } else {
      next.delete('search')
    }
    next.set('page', '1')
    setSearchParams(next)
  }

  function updateParam(key: string, value: string) {
    const next = new URLSearchParams(searchParams)
    if (value) {
      next.set(key, value)
    } else {
      next.delete(key)
    }
    if (key !== 'page') next.set('page', '1')
    setSearchParams(next)
  }

  function switchTab(nextTab: UsersOverviewTab) {
    setSearchParams({ tab: nextTab })
  }

  const totalForTab = tab === 'members' ? memberTotal : staffTotal
  const totalPagesForTab = tab === 'members' ? memberTotalPages : staffTotalPages

  return {
    tab,
    page,
    search,
    memberStatus,
    memberSubStatus,
    staffPosition,
    members,
    memberTotal,
    staffList,
    staffTotal,
    totalForTab,
    totalPagesForTab,
    loading,
    error,
    handleSearchChange,
    updateParam,
    switchTab,
  }
}
