import { useCallback, useEffect, useMemo, useState } from 'react'
import type { TFunction } from 'i18next'
import { useTranslation } from 'react-i18next'
import { ChevronDown, ChevronUp, Dumbbell } from 'lucide-react'
import {
  Button,
  Card,
  Page,
  PageEmptyState,
  PageErrorState,
  PageHeader,
  PageSkeleton,
  ProgressBar,
  Select,
  StatCard,
} from '@/components/ui'
import workoutService, { type WorkoutLog, type WorkoutLogSet } from '@/services/workout.service'
import { useAuthStore } from '@/stores/authStore'

function todayYM() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString('vi-VN', {
    weekday: 'short',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}

function completedSets(log: WorkoutLog): number {
  return log.sets?.filter((s) => s.completed).length ?? 0
}

function totalSets(log: WorkoutLog): number {
  return log.sets?.length ?? 0
}

function MiniProgressBar({ done, total }: Readonly<{ done: number; total: number }>) {
  const pct = total > 0 ? Math.round((done / total) * 100) : 0
  return (
    <ProgressBar value={pct} tone="primary" size="xs" className="mt-1 w-20" aria-label={`${pct}% set hoàn thành`} />
  )
}


function SetComparison({ set }: Readonly<{ set: WorkoutLogSet }>) {
  const ex = set.planExercise
  const isCardio = ex?.exercise?.bodyPart?.name?.toLowerCase() === 'cardio'
  const targetVal = isCardio
    ? ex?.targetDurationSec != null
      ? `${ex.targetDurationSec} giây`
      : '—'
    : ex?.targetReps != null
      ? `${ex.targetReps} reps`
      : '—'
  const actualVal = isCardio
    ? set.actualDurationSec != null
      ? `${set.actualDurationSec} giây`
      : '—'
    : set.actualReps != null
      ? `${set.actualReps} reps`
      : '—'
  const targetKg = ex?.targetWeightKg ? `${Number(ex.targetWeightKg)} kg` : '—'
  const actualKg = set.actualWeightKg ? `${Number(set.actualWeightKg)} kg` : '—'

  return (
    <div
      className="grid grid-cols-[24px_1fr_1fr_1fr_1fr_24px] gap-2 py-2 text-xs border-b border-border-subtle/40 text-fg-secondary"
    >
      <span className="text-fg-muted">{set.setNumber}</span>
      <span>{targetVal}</span>
      <span className={set.completed ? 'text-status-success-fg' : ''}>{actualVal}</span>
      <span>{targetKg}</span>
      <span className={set.completed ? 'text-status-success-fg' : ''}>{actualKg}</span>
      <span className={set.completed ? 'text-status-success-fg' : 'text-status-danger-fg'}>{set.completed ? '✓' : '✗'}</span>
    </div>
  )
}

// Months to offer in the filter — nhãn theo ngôn ngữ hiện tại
function buildMonthOptions(t: TFunction<'member'>, locale: string) {
  const options: { label: string; value: string }[] = [
    { label: t('workout.history.filterAll'), value: '' },
  ]
  const now = new Date()
  for (let i = 0; i < 6; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const val = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    const label = d.toLocaleDateString(locale, { month: 'long', year: 'numeric' })
    options.push({ value: val, label })
  }
  return options
}

export default function WorkoutHistoryPage() {
  const { t, i18n } = useTranslation('member')
  const user = useAuthStore(state => state.user)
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

  const totalSetsCompleted = useMemo(() => logs.reduce((s, l) => s + completedSets(l), 0), [logs])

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

  const monthOptions = useMemo(() => buildMonthOptions(t, i18n.language), [t, i18n.language])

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

      <main className="space-y-6">
        {/* KPI row */}
        <section aria-label="Workout history KPIs" className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <StatCard
            icon={<Dumbbell size={18} />}
            label={t('workout.history.statTotalSessions')}
            value={loading ? '—' : String(logs.length)}
          />
          <StatCard
            icon={<Dumbbell size={18} />}
            label={t('workout.history.statThisMonth')}
            value={loading ? '—' : String(currentMonthLogs)}
          />
          <StatCard
            icon={<Dumbbell size={18} />}
            label={t('workout.history.statTopExercise')}
            value={loading ? '—' : topExercise}
          />
          <StatCard
            icon={<Dumbbell size={18} />}
            label={t('workout.history.statSetsCompleted')}
            value={loading ? '—' : String(totalSetsCompleted)}
          />
        </section>

        {/* Filter */}
        <div className="flex items-center gap-3 bg-bg-surface border border-action-accent/10 rounded-2xl p-4 sm:px-5 sm:py-4">
          <label className="text-sm font-medium text-fg-secondary">
            {t('workout.history.filterLabel')}
          </label>
          <Select value={filterMonth} onValueChange={setFilterMonth} className="min-w-[160px]">
            {monthOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </Select>
        </div>

        {error && <PageErrorState message={error} onRetry={load} />}

        {loading ? (
          <PageSkeleton rows={5} />
        ) : filtered.length === 0 ? (
          <PageEmptyState
            title={t('workout.history.emptyNoSessions')}
            description={
              filterMonth
                ? t('workout.history.emptyThisMonth')
                : t('workout.history.emptyAllTime')
            }
          />
        ) : (
          <section aria-label={t('workout.history.title')} className="space-y-3">
            {filtered.map((log) => {
              const expanded = expandedLogs.has(log.logId)
              const done = completedSets(log)
              const total = totalSets(log)
              const exercises = groupSetsByExercise(log.sets ?? [], t)

              return (
                <Card
                  as="article"
                  key={log.logId}
                  variant="compact"
                  padding="none"
                >
                  {/* Log header */}
                  <Button
                    variant="plain"
                    size="compact"
                    type="button"
                    aria-expanded={expanded}
                    aria-label={`Xem chi tiết buổi tập ${log.planDay?.name ?? ''}`}
                    className="w-full flex cursor-pointer items-center justify-between p-4 text-left"
                    onClick={() => toggleLog(log.logId)}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-action-accent/10 text-action-accent"
                      >
                        <Dumbbell size={18} />
                      </div>
                      <div>
                        <p className="font-semibold text-fg-primary">{log.planDay?.name ?? t('workout.history.defaultSessionName')}</p>
                        <p className="text-xs text-fg-muted">
                          {fmtDate(log.loggedAt)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <p className="text-xs font-medium text-fg-primary">
                          {done}/{total} set
                        </p>
                        <MiniProgressBar done={done} total={total} />
                      </div>
                      <span className="text-fg-muted">
                        {expanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                      </span>
                    </div>
                  </Button>

                  {/* Detail */}
                  {expanded && (
                    <div
                      className="px-4 pb-4 border-t border-border-subtle/50"
                    >
                      {exercises.length === 0 ? (
                        <p className="py-3 text-sm text-fg-muted">
                          {t('workout.history.noSetData')}
                        </p>
                      ) : (
                        exercises.map((group) => (
                          <div key={group.name} className="mt-4">
                            <p className="mb-2 text-sm font-semibold text-fg-primary">{group.name}</p>
                            {/* Column headers */}
                            <div
                              className="grid grid-cols-[24px_1fr_1fr_1fr_1fr_24px] gap-2 pb-1 text-xs font-medium uppercase border-b border-border-subtle/50 text-fg-muted tracking-wider"
                            >
                              <span>#</span>
                              <span>Target</span>
                              <span>{t('workout.history.columnActual')}</span>
                              <span>KG target</span>
                              <span>KG thực</span>
                              <span />
                            </div>
                            {group.sets.map((s) => (
                              <SetComparison key={s.logSetId} set={s} />
                            ))}
                          </div>
                        ))
                      )}
                      {log.notes && (
                        <p className="mt-3 text-xs text-fg-muted">
                          {t('workout.history.notes', { notes: log.notes })}
                        </p>
                      )}
                    </div>
                  )}
                </Card>
              )
            })}
          </section>
        )}
      </main>
    </Page>
  )
}

function groupSetsByExercise(
  sets: WorkoutLogSet[],
  t: TFunction<'member'>
): { name: string; sets: WorkoutLogSet[] }[] {
  const map = new Map<string, { name: string; sets: WorkoutLogSet[] }>()
  for (const s of sets) {
    const id = s.planExercise?.exerciseId ?? s.planExerciseId
    const name = s.planExercise?.exercise?.name ?? t('workout.history.exerciseFallback', { id: s.planExerciseId })
    if (!map.has(id)) map.set(id, { name, sets: [] })
    map.get(id)!.sets.push(s)
  }
  return [...map.values()]
}

