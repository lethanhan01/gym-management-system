import { ArrowLeft, Lock, Plus } from 'lucide-react'
import { Button } from '@/components/ui/actions'
import { Box, HStack, Page, PageErrorState, PageHeader, PageSkeleton, VStack } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'
import { AddDayForm } from './plan-builder-forms'
import { DayCard } from './plan-builder-days'
import { DayFloatingBar } from './plan-builder-floating-bar'
import { PlanBuilderNameView } from './plan-builder-name-view'
import { useMemberPlanBuilder } from './plan-builder-hooks'

export default function MemberPlanBuilderPage() {
  const {
    phase,
    plan,
    loadingPlan,
    readonly,
    error,
    submitting,
    suggestedPlans,
    loadingSuggested,
    name,
    setName,
    description,
    setDescription,
    startDate,
    setStartDate,
    addingDay,
    setAddingDay,
    addingExerciseTo,
    setAddingExerciseTo,
    deleteDay,
    setDeleteDay,
    activateConfirm,
    setActivateConfirm,
    hasActivePtPlan,
    pendingSuggestedPlan,
    setPendingSuggestedPlan,
    existingSelfPlan,
    createPlan,
    addDay,
    addExercise,
    removeDay,
    removeExercise,
    activate,
    applySuggestedPlan,
    handleUseSuggestedPlan,
    exerciseCount,
    sortedDays,
    canActivate,
    isEditMode,
    navigate,
    t,
  } = useMemberPlanBuilder()

  if (isEditMode && loadingPlan) {
    return (
      <Page>
        <PageHeader eyebrow={t('workout.planBuilder.builderEyebrow')} title={t('workout.planBuilder.editTitle')} />
        <PageSkeleton rows={5} />
      </Page>
    )
  }
  if (isEditMode && !plan) {
    return (
      <Page>
        <PageHeader
          eyebrow={t('workout.planBuilder.builderEyebrow')}
          title={t('workout.planBuilder.editTitle')}
          actions={
            <Button
              variant="outline-white"
              size="sm"
              onClick={() => navigate('/member/workout/plan')}
              leftIcon={<ArrowLeft size={15} />}
            >
              {t('workout.planBuilder.buttonBack')}
            </Button>
          }
        />
        <PageErrorState message={error ?? t('workout.planBuilder.notFound')} />
      </Page>
    )
  }

  if (phase === 'name') {
    return (
      <PlanBuilderNameView
        name={name}
        description={description}
        startDate={startDate}
        submitting={submitting}
        loadingSuggested={loadingSuggested}
        suggestedPlans={suggestedPlans}
        pendingSuggestedPlan={pendingSuggestedPlan}
        existingSelfPlanName={existingSelfPlan?.name ?? ''}
        onNameChange={setName}
        onDescriptionChange={setDescription}
        onStartDateChange={setStartDate}
        onBack={() => navigate('/member/workout/plan')}
        onSubmitCreate={(e) => void createPlan(e)}
        onUseSuggestedPlan={handleUseSuggestedPlan}
        onCancelPendingSuggestedPlan={() => setPendingSuggestedPlan(null)}
        onConfirmPendingSuggestedPlan={(p) => void applySuggestedPlan(p)}
      />
    )
  }

  return (
    <Page>
      <PageHeader
        eyebrow={t('workout.planBuilder.builderEyebrow')}
        title={plan?.name ?? t('workout.session.defaultPlanName')}
        description={
          readonly
            ? t('workout.planBuilder.builderDescReadonly')
            : isEditMode
              ? t('workout.planBuilder.builderDescEdit')
              : t('workout.planBuilder.builderDescBuild')
        }
        actions={
          <Button
            variant="outline-white"
            size="sm"
            onClick={() => navigate('/member/workout/plan')}
            leftIcon={<ArrowLeft size={15} />}
          >
            {isEditMode ? t('workout.planBuilder.buttonBack') : t('workout.planBuilder.buttonCancel')}
          </Button>
        }
      />

      {error && <PageErrorState message={error} />}

      {readonly && (
        <HStack gap={3} className="rounded-2xl border border-status-warning-border bg-status-warning-subtle p-4 text-sm text-status-warning-fg">
          <Lock size={18} className="shrink-0" />
          <Text size="sm">{t('workout.planBuilder.readonlyBanner')}</Text>
        </HStack>
      )}

      <HStack gap={6} className="rounded-2xl border border-action-accent/10 bg-bg-surface px-5 py-3.5 text-sm">
        <Text size="sm" tone="muted">
          <Text as="span" weight="semibold" tone="default">{plan?.days?.length ?? 0}</Text> {t('workout.planBuilder.unitDays')}
        </Text>
        <Text size="sm" tone="muted">
          <Text as="span" weight="semibold" tone="default">{exerciseCount}</Text> {t('workout.planBuilder.unitExercises')}
        </Text>
      </HStack>

      <VStack gap={3}>
        {sortedDays.map((day) => (
          <DayCard
            key={day.planDayId}
            day={day}
            readonly={readonly}
            submitting={submitting}
            deleteDay={deleteDay}
            addingExercise={addingExerciseTo?.planDayId === day.planDayId}
            onDeleteConfirm={removeDay}
            onCancelDelete={() => setDeleteDay(null)}
            onRequestDelete={setDeleteDay}
            onRemoveExercise={removeExercise}
            onRequestAddExercise={setAddingExerciseTo}
            onCancelAddExercise={() => setAddingExerciseTo(null)}
            onSubmitAddExercise={addExercise}
          />
        ))}

        {readonly ? (
          sortedDays.length === 0 && (
            <Text size="sm" tone="muted" className="text-center">{t('workout.planBuilder.noDays')}</Text>
          )
        ) : addingDay ? (
          <AddDayForm
            submitting={submitting}
            onCancel={() => setAddingDay(false)}
            onSubmit={addDay}
          />
        ) : (
          <Button
            variant="secondary"
            fullWidth
            onClick={() => setAddingDay(true)}
            leftIcon={<Plus size={16} />}
          >
            {t('workout.planBuilder.buttonAddDay')}
          </Button>
        )}
      </VStack>

      <DayFloatingBar
        dayCount={plan?.days?.length ?? 0}
        exerciseCount={exerciseCount}
        canActivate={canActivate}
        readonly={readonly}
        activateConfirm={activateConfirm}
        existingSelfPlanName={existingSelfPlan?.name}
        hasActivePtPlan={hasActivePtPlan}
        submitting={submitting}
        onBack={() => navigate('/member/workout/plan')}
        onSaveToList={() => navigate('/member/workout/plan')}
        onRequestActivate={() => setActivateConfirm(true)}
        onCancelActivate={() => setActivateConfirm(false)}
        onConfirmActivate={() => void activate()}
      />

      <Box className="h-[calc(var(--bottom-nav-height)+var(--bottom-nav-center-action-clearance)+env(safe-area-inset-bottom,0px)+18rem)] md:h-20" />
    </Page>
  )
}
