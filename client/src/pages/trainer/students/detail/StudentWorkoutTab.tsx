import { useTranslation } from 'react-i18next'
import { ClipboardList } from 'lucide-react'
import { Button } from '@/components/ui/actions'
import { StatusBadge } from '@/components/ui/data-display'
import { ProgressBar } from '@/components/ui/feedback'
import { PageEmptyState } from '@/components/ui/layout'
import { formatDate } from '@/utils/date'
import type { WorkoutAssignmentSummary, WorkoutPlan } from '@/types/workout'

interface StudentWorkoutTabProps {
  activePlan: WorkoutPlan | null
  activeAssignments: WorkoutAssignmentSummary[]
  assignmentHistory: WorkoutAssignmentSummary[]
  onOpenAssign: () => void
  onOpenUnassign: () => void
}

export function StudentWorkoutTab({
  activePlan,
  activeAssignments,
  assignmentHistory,
  onOpenAssign,
  onOpenUnassign,
}: Readonly<StudentWorkoutTabProps>) {
  const { t } = useTranslation('trainer')

  return (
    <div className="space-y-5">
      <div className="flex justify-end">
        <Button variant="primary" onClick={onOpenAssign}>
          <ClipboardList size={16} /> {t('students.detail.workout.assignNew')}
        </Button>
      </div>
      {!activePlan ? (
        <PageEmptyState
          title={t('students.detail.workout.noActivePlan')}
          description={t('students.detail.workout.noActivePlanDesc')}
        />
      ) : (
        <section className="rounded-2xl border border-border-default bg-surface-card p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-fg-primary">{activePlan.name}</h2>
              <p className="mt-2 text-sm text-fg-secondary">
                {activePlan.description ?? t('students.detail.plan.noDescription')}
              </p>
            </div>
            <div className="flex items-center gap-3">
              {activeAssignments[0] && (
                <span
                  className={`rounded-full border px-3 py-1 text-xs font-medium ${
                    activeAssignments[0].assignedByStaffId
                      ? 'border-action-accent-soft bg-action-accent-soft text-action-accent'
                      : 'border-status-warning-border bg-status-warning-bg text-status-warning-fg'
                  }`}
                >
                  {activeAssignments[0].assignedByStaffId
                    ? t('students.detail.plan.ptAssigned')
                    : t('students.detail.plan.personal')}
                </span>
              )}
              {activeAssignments[0]?.assignedByStaffId && (
                <Button
                  variant="danger"
                  className="rounded-full"
                  onClick={onOpenUnassign}
                >
                  {t('students.detail.workout.unassign')}
                </Button>
              )}
            </div>
          </div>

          {activeAssignments[0]?.progress && (
            <div className="mt-5 rounded-2xl border border-line-subtle bg-surface-sunken p-4">
              <ProgressBar
                value={activeAssignments[0].progress.percentage}
                label={t('students.detail.workout.progressTitle')}
                showValue
                tone="accent"
                size="md"
              />
              <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
                <div className="rounded-lg border border-line-subtle/50 bg-surface-sunken p-2">
                  <p className="text-[11px] text-fg-dim">Sets</p>
                  <p className="mt-0.5 font-bold text-fg-primary">
                    {t('students.detail.workout.progressSets', {
                      completed: activeAssignments[0].progress.completedSets,
                      total: activeAssignments[0].progress.totalTargetSets,
                    })}
                  </p>
                </div>
                <div className="rounded-lg border border-line-subtle/50 bg-surface-sunken p-2">
                  <p className="text-[11px] text-fg-dim">Days</p>
                  <p className="mt-0.5 font-bold text-fg-primary">
                    {t('students.detail.workout.progressDays', {
                      completed: activeAssignments[0].progress.completedDays,
                      total: activeAssignments[0].progress.totalDays,
                    })}
                  </p>
                </div>
                <div className="rounded-lg border border-line-subtle/50 bg-surface-sunken p-2">
                  <p className="text-[11px] text-fg-dim">Sessions</p>
                  <p className="mt-0.5 font-bold text-fg-primary">
                    {t('students.detail.workout.progressSessions', {
                      count: activeAssignments[0].progress.totalSessionsLogged,
                    })}
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            {activePlan.days?.map((day) => (
              <div
                key={day.planDayId}
                className="rounded-2xl border border-line-subtle bg-surface-sunken p-4"
              >
                <div className="font-semibold text-fg-primary">
                  {day.dayNumber}. {day.name}
                </div>
                <div className="mt-3 space-y-2">
                  {day.exercises?.map((item) => (
                    <div
                      key={item.planExerciseId}
                      className="rounded-xl border border-line-subtle/40 bg-surface-sunken p-3 text-sm"
                    >
                      <div className="font-medium text-fg-primary">
                        {item.exercise?.name ?? t('plans.builder.editExerciseModal.defaultName')}
                      </div>
                      <div className="mt-1 text-xs text-fg-dim">
                        {item.targetSets} sets ·{' '}
                        {item.targetReps
                          ? `${item.targetReps} reps`
                          : `${item.targetDurationSec ?? 0}s`}
                        {item.targetWeightKg ? ` · ${Number(item.targetWeightKg)}kg` : ''}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
      {assignmentHistory.length > 0 && (
        <section className="rounded-2xl border border-border-default bg-surface-card p-6">
          <h2 className="mb-4 text-lg font-bold text-fg-primary">{t('students.detail.workout.historyTitle')}</h2>
          <div className="space-y-3">
            {assignmentHistory.map((item) => (
              <div
                key={item.assignmentId}
                className="flex items-center justify-between gap-4 rounded-xl border border-line-subtle p-3"
              >
                <div>
                  <div className="text-sm font-medium text-fg-primary">
                    {item.plan?.name ?? t('students.detail.plan.notFound')}
                  </div>
                  <div className="text-xs text-fg-dim">
                    {t('students.detail.workout.startedOn', { date: formatDate(item.startDate) })}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                      item.assignedByStaffId
                        ? 'border-action-accent-soft bg-action-accent-soft text-action-accent'
                        : 'border-status-warning-border bg-status-warning-bg text-status-warning-fg'
                    }`}
                  >
                    {item.assignedByStaffId
                      ? t('students.detail.plan.ptAssigned')
                      : t('students.detail.plan.personal')}
                  </span>
                  <StatusBadge status={item.status} />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
