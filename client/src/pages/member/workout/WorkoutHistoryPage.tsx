import { useCallback, useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Label, Select } from '@/components/ui/forms'
import { Box, Flex, Page, PageErrorState, PageHeader } from '@/components/ui/layout'
import workoutService from '@/services/workout.service'
import type { WorkoutLog } from '@/types/workout'
import { useAuthStore } from '@/stores/authStore'
import {
  WorkoutHistoryKPIs,
  WorkoutHistoryList,
} from './workout-history-subcomponents'
import {
  buildMonthOptions,
  completedSets,
  todayYM,
} from './workout-history-utils'

export default function WorkoutHistoryPage() {
  const { t, i18n } = useTranslation('member')
  const user = useAuthStore((state) => state.user)
  const memberId = user?.memberId ? String(user.memberId) : undefined

  const [logs, setLogs] = useState<WorkoutLog[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [filterMonth, setFilterMonth] = useState('')
  const [expandedLogs, setExpandedLogs] = useState<Set<string>>(new Set())

  const load = useCallback(async () => {
    if (!memberId) return
    setLoading(true)
    setError(null)
    try {
      const data = await workoutService.getLogs({ limit: 200 })
      setLogs(data)
    } catch (err: unknown) {
      if ((err as { response?: { status?: number } })?.response?.status !== 403)
        setError(t('workout.history.errorLoad'))
    } finally {
      setLoading(false)
    }
  }, [memberId, t])

  useEffect(() => {
    void load()
  }, [load])

  const filtered = useMemo(() => {
    if (!filterMonth) return logs
    return logs.filter((l) => l.loggedAt.startsWith(filterMonth))
  }, [logs, filterMonth])

  const currentMonthLogs = useMemo(() => {
    const ym = todayYM()
    return logs.filter((l) => l.loggedAt.startsWith(ym)).length
  }, [logs])

  const totalSetsCompleted = useMemo(
    () => logs.reduce((s, l) => s + completedSets(l), 0),
    [logs]
  )

  const topExercise = useMemo(() => {
    const counts: Record<string, number> = {}
    for (const log of logs) {
      for (const set of log.sets ?? []) {
        const name = set.planExercise?.exercise?.name
        if (name) counts[name] = (counts[name] ?? 0) + 1
      }
    }
    const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]
    return top ? top[0] : '—'
  }, [logs])

  const monthOptions = useMemo(
    () => buildMonthOptions(t, i18n.language),
    [t, i18n.language]
  )

  function toggleLog(id: string) {
    setExpandedLogs((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  return (
    <Page>
      <PageHeader
        eyebrow={t('workout.history.eyebrow')}
        title={t('workout.history.title')}
        description={t('workout.history.description')}
      />

      <Box as="main" className="space-y-6">
        {/* KPI row */}
        <WorkoutHistoryKPIs
          loading={loading}
          totalSessions={logs.length}
          thisMonth={currentMonthLogs}
          topExercise={topExercise}
          setsCompleted={totalSetsCompleted}
          t={t}
        />

        {/* Filter bar */}
        <Flex
          align="center"
          gap={3}
          className="bg-surface-card rounded-2xl border border-line-subtle p-4 sm:px-5 sm:py-4"
        >
          <Label htmlFor="workout-history-filter-select" size="sm" className="text-fg-secondary">
            {t('workout.history.filterLabel')}
          </Label>
          <Select
            id="workout-history-filter-select"
            value={filterMonth}
            onValueChange={setFilterMonth}
            className="min-w-[160px]"
            options={monthOptions}
          />
        </Flex>

        {error && <PageErrorState message={error} onRetry={load} />}

        <WorkoutHistoryList
          loading={loading}
          filtered={filtered}
          filterMonth={filterMonth}
          expandedLogs={expandedLogs}
          onToggle={toggleLog}
          t={t}
        />
      </Box>
    </Page>
  )
}
