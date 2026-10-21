import type { TFunction } from 'i18next'
import type { WorkoutLog, WorkoutLogSet } from '@/services/workout.service'

type PlanExercise = NonNullable<WorkoutLogSet['planExercise']>

export function todayYM(): string {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

export function fmtDate(iso: string): string {
  return new Date(iso).toLocaleDateString('vi-VN', {
    weekday: 'short',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}

export function completedSets(log: WorkoutLog): number {
  return log.sets?.filter((s) => s.completed).length ?? 0
}

export function totalSets(log: WorkoutLog): number {
  return log.sets?.length ?? 0
}

export function formatExerciseTarget(ex: PlanExercise | undefined, isCardio: boolean): string {
  if (!ex) return '—'
  if (isCardio) {
    return ex.targetDurationSec != null ? `${ex.targetDurationSec} giây` : '—'
  }
  return ex.targetReps != null ? `${ex.targetReps} reps` : '—'
}

export function formatExerciseActual(set: WorkoutLogSet, isCardio: boolean): string {
  if (isCardio) {
    return set.actualDurationSec != null ? `${set.actualDurationSec} giây` : '—'
  }
  return set.actualReps != null ? `${set.actualReps} reps` : '—'
}

export function formatWeightKg(val: string | number | null | undefined): string {
  if (!val) return '—'
  return `${Number(val)} kg`
}

export function buildMonthOptions(
  t: TFunction<'member'>,
  locale: string
): { label: string; value: string }[] {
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

export function groupSetsByExercise(
  sets: WorkoutLogSet[],
  t: TFunction<'member'>
): { name: string; sets: WorkoutLogSet[] }[] {
  const map = new Map<string, { name: string; sets: WorkoutLogSet[] }>()
  for (const s of sets) {
    const id = s.planExercise?.exerciseId ?? s.planExerciseId
    const name =
      s.planExercise?.exercise?.name ??
      t('workout.history.exerciseFallback', { id: s.planExerciseId })
    if (!map.has(id)) map.set(id, { name, sets: [] })
    map.get(id)!.sets.push(s)
  }
  return [...map.values()]
}
