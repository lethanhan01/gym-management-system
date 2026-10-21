import type { SessionTimerRuntime } from './sessionDraft'
import type { SessionDayConfig } from './types'
import type { WorkoutAssignmentSummary, WorkoutPlanDay } from '@/services/workout.service'

export type LoadedSession = {
  assignment: WorkoutAssignmentSummary
  day: WorkoutPlanDay
  planName: string
  config: SessionDayConfig
}

export type TimerStatus = 'idle' | 'running' | 'paused' | 'saving' | 'completed' | 'save-error'

export function isPositiveId(value: string | null | undefined): boolean {
  return Boolean(value && /^[1-9]\d*$/.test(value))
}

export function toOptionalNumber(value: string): number | undefined {
  if (value.trim() === '') return undefined
  const number = Number(value)
  return Number.isFinite(number) && number >= 0 ? number : undefined
}

export function reduceRunningRuntime(runtime: SessionTimerRuntime, now: number, deadline: number) {
  let segmentIndex = runtime.segmentIndex
  let segmentDeadline = deadline
  while (segmentIndex < runtime.segments.length && now >= segmentDeadline) {
    segmentIndex += 1
    if (segmentIndex < runtime.segments.length) segmentDeadline += runtime.segments[segmentIndex].durationSec * 1000
  }
  if (segmentIndex >= runtime.segments.length) {
    return { runtime: { ...runtime, segmentIndex, segmentRemainingSec: 0, totalRemainingSec: 0 }, deadline: segmentDeadline, complete: true }
  }
  const segmentRemainingSec = Math.max(0, Math.ceil((segmentDeadline - now) / 1000))
  const followingSeconds = runtime.segments.slice(segmentIndex + 1).reduce((sum, segment) => sum + segment.durationSec, 0)
  return {
    runtime: { ...runtime, segmentIndex, segmentRemainingSec, totalRemainingSec: segmentRemainingSec + followingSeconds },
    deadline: segmentDeadline,
    complete: false,
  }
}
