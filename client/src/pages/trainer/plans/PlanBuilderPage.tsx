import { Button, ButtonLink } from '@/components/ui/actions'
import { StatusBadge } from '@/components/ui/data-display'
import { Flex, Page, PageErrorState, PageHeader, PageSkeleton } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'
import { Archive, ArrowLeft, Lock, Zap } from 'lucide-react'
import { PlanMetadataForm } from './builder/PlanMetadataForm'
import { PlanWeeksList } from './builder/PlanWeeksList'
import { DayModal } from './builder/DayModal'
import { ExerciseModal } from './builder/ExerciseModal'
import { DeleteTargetModal } from './builder/DeleteTargetModal'
import { usePlanBuilder } from './builder/usePlanBuilder'

export default function TrainerPlanBuilderPage() {
  const {
    t,
    plan,
    selectedExercise,
    setSelectedExercise,
    loading,
    error,
    readonly,
    submitting,
    exerciseCount,
    groupedWeeks,
    DAY_LABELS,
    load,
    saveMetadata,
    dayOpen,
    setDayOpen,
    editingDay,
    weekNumber,
    setWeekNumber,
    dayOfWeek,
    setDayOfWeek,
    dayNumber,
    setDayNumber,
    dayName,
    setDayName,
    dayNotes,
    setDayNotes,
    dayNameInputRef,
    openCreateDay,
    openEditDay,
    saveDay,
    exerciseDay,
    setExerciseDay,
    targetSets,
    setTargetSets,
    targetReps,
    setTargetReps,
    targetDuration,
    setTargetDuration,
    targetWeight,
    setTargetWeight,
    restSeconds,
    setRestSeconds,
    exerciseNotes,
    setExerciseNotes,
    editingPlanExercise,
    setEditingPlanExercise,
    openAddExercise,
    openEditExercise,
    addExercise,
    updateExerciseTarget,
    deleteTarget,
    setDeleteTarget,
    requestDeleteDay,
    requestDeleteExercise,
    confirmDelete,
    changeStatus,
  } = usePlanBuilder()

  if (loading) {
    return (
      <Page>
        <PageSkeleton rows={7} />
      </Page>
    )
  }

  if (error && !plan) {
    return (
      <Page>
        <PageErrorState message={error} onRetry={load} />
      </Page>
    )
  }

  if (!plan) return null

  return (
    <Page>
      <PageHeader
        eyebrow={t('plans.builder.eyebrow')}
        title={plan.name}
        description={
          readonly
            ? t('plans.builder.descriptionReadonly')
            : t('plans.builder.descriptionEdit')
        }
        actions={
          <>
            <ButtonLink
              variant="outline-white"
              to="/trainer/plans"
            >
              <ArrowLeft size={16} /> {t('plans.builder.backToList')}
            </ButtonLink>
            {plan.status === 'draft' && !readonly && (
              <Button
                variant="primary"
                disabled={submitting}
                onClick={() => changeStatus('active')}
              >
                <Zap size={16} /> {t('plans.builder.activate')}
              </Button>
            )}
            {plan.status !== 'archived' && !readonly && (
              <Button
                variant="outline-white"
                disabled={submitting}
                onClick={() => changeStatus('archived')}
              >
                <Archive size={16} /> {t('plans.builder.archive')}
              </Button>
            )}
          </>
        }
      />

      <Flex align="center" gap={3}>
        <StatusBadge status={plan.status} />
        <Text className="text-sm text-fg-dim">
          {t('plans.builder.weekSummary', {
            weeks: groupedWeeks.length,
            days: plan.days?.length ?? 0,
            exercises: exerciseCount,
          })}
        </Text>
      </Flex>

      {readonly && (
        <aside className="flex items-center gap-3 rounded-2xl border border-status-warning-border bg-status-warning-bg p-4 text-sm text-status-warning-fg">
          <Lock size={18} /> {t('plans.builder.readonlyBanner')}
        </aside>
      )}

      <PlanMetadataForm
        key={`${plan.name}-${plan.description}`}
        name={plan.name}
        description={plan.description ?? ''}
        readonly={readonly}
        submitting={submitting}
        onSave={saveMetadata}
      />

      <PlanWeeksList
        days={plan.days ?? []}
        groupedWeeks={groupedWeeks}
        dayLabels={DAY_LABELS}
        readonly={readonly}
        onOpenCreateDay={openCreateDay}
        onEditDay={openEditDay}
        onDeleteDay={requestDeleteDay}
        onAddExercise={openAddExercise}
        onEditExercise={openEditExercise}
        onDeleteExercise={requestDeleteExercise}
      />

      <DayModal
        open={dayOpen}
        editingDay={editingDay}
        weekNumber={weekNumber}
        setWeekNumber={setWeekNumber}
        dayOfWeek={dayOfWeek}
        setDayOfWeek={setDayOfWeek}
        dayNumber={dayNumber}
        setDayNumber={setDayNumber}
        dayName={dayName}
        setDayName={setDayName}
        dayNotes={dayNotes}
        setDayNotes={setDayNotes}
        dayLabels={DAY_LABELS}
        submitting={submitting}
        dayNameInputRef={dayNameInputRef}
        onClose={() => setDayOpen(false)}
        onSubmit={saveDay}
      />

      <ExerciseModal
        exerciseDay={exerciseDay}
        selectedExercise={selectedExercise}
        setSelectedExercise={setSelectedExercise}
        targetSets={targetSets}
        setTargetSets={setTargetSets}
        targetReps={targetReps}
        setTargetReps={setTargetReps}
        targetDuration={targetDuration}
        setTargetDuration={setTargetDuration}
        targetWeight={targetWeight}
        setTargetWeight={setTargetWeight}
        restSeconds={restSeconds}
        setRestSeconds={setRestSeconds}
        exerciseNotes={exerciseNotes}
        setExerciseNotes={setExerciseNotes}
        editingPlanExercise={editingPlanExercise}
        setEditingPlanExercise={setEditingPlanExercise}
        submitting={submitting}
        onCloseAddModal={() => setExerciseDay(null)}
        onAddExercise={addExercise}
        onCloseEditModal={() => setEditingPlanExercise(null)}
        onUpdateExercise={updateExerciseTarget}
      />

      <DeleteTargetModal
        deleteTarget={deleteTarget}
        submitting={submitting}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />

      <footer className="text-right">
        <ButtonLink variant="link" tone="accent" to="/trainer/exercises">
          {t('plans.builder.openExerciseLib')}
        </ButtonLink>
      </footer>
    </Page>
  )
}
