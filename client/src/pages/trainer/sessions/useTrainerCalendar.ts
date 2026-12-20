import { useMemo, useState } from 'react'
import { useTrainerSessionsQuery } from '@/hooks/queries/useTrainerSessionsQuery'
import { getApiError } from '@/lib/api-error'
import { toDateInput, todayInput } from '@/utils/date'
import { startOfWeekVN } from './calendar-utils'

export function useTrainerCalendar() {
  const [anchor, setAnchor] = useState(() => new Date())
  const [calView, setCalView] = useState<'week' | 'day'>('week')
  const todayStr = todayInput()

  const calRange = useMemo(() => {
    const from =
      calView === 'week' ? startOfWeekVN(anchor) : new Date(`${toDateInput(anchor)}T00:00:00+07:00`)
    const to = new Date(from)
    to.setDate(to.getDate() + (calView === 'week' ? 7 : 1))
    return { from, to }
  }, [anchor, calView])

  const {
    data: calQueryResult,
    isLoading: calLoading,
    error: calQueryError,
    refetch: calReload,
  } = useTrainerSessionsQuery({
    from: calRange.from.toISOString(),
    to: calRange.to.toISOString(),
    pageSize: 100,
    sort: 'start_time:asc',
  })
  const calError = calQueryError ? getApiError(calQueryError, 'Không thể tải lịch dạy.') : null

  const calDays = useMemo(
    () =>
      Array.from({ length: calView === 'week' ? 7 : 1 }, (_, i) => {
        const d = new Date(calRange.from)
        d.setDate(d.getDate() + i)
        return d
      }),
    [calRange.from, calView]
  )

  const sessionsByDay = useMemo(() => {
    const list = calQueryResult?.data ?? []
    const map = new Map<string, typeof list>()
    for (const s of list) {
      const key = toDateInput(s.startTime)
      const existing = map.get(key)
      if (existing) existing.push(s)
      else map.set(key, [s])
    }
    return map
  }, [calQueryResult?.data])

  function moveCalendar(direction: number) {
    const next = new Date(anchor)
    next.setDate(next.getDate() + direction * (calView === 'week' ? 7 : 1))
    setAnchor(next)
  }

  return {
    anchor,
    setAnchor,
    calView,
    setCalView,
    todayStr,
    calRange,
    calLoading,
    calError,
    calReload,
    calDays,
    sessionsByDay,
    moveCalendar,
  }
}
