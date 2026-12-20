import { useEffect, useState } from 'react'
import { useTrainerSessionsQuery } from '@/hooks/queries/useTrainerSessionsQuery'
import { useTrainerStudentsQuery } from '@/hooks/queries/useTrainerStudentsQuery'
import { getApiError } from '@/lib/api-error'
import { endOfLocalDayIso, startOfLocalDayIso } from '@/utils/date'
import { facilityService } from '@/services/facility.service'
import type { GymRoom } from '@/types/facility'
import { LIST_PAGE_SIZE } from './calendar-utils'

export function useTrainerSessionList() {
  const [listPage, setListPage] = useState(1)
  const [listMemberId, setListMemberId] = useState('')
  const [listRoomId, setListRoomId] = useState('')
  const [listStatus, setListStatus] = useState('')
  const [listFrom, setListFrom] = useState('')
  const [listTo, setListTo] = useState('')
  const [rooms, setRooms] = useState<GymRoom[]>([])
  const { data: studentsResponse } = useTrainerStudentsQuery({ pageSize: 100 })
  const students = studentsResponse?.data ?? []

  useEffect(() => {
    facilityService
      .listRooms()
      .then(setRooms)
      .catch(() => setRooms([]))
  }, [])

  function setListFilter<T>(setter: (v: T) => void) {
    return (v: T) => {
      setter(v)
      setListPage(1)
    }
  }

  const {
    data: listQueryResult,
    isLoading: listLoading,
    error: listQueryError,
    refetch: listReload,
  } = useTrainerSessionsQuery({
    page: listPage,
    pageSize: LIST_PAGE_SIZE,
    memberId: listMemberId || undefined,
    roomId: listRoomId || undefined,
    status: listStatus || undefined,
    from: listFrom ? startOfLocalDayIso(listFrom) : undefined,
    to: listTo ? endOfLocalDayIso(listTo) : undefined,
    sort: 'start_time:desc',
  })
  const listData = listQueryResult?.data ?? []
  const listTotal = listQueryResult?.total ?? 0
  const listError = listQueryError ? getApiError(listQueryError, 'Không thể tải lịch dạy.') : null

  const listTotalPages = Math.max(1, Math.ceil(listTotal / LIST_PAGE_SIZE))

  return {
    students,
    rooms,
    listMemberId,
    listRoomId,
    listStatus,
    listFrom,
    listTo,
    onMemberChange: setListFilter(setListMemberId),
    onRoomChange: setListFilter(setListRoomId),
    onStatusChange: setListFilter(setListStatus),
    onFromChange: setListFilter(setListFrom),
    onToChange: setListFilter(setListTo),
    listPage,
    setListPage,
    listData,
    listLoading,
    listError,
    listReload,
    listTotalPages,
  }
}
