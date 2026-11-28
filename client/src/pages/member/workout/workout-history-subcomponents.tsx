import type { TFunction } from 'i18next'
import { useTranslation } from 'react-i18next'
import { ChevronDown, ChevronUp, Dumbbell } from 'lucide-react'
import { Button } from '@/components/ui/actions'
import { Card, StatCard } from '@/components/ui/data-display'
import { ProgressBar } from '@/components/ui/feedback'
import { Box, Flex, PageEmptyState, PageSkeleton } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'
import type { WorkoutLog, WorkoutLogSet } from '@/types/workout'
import {
  completedSets,
  fmtDate,
  formatExerciseActual,
  formatExerciseTarget,
  formatWeightKg,
  groupSetsByExercise,
  totalSets,
} from './workout-history-utils'

export function MiniProgressBar({ done, total }: Readonly<{ done: number; total: number }>) {
  const { t } = useTranslation('member')
  const pct = total > 0 ? Math.round((done / total) * 100) : 0
  return (
    <ProgressBar
      value={pct}
      tone="accent"
      size="xs"
      className="mt-1 w-20"
      aria-label={t('workout.history.setsCompletedAria', { pct })}
    />
  )
}

export function SetComparison({ set }: Readonly<{ set: WorkoutLogSet }>) {
  const ex = set.planExercise
  const isCardio = ex?.exercise?.bodyPart?.name?.toLowerCase() === 'cardio'
  const targetVal = formatExerciseTarget(ex, isCardio)
  const actualVal = formatExerciseActual(set, isCardio)
  const targetKg = formatWeightKg(ex?.targetWeightKg)
  const actualKg = formatWeightKg(set.actualWeightKg)

  return (
    <Box className="grid grid-cols-[24px_1fr_1fr_1fr_1fr_24px] gap-2 py-2 text-xs border-b border-line-subtle/40 text-fg-secondary">
      <Text size="xs" tone="muted">
        {set.setNumber}
      </Text>
      <Text size="xs">{targetVal}</Text>
      <Text size="xs" tone={set.completed ? 'success' : undefined}>
        {actualVal}
      </Text>
      <Text size="xs">{targetKg}</Text>
      <Text size="xs" tone={set.completed ? 'success' : undefined}>
        {actualKg}
      </Text>
      <Text size="xs" tone={set.completed ? 'success' : 'danger'}>
        {set.completed ? '✓' : '✗'}
      </Text>
    </Box>
  )
}

export function WorkoutHistoryKPIs({
  loading,
  totalSessions,
  thisMonth,
  topExercise,
  setsCompleted,
  t,
}: Readonly<{
  loading: boolean
  totalSessions: number
  thisMonth: number
  topExercise: string
  setsCompleted: number
  t: TFunction<'member'>
}>) {
  return (
    <section aria-label="Workout history KPIs" className="grid grid-cols-2 gap-4 md:grid-cols-4">
      <StatCard
        icon={<Dumbbell size={18} />}
        label={t('workout.history.statTotalSessions')}
        value={loading ? '—' : String(totalSessions)}
      />
      <StatCard
        icon={<Dumbbell size={18} />}
        label={t('workout.history.statThisMonth')}
        value={loading ? '—' : String(thisMonth)}
      />
      <StatCard
        icon={<Dumbbell size={18} />}
        label={t('workout.history.statTopExercise')}
        value={loading ? '—' : topExercise}
      />
      <StatCard
        icon={<Dumbbell size={18} />}
        label={t('workout.history.statSetsCompleted')}
        value={loading ? '—' : String(setsCompleted)}
      />
    </section>
  )
}

export function WorkoutHistoryCard({
  log,
  expanded,
  onToggle,
  t,
}: Readonly<{
  log: WorkoutLog
  expanded: boolean
  onToggle: () => void
  t: TFunction<'member'>
}>) {
  const done = completedSets(log)
  const total = totalSets(log)
  const exercises = groupSetsByExercise(log.sets ?? [], t)

  return (
    <Card as="article" variant="compact" padding="none">
      <Button
        variant="plain"
        size="compact"
        type="button"
        aria-expanded={expanded}
        aria-label={t('workout.history.viewSessionDetailAria', { name: log.planDay?.name ?? '' }).trim()}
        className="w-full flex cursor-pointer items-center justify-between p-4 text-left"
        onClick={onToggle}
      >
        <Flex align="center" gap={3}>
          <Box
            rounded="xl"
            className="flex h-9 w-9 shrink-0 items-center justify-center bg-action-accent/10 text-action-accent"
          >
            <Dumbbell size={18} />
          </Box>
          <Box>
            <Text as="p" size="md" weight="semibold">
              {log.planDay?.name ?? t('workout.history.defaultSessionName')}
            </Text>
            <Text as="p" size="xs" tone="muted">
              {fmtDate(log.loggedAt)}
            </Text>
          </Box>
        </Flex>
        <Flex align="center" gap={3}>
          <Box className="text-right">
            <Text as="p" size="xs" weight="medium">
              {done}/{total} set
            </Text>
            <MiniProgressBar done={done} total={total} />
          </Box>
          <Text size="sm" tone="muted">
            {expanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
          </Text>
        </Flex>
      </Button>

      {expanded && (
        <Box className="px-4 pb-4 border-t border-line-subtle/50">
          {exercises.length === 0 ? (
            <Text as="p" size="sm" tone="muted" className="py-3">
              {t('workout.history.noSetData')}
            </Text>
          ) : (
            exercises.map((group) => (
              <Box key={group.name} className="mt-4">
                <Text as="p" size="sm" weight="semibold" className="mb-2">
                  {group.name}
                </Text>
                <Box className="grid grid-cols-[24px_1fr_1fr_1fr_1fr_24px] gap-2 pb-1 text-xs font-medium uppercase border-b border-line-subtle/50 text-fg-muted tracking-wider">
                  <Text size="xs" tone="muted" weight="medium">#</Text>
                  <Text size="xs" tone="muted" weight="medium">Target</Text>
                  <Text size="xs" tone="muted" weight="medium">{t('workout.history.columnActual')}</Text>
                  <Text size="xs" tone="muted" weight="medium">KG target</Text>
                  <Text size="xs" tone="muted" weight="medium">{t('workout.history.columnActualKg')}</Text>
                  <Box />
                </Box>
                {group.sets.map((s) => (
                  <SetComparison key={s.logSetId} set={s} />
                ))}
              </Box>
            ))
          )}
          {log.notes && (
            <Text as="p" size="xs" tone="muted" className="mt-3">
              {t('workout.history.notes', { notes: log.notes })}
            </Text>
          )}
        </Box>
      )}
    </Card>
  )
}

export interface WorkoutHistoryListProps {
  loading: boolean
  filtered: WorkoutLog[]
  filterMonth: string
  expandedLogs: Set<string>
  onToggle: (id: string) => void
  t: TFunction<'member'>
}

export function WorkoutHistoryList({
  loading,
  filtered,
  filterMonth,
  expandedLogs,
  onToggle,
  t,
}: Readonly<WorkoutHistoryListProps>) {
  if (loading) {
    return <PageSkeleton rows={5} />
  }

  if (filtered.length === 0) {
    const emptyDescription = filterMonth
      ? t('workout.history.emptyThisMonth')
      : t('workout.history.emptyAllTime')
    return (
      <PageEmptyState
        title={t('workout.history.emptyNoSessions')}
        description={emptyDescription}
      />
    )
  }

  return (
    <Box as="section" aria-label={t('workout.history.title')} className="space-y-3">
      {filtered.map((log) => (
        <WorkoutHistoryCard
          key={log.logId}
          log={log}
          expanded={expandedLogs.has(log.logId)}
          onToggle={() => onToggle(log.logId)}
          t={t}
        />
      ))}
    </Box>
  )
}
