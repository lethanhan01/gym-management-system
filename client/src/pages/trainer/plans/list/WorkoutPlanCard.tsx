import { useTranslation } from 'react-i18next'
import {
  Archive,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  Pencil,
  Send,
  Trash2,
  UserMinus,
  Zap,
} from 'lucide-react'
import { formatDate } from '@/utils/date'
import { Button, ButtonLink } from '@/components/ui/actions'
import { Card, StatusBadge } from '@/components/ui/data-display'
import { Box, Flex, Grid } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'
import type { PlanAssignment, WorkoutPlan } from '@/types/workout'

function Metric({ value, label }: Readonly<{ value: string | number; label: string }>) {
  return (
    <Box className="min-w-0">
      <p className="truncate text-sm font-semibold text-fg-primary">{value}</p>
      <p className="mt-1 text-xs text-fg-dim">{label}</p>
    </Box>
  )
}

interface WorkoutPlanCardProps {
  plan: WorkoutPlan
  isExpanded: boolean
  assignments: PlanAssignment[]
  isLoadingExpand: boolean
  onToggleExpand: (planId: string) => void
  onOpenAssign: (plan: WorkoutPlan) => void
  onActivate: (plan: WorkoutPlan) => void
  onOpenAction: (action: { type: 'archive' | 'delete'; plan: WorkoutPlan }) => void
  onUnassignTarget: (assignment: PlanAssignment) => void
}

export function WorkoutPlanCard({
  plan,
  isExpanded,
  assignments,
  isLoadingExpand,
  onToggleExpand,
  onOpenAssign,
  onActivate,
  onOpenAction,
  onUnassignTarget,
}: Readonly<WorkoutPlanCardProps>) {
  const { t } = useTranslation('trainer')
  const exerciseCount =
    plan.days?.reduce((sum, day) => sum + (day.exercises?.length ?? 0), 0) ?? 0
  const expandIcon = isExpanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />

  return (
    <Card variant="compact" className="p-4 sm:p-6">
      <header className="flex flex-col items-start gap-3 sm:flex-row sm:justify-between sm:gap-4">
        <Box className="min-w-0">
          <h2 className="break-words text-lg font-bold text-fg-primary">{plan.name}</h2>
          <p className="mt-2 text-sm leading-6 text-fg-secondary">
            {plan.description ?? t('plans.workout.noDescription')}
          </p>
        </Box>
        <Box className="shrink-0">
          <StatusBadge status={plan.status} />
        </Box>
      </header>

      <Grid
        cols={2}
        mdCols={4}
        className="mt-5 gap-2 rounded-xl border border-line-subtle bg-surface-sunken p-3 text-center sm:gap-3 sm:p-4"
      >
        <Metric value={plan.days?.length ?? 0} label={t('plans.workout.metrics.days')} />
        <Metric value={exerciseCount} label={t('plans.workout.metrics.exercises')} />
        <Metric value={plan._count?.assignments ?? 0} label={t('plans.workout.metrics.students')} />
        <Metric value={formatDate(plan.createdAt)} label={t('plans.workout.metrics.createdAt')} />
      </Grid>

      <Box className="mt-5 grid grid-cols-[minmax(0,1fr)_auto] gap-2 sm:flex sm:flex-wrap sm:items-center sm:justify-between">
        <Box className="contents sm:flex sm:items-center sm:gap-2">
          {plan.status === 'active' && (
            <Button
              variant="primary"
              className="w-full sm:w-auto"
              onClick={() => onOpenAssign(plan)}
            >
              <Send size={15} /> {t('plans.workout.actions.assignStudent')}
            </Button>
          )}
          <Button
            variant="outline-white"
            size="compact"
            onClick={() => onToggleExpand(plan.planId)}
            disabled={isLoadingExpand}
            aria-label={
              isExpanded
                ? t('plans.workout.actions.collapseStudents')
                : t('plans.workout.actions.expandStudents')
            }
            data-no-sweep
          >
            {isLoadingExpand ? (
              <Text
                as="span"
                aria-hidden="true"
                className="inline-block h-4 w-4 animate-spin rounded-full border border-fg-muted/30 border-t-fg-primary"
              />
            ) : (
              expandIcon
            )}
          </Button>
        </Box>

        <Box className="col-span-2 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
          <ButtonLink
            variant="outline-white"
            size="compact"
            className="w-full sm:w-auto"
            to={`/trainer/plans/${plan.planId}/builder`}
          >
            {plan.status === 'archived' ? (
              <ClipboardList size={15} />
            ) : (
              <Pencil size={15} />
            )}
            {plan.status === 'archived'
              ? t('plans.workout.actions.view')
              : t('plans.workout.actions.builder')}
          </ButtonLink>
          {plan.status === 'draft' && (
            <Button
              variant="primary"
              size="compact"
              className="w-full sm:w-auto"
              onClick={() => onActivate(plan)}
            >
              <Zap size={15} /> {t('plans.workout.actions.activate')}
            </Button>
          )}
          {plan.status !== 'archived' && (
            <Button
              variant="outline-white"
              size="compact"
              className="w-full sm:w-auto"
              onClick={() => onOpenAction({ type: 'archive', plan })}
            >
              <Archive size={15} /> {t('plans.workout.actions.archive')}
            </Button>
          )}
          <Button
            variant="danger"
            size="compact"
            className="col-span-2 w-full sm:col-auto sm:w-auto"
            onClick={() => onOpenAction({ type: 'delete', plan })}
          >
            <Trash2 size={15} /> {t('plans.workout.actions.delete')}
          </Button>
        </Box>
      </Box>

      {isExpanded && (
        <section className="mt-4 border-t border-line-subtle pt-4">
          {assignments.length === 0 ? (
            <p className="py-3 text-center text-sm text-fg-dim">
              {t('plans.workout.assignments.noStudents')}
            </p>
          ) : (
            <Box className="space-y-2">
              {assignments.map((a) => (
                <article
                  key={a.assignmentId}
                  className="flex flex-col gap-3 rounded-xl border border-line-subtle bg-surface-sunken px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                >
                  <Box className="min-w-0 w-full flex-1">
                    <Flex align="center" gap={2} className="min-w-0">
                      <Text className="min-w-0 truncate font-semibold text-fg-primary">
                        {a.memberName}
                      </Text>
                      <Box className="shrink-0">
                        <StatusBadge status={a.status} />
                      </Box>
                    </Flex>
                    <p className="mt-0.5 text-xs text-fg-muted">
                      {t('plans.workout.assignments.startedOn', {
                        date: formatDate(a.startDate),
                      })}
                      {a.notes ? ` · ${a.notes}` : ''}
                    </p>
                  </Box>
                  <Box className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:shrink-0 sm:items-center">
                    <ButtonLink
                      variant="outline-white"
                      size="compact"
                      to={`/trainer/students/${a.memberId}`}
                      className={`w-full justify-center sm:hidden${a.status !== 'active' ? ' col-span-2' : ''}`}
                    >
                      {t('plans.workout.assignments.viewStudent')}
                    </ButtonLink>
                    <ButtonLink
                      variant="text-accent"
                      size="compact"
                      to={`/trainer/students/${a.memberId}`}
                      className="hidden sm:inline-flex"
                    >
                      {t('plans.workout.assignments.viewStudent')}
                    </ButtonLink>
                    {a.status === 'active' && (
                      <Button
                        variant="danger"
                        size="compact"
                        onClick={() => onUnassignTarget(a)}
                      >
                        <UserMinus size={12} /> {t('plans.workout.assignments.unassign')}
                      </Button>
                    )}
                  </Box>
                </article>
              ))}
            </Box>
          )}
        </section>
      )}
    </Card>
  )
}
