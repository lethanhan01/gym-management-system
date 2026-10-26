import { Calendar as CalendarIcon, Dumbbell } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Badge, Card } from '@/components/ui/data-display'
import { Skeleton } from '@/components/ui/feedback'
import { FormField, Select } from '@/components/ui/forms'
import type { WorkoutAssignmentSummary, WorkoutPlan, WorkoutPlanDay } from '@/services/workout.service'

export type PlanDayOption = Pick<
  WorkoutPlanDay,
  'planDayId' | 'dayNumber' | 'weekNumber' | 'dayOfWeek' | 'name'
>

export interface CreateSessionPlanSectionProps {
  editing: boolean
  linkedPlanName: string | null
  linkedPlanDayName: string | null
  memberId: string
  activeAssignment: WorkoutAssignmentSummary | null
  assignmentLoading: boolean
  assignmentError: string | null
  selectedPlanId: string
  setSelectedPlanId: (id: string) => void
  plans: WorkoutPlan[]
  selectedPlanDayId: string
  setSelectedPlanDayId: (id: string) => void
  planDayOptions: PlanDayOption[]
  formatPlanDayOption: (day: PlanDayOption) => string
}

export function CreateSessionPlanSection({
  editing,
  linkedPlanName,
  linkedPlanDayName,
  memberId,
  activeAssignment,
  assignmentLoading,
  assignmentError,
  selectedPlanId,
  setSelectedPlanId,
  plans,
  selectedPlanDayId,
  setSelectedPlanDayId,
  planDayOptions,
  formatPlanDayOption,
}: Readonly<CreateSessionPlanSectionProps>) {
  const { t } = useTranslation(['trainer', 'common'])
  if (editing) {
    return (
      <div className="grid gap-4 md:grid-cols-2">
        <FormField label={t('sessions.create.fieldWorkoutPlan')}>
          <div className="flex items-center gap-2.5 rounded-xl border border-line-subtle bg-surface-sunken px-4 py-3 text-sm text-fg-primary">
            <Dumbbell size={16} className="text-action-accent shrink-0" />
            <span className="truncate">{linkedPlanName ?? t('sessions.create.notLinked')}</span>
          </div>
        </FormField>
        <FormField label={t('sessions.create.fieldPlanDay')}>
          <div className="flex items-center gap-2.5 rounded-xl border border-line-subtle bg-surface-sunken px-4 py-3 text-sm text-fg-primary">
            <CalendarIcon size={16} className="text-action-accent shrink-0" />
            <span className="truncate">{linkedPlanDayName ?? t('sessions.create.noPlanDay')}</span>
          </div>
        </FormField>
      </div>
    )
  }

  if (!memberId) {
    return null
  }

  return (
    <div className="space-y-4 rounded-xl border border-line-subtle bg-surface-sunken p-4">
      <FormField
        label={t('sessions.create.fieldWorkoutPlan')}
        required={!activeAssignment?.plan}
        error={assignmentError ?? undefined}
      >
        {assignmentLoading && <Skeleton className="h-11 w-full rounded-xl" />}
        {!assignmentLoading && activeAssignment?.plan && (
          <Card
            variant="glass"
            padding="sm"
            className="border-line-accent-subtle bg-action-accent/5"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1 min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <Dumbbell size={16} className="text-action-accent shrink-0" />
                  <p className="text-sm font-semibold text-fg-primary truncate">
                    {activeAssignment.plan.name}
                  </p>
                </div>
                {activeAssignment.plan.description && (
                  <p className="text-xs text-fg-secondary line-clamp-2">
                    {activeAssignment.plan.description}
                  </p>
                )}
              </div>
              <Badge tone="accent" size="sm" className="shrink-0">
                {t('sessions.create.assignedPlanBadge')}
              </Badge>
            </div>
          </Card>
        )}
        {!assignmentLoading && !activeAssignment?.plan && (
          <>
            <Select
              aria-label={t('sessions.create.fieldWorkoutPlan')}
              value={selectedPlanId}
              onValueChange={setSelectedPlanId}
              required
              options={[
                { value: '', label: t('sessions.create.selectPlan') },
                ...plans.map((plan) => ({
                  value: plan.planId,
                  label: plan.name,
                })),
              ]}
            />
            {plans.length === 0 && (
              <p className="text-xs text-fg-secondary mt-1">
                {t('sessions.create.noActivePlan')}
              </p>
            )}
          </>
        )}
      </FormField>

      <FormField
        label={t('sessions.create.fieldPlanDay')}
        required
      >
        {assignmentLoading ? (
          <Skeleton className="h-11 w-full rounded-xl" />
        ) : (
          <Select
            aria-label={t('sessions.create.fieldPlanDay')}
            value={selectedPlanDayId}
            onValueChange={setSelectedPlanDayId}
            disabled={planDayOptions.length === 0}
            required
            options={[
              {
                value: '',
                label:
                  planDayOptions.length > 0
                    ? t('sessions.create.selectPlanDay')
                    : t('sessions.create.selectPlanFirst'),
              },
              ...planDayOptions.map((day) => ({
                value: day.planDayId,
                label: formatPlanDayOption(day),
              })),
            ]}
          />
        )}
      </FormField>
    </div>
  )
}
