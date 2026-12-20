import { useNavigate } from 'react-router-dom'
import { ClipboardList, Dumbbell, List } from 'lucide-react'
import { Button } from '@/components/ui/actions'
import { Box, Grid, HStack, Page, PageEmptyState, PageErrorState, PageHeader, PageSkeleton, VStack } from '@/components/ui/layout'
import { Heading, Text } from '@/components/ui/typography'
import { PlanCard } from './plan/PlanCard'
import { SavedPlanCard } from './plan/SavedPlanCard'
import { useMyPlan } from './plan/useMyPlan'

export default function MyPlanPage() {
  const navigate = useNavigate()
  const {
    t,
    loading,
    error,
    load,
    ptPlans,
    selfPlans,
    savedPlans,
    fullPlans,
    hasPtPlan,
    applyingPlan,
    handleApplySavedPlan,
    hasAnything,
  } = useMyPlan()

  if (loading)
    return (
      <Page>
        <PageHeader eyebrow={t('workout.myPlan.eyebrow')} title={t('workout.myPlan.pageTitle')} />
        <PageSkeleton rows={6} />
      </Page>
    )

  if (error)
    return (
      <Page>
        <PageHeader eyebrow={t('workout.myPlan.eyebrow')} title={t('workout.myPlan.pageTitle')} />
        <PageErrorState message={error} onRetry={load} />
      </Page>
    )

  return (
    <Page>
      <PageHeader
        eyebrow={t('workout.myPlan.eyebrow')}
        title={t('workout.myPlan.pageTitle')}
        description={t('workout.myPlan.description')}
        actions={
          <Button
            variant="primary"
            leftIcon={<Dumbbell size={15} />}
            onClick={() => navigate('/member/workout/builder')}
          >
            {t('workout.myPlan.buttonCreateNew')}
          </Button>
        }
      />

      {!hasAnything ? (
        <PageEmptyState
          title={t('workout.myPlan.emptyTitle')}
          description={t('workout.myPlan.emptyDescription')}
          action={
            <Button
              variant="primary"
              leftIcon={<Dumbbell size={15} />}
              onClick={() => navigate('/member/workout/builder')}
            >
              {t('workout.myPlan.buttonCreatePersonal')}
            </Button>
          }
        />
      ) : (
        <Grid as="main" cols={1} gap={6} className="xl:grid-cols-2">
          {/* PT assigned */}
          <Box as="section">
            <HStack gap={2} className="mb-3">
              <ClipboardList size={16} className="text-action-primary" />
              <Heading as="h2" size="xs">
                {t('workout.myPlan.sectionPtPlans')}
              </Heading>
              <Text as="span" size="xs" tone="muted">
                ({ptPlans.length})
              </Text>
            </HStack>
            {ptPlans.length === 0 ? (
              <Box surface="card" border="subtle" rounded="xl" padding="lg" className="text-center text-sm text-fg-muted">
                {t('workout.myPlan.noPtPlans')}
              </Box>
            ) : (
              <VStack gap={4}>
                {ptPlans.map((a) => (
                  <PlanCard
                    key={a.assignmentId}
                    assignment={a}
                    plan={fullPlans.get(a.planId) ?? null}
                    canEdit={false}
                    isPT={true}
                    onDelete={load}
                  />
                ))}
              </VStack>
            )}
          </Box>

          {/* Self built */}
          <Box as="section">
            <HStack gap={2} className="mb-3">
              <List size={16} className="text-action-accent" />
              <Heading as="h2" size="xs">
                {t('workout.myPlan.sectionPersonalPlans')}
              </Heading>
              <Text as="span" size="xs" tone="muted">
                ({selfPlans.length + savedPlans.length})
              </Text>
            </HStack>

            {selfPlans.length === 0 && savedPlans.length === 0 ? (
              <Box surface="card" border="subtle" rounded="xl" padding="lg" className="text-center text-sm text-fg-muted">
                {t('workout.myPlan.noPersonalPlans')}
                <Button
                  variant="primary"
                  size="sm"
                  className="mt-3 mx-auto flex"
                  leftIcon={<Dumbbell size={14} />}
                  onClick={() => navigate('/member/workout/builder')}
                >
                  {t('workout.myPlan.buttonCreateNow')}
                </Button>
              </Box>
            ) : (
              <VStack gap={4}>
                {/* Active self-assigned */}
                {selfPlans.map((a) => (
                  <PlanCard
                    key={a.assignmentId}
                    assignment={a}
                    plan={fullPlans.get(a.planId) ?? null}
                    canEdit={true}
                    isPT={false}
                    onDelete={load}
                  />
                ))}

                {/* Saved (archived) member plans */}
                {savedPlans.map((p) => (
                  <SavedPlanCard
                    key={p.planId}
                    plan={p}
                    hasPtPlan={hasPtPlan}
                    onApply={handleApplySavedPlan}
                    onDelete={load}
                  />
                ))}

                {applyingPlan ? (
                  <Text as="p" size="xs" tone="muted" className="text-center">
                    {t('workout.myPlan.applying')}
                  </Text>
                ) : null}
              </VStack>
            )}
          </Box>
        </Grid>
      )}
    </Page>
  )
}
