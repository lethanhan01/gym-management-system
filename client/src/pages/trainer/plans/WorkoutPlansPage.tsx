import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/actions'
import { FilterDropdown, SearchToolbar, Select } from '@/components/ui/forms'
import { Box, Flex, Page, PageEmptyState, PageErrorState, PageHeader, PageSkeleton } from '@/components/ui/layout'
import { ConfirmDialog } from '@/components/ui/overlay'
import { WorkoutPlanCard } from './list/WorkoutPlanCard'
import { CreatePlanModal } from './list/CreatePlanModal'
import { AssignStudentModal } from './list/AssignStudentModal'
import { useWorkoutPlans } from './list/useWorkoutPlans'

export default function WorkoutPlansPage() {
  const {
    t,
    plans,
    loading,
    error,
    reload,
    students,
    search,
    setSearch,
    status,
    setStatus,
    filterOpen,
    setFilterOpen,
    draftStatus,
    setDraftStatus,
    createOpen,
    setCreateOpen,
    name,
    setName,
    description,
    setDescription,
    assignPlan,
    setAssignPlan,
    memberId,
    setMemberId,
    startDate,
    setStartDate,
    assignNotes,
    setAssignNotes,
    action,
    setAction,
    submitting,
    expandedPlan,
    planAssignments,
    loadingExpand,
    unassignTarget,
    setUnassignTarget,
    confirmingUnassign,
    createPlan,
    activate,
    confirmAction,
    assign,
    toggleExpand,
    confirmUnassign,
  } = useWorkoutPlans()

  const activeCount = status ? 1 : 0

  return (
    <Page>
      <PageHeader
        eyebrow={t('plans.workout.eyebrow')}
        title={t('plans.workout.title')}
        description={t('plans.workout.description')}
        actions={
          <Button variant="primary" onClick={() => setCreateOpen(true)}>
            <Plus size={16} /> {t('plans.workout.createPlan')}
          </Button>
        }
      />
      <SearchToolbar
        value={search}
        onChange={setSearch}
        placeholder={t('plans.workout.searchPlaceholder')}
        layout="row"
        filters={
          <FilterDropdown
            open={filterOpen}
            onOpenChange={(open) => {
              if (open) {
                setDraftStatus(status)
                setFilterOpen(true)
              } else {
                setFilterOpen(false)
              }
            }}
            activeCount={activeCount}
            onApply={() => {
              setStatus(draftStatus)
              setFilterOpen(false)
            }}
            title={t('plans.workout.filterTitle', 'Bộ lọc')}
          >
            <Box>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-fg-secondary">
                {t('plans.workout.fieldStatus', 'Trạng thái')}
              </p>
              <Select
                aria-label={t('plans.workout.fieldStatus', 'Trạng thái')}
                value={draftStatus}
                onValueChange={setDraftStatus}
                options={[
                  { value: '', label: t('plans.workout.allStatuses') },
                  { value: 'active', label: t('plans.workout.statusActive') },
                  { value: 'archived', label: t('plans.workout.statusArchived') },
                ]}
              />
            </Box>
          </FilterDropdown>
        }
      />

      {error && <PageErrorState message={error} onRetry={reload} />}

      {loading ? (
        <PageSkeleton rows={5} />
      ) : plans.length === 0 ? (
        <PageEmptyState
          title={t('plans.workout.noPlan')}
          description={t('plans.workout.noPlanDesc')}
          action={
            <Button variant="primary" onClick={() => setCreateOpen(true)}>
              {t('plans.workout.createPlan')}
            </Button>
          }
        />
      ) : (
        <Flex direction="column" gap={4}>
          {plans.map((plan) => (
            <WorkoutPlanCard
              key={plan.planId}
              plan={plan}
              isExpanded={expandedPlan === plan.planId}
              assignments={planAssignments[plan.planId] ?? []}
              isLoadingExpand={loadingExpand === plan.planId}
              onToggleExpand={toggleExpand}
              onOpenAssign={(p) => {
                setMemberId('')
                setAssignNotes('')
                setAssignPlan(p)
              }}
              onActivate={activate}
              onOpenAction={setAction}
              onUnassignTarget={setUnassignTarget}
            />
          ))}
        </Flex>
      )}

      {/* Create plan modal */}
      <CreatePlanModal
        open={createOpen}
        name={name}
        setName={setName}
        description={description}
        setDescription={setDescription}
        submitting={submitting}
        onClose={() => setCreateOpen(false)}
        onSubmit={createPlan}
      />

      {/* Assign student modal */}
      <AssignStudentModal
        assignPlan={assignPlan}
        memberId={memberId}
        setMemberId={setMemberId}
        startDate={startDate}
        setStartDate={setStartDate}
        assignNotes={assignNotes}
        setAssignNotes={setAssignNotes}
        students={students}
        submitting={submitting}
        onClose={() => setAssignPlan(null)}
        onSubmit={assign}
      />

      {/* Archive / delete confirm dialog */}
      {action && (
        <ConfirmDialog
          open={Boolean(action)}
          title={
            action.type === 'delete'
              ? t('plans.workout.deleteModal.title')
              : t('plans.workout.archiveModal.title')
          }
          variant={action.type === 'delete' ? 'danger' : 'primary'}
          loading={submitting}
          onClose={() => setAction(null)}
          onConfirm={confirmAction}
          description={
            action.type === 'delete'
              ? t('plans.workout.deleteModal.confirm')
              : t('plans.workout.archiveModal.confirm')
          }
          confirmLabel={
            action.type === 'delete'
              ? t('plans.workout.actions.delete')
              : t('plans.workout.actions.archive')
          }
        />
      )}

      {/* Unassign confirm dialog */}
      {unassignTarget && (
        <ConfirmDialog
          open={Boolean(unassignTarget)}
          title={t('plans.workout.unassignModal.title')}
          variant="danger"
          loading={confirmingUnassign}
          onClose={() => setUnassignTarget(null)}
          onConfirm={confirmUnassign}
          description={t('plans.workout.unassignModal.confirm', {
            name: unassignTarget.memberName ?? '',
          })}
          confirmLabel={t('plans.workout.assignments.unassign')}
        />
      )}
    </Page>
  )
}
