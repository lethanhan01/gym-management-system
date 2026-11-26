import { useTranslation } from 'react-i18next'
import { ClipboardList } from 'lucide-react'
import { Button } from '@/components/ui/actions'
import { StatusBadge } from '@/components/ui/data-display'
import { ProgressBar } from '@/components/ui/feedback'
import { Box, Flex, Grid, PageEmptyState } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'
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
    <Box className="space-y-5">
      <Flex justify="end">
        <Button variant="primary" onClick={onOpenAssign}>
          <ClipboardList size={16} /> {t('students.detail.workout.assignNew')}
        </Button>
      </Flex>
      {!activePlan ? (
        <PageEmptyState
          title={t('students.detail.workout.noActivePlan')}
          description={t('students.detail.workout.noActivePlanDesc')}
        />
      ) : (
        <section className="rounded-2xl border border-border-default bg-surface-card p-6">
          <Flex as="header" wrap="wrap" align="start" justify="between" gap={4}>
            <Box>
              <h2 className="text-xl font-bold text-fg-primary">{activePlan.name}</h2>
              <p className="mt-2 text-sm text-fg-secondary">
                {activePlan.description ?? t('students.detail.plan.noDescription')}
              </p>
            </Box>
            <Flex align="center" gap={3}>
              {activeAssignments[0] && (
                <Text
                  as="span"
                  className={`rounded-full border px-3 py-1 text-xs font-medium ${
                    activeAssignments[0].assignedByStaffId
                      ? 'border-action-accent-soft bg-action-accent-soft text-action-accent'
                      : 'border-status-warning-border bg-status-warning-bg text-status-warning-fg'
                  }`}
                >
                  {activeAssignments[0].assignedByStaffId
                    ? t('students.detail.plan.ptAssigned')
                    : t('students.detail.plan.personal')}
                </Text>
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
            </Flex>
          </Flex>

          {activeAssignments[0]?.progress && (
            <Box className="mt-5 rounded-2xl border border-line-subtle bg-surface-sunken p-4">
              <ProgressBar
                value={activeAssignments[0].progress.percentage}
                label={t('students.detail.workout.progressTitle')}
                showValue
                tone="accent"
                size="md"
              />
              <Grid cols={3} gap={2} className="mt-3 text-center text-xs">
                <Box className="rounded-lg border border-line-subtle/50 bg-surface-sunken p-2">
                  <p className="text-[11px] text-fg-dim">Sets</p>
                  <p className="mt-0.5 font-bold text-fg-primary">
                    {t('students.detail.workout.progressSets', {
                      completed: activeAssignments[0].progress.completedSets,
                      total: activeAssignments[0].progress.totalTargetSets,
                    })}
                  </p>
                </Box>
                <Box className="rounded-lg border border-line-subtle/50 bg-surface-sunken p-2">
                  <p className="text-[11px] text-fg-dim">Days</p>
                  <p className="mt-0.5 font-bold text-fg-primary">
                    {t('students.detail.workout.progressDays', {
                      completed: activeAssignments[0].progress.completedDays,
                      total: activeAssignments[0].progress.totalDays,
                    })}
                  </p>
                </Box>
                <Box className="rounded-lg border border-line-subtle/50 bg-surface-sunken p-2">
                  <p className="text-[11px] text-fg-dim">Sessions</p>
                  <p className="mt-0.5 font-bold text-fg-primary">
                    {t('students.detail.workout.progressSessions', {
                      count: activeAssignments[0].progress.totalSessionsLogged,
                    })}
                  </p>
                </Box>
              </Grid>
            </Box>
          )}

          <Grid lgCols={2} gap={4} className="mt-6">
            {activePlan.days?.map((day) => (
              <article
                key={day.planDayId}
                className="rounded-2xl border border-line-subtle bg-surface-sunken p-4"
              >
                <h3 className="font-semibold text-fg-primary">
                  {day.dayNumber}. {day.name}
                </h3>
                <ul className="mt-3 space-y-2">
                  {day.exercises?.map((item) => (
                    <li
                      key={item.planExerciseId}
                      className="rounded-xl border border-line-subtle/40 bg-surface-sunken p-3 text-sm"
                    >
                      <p className="font-medium text-fg-primary">
                        {item.exercise?.name ?? t('plans.builder.editExerciseModal.defaultName')}
                      </p>
                      <p className="mt-1 text-xs text-fg-dim">
                        {item.targetSets} sets ·{' '}
                        {item.targetReps
                          ? `${item.targetReps} reps`
                          : `${item.targetDurationSec ?? 0}s`}
                        {item.targetWeightKg ? ` · ${Number(item.targetWeightKg)}kg` : ''}
                      </p>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </Grid>
        </section>
      )}
      {assignmentHistory.length > 0 && (
        <section className="rounded-2xl border border-border-default bg-surface-card p-6">
          <h2 className="mb-4 text-lg font-bold text-fg-primary">{t('students.detail.workout.historyTitle')}</h2>
          <ul className="space-y-3">
            {assignmentHistory.map((item) => (
              <li
                key={item.assignmentId}
                className="flex items-center justify-between gap-4 rounded-xl border border-line-subtle p-3"
              >
                <Box>
                  <p className="text-sm font-medium text-fg-primary">
                    {item.plan?.name ?? t('students.detail.plan.notFound')}
                  </p>
                  <p className="text-xs text-fg-dim">
                    {t('students.detail.workout.startedOn', { date: formatDate(item.startDate) })}
                  </p>
                </Box>
                <Flex align="center" gap={3}>
                  <Text
                    as="span"
                    className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                      item.assignedByStaffId
                        ? 'border-action-accent-soft bg-action-accent-soft text-action-accent'
                        : 'border-status-warning-border bg-status-warning-bg text-status-warning-fg'
                    }`}
                  >
                    {item.assignedByStaffId
                      ? t('students.detail.plan.ptAssigned')
                      : t('students.detail.plan.personal')}
                  </Text>
                  <StatusBadge status={item.status} />
                </Flex>
              </li>
            ))}
          </ul>
        </section>
      )}
    </Box>
  )
}
