import type { TFunction } from 'i18next'
import { useTranslation } from 'react-i18next'
import { Dumbbell } from 'lucide-react'
import type { TrainingSession, TrainingSessionDetail, TrainingSessionPlanExercise } from '@/types/training-session'
import { Button } from '@/components/ui/actions'
import { Badge } from '@/components/ui/data-display'
import { Alert } from '@/components/ui/feedback'
import { Box, Grid, HStack, PageErrorState, PageSkeleton, VStack } from '@/components/ui/layout'
import { Modal } from '@/components/ui/overlay'
import { Heading, Text } from '@/components/ui/typography'
import { fmtDatetime } from './workout-schedule-utils'

function renderSessionDetailContent({
  loading,
  error,
  session,
  exercises,
  isWithin2Hours,
  t,
  locale,
}: {
  loading: boolean
  error: string | null
  session: TrainingSessionDetail | null
  exercises: TrainingSessionPlanExercise[]
  isWithin2Hours: boolean
  t: TFunction<'member'>
  locale: string
}) {
  if (loading) return <PageSkeleton rows={4} />
  if (error) return <PageErrorState message={error} />
  if (!session) return null

  return (
    <>
      <Grid cols={1} mdCols={2} gap={3} className="text-sm">
        <VStack gap={1} className="rounded-xl border border-line-subtle/50 bg-surface-card-inset/50 p-4">
          <Text as="span" size="xs" weight="semibold" tone="muted" className="uppercase">
            {t('workout.schedule.fieldTime')}
          </Text>
          <Text as="span" size="sm" weight="semibold">
            {fmtDatetime(session.startTime, locale)}
          </Text>
        </VStack>
        <VStack gap={2} className="rounded-xl border border-line-subtle/50 bg-surface-card-inset/50 p-4">
          <Text as="span" size="xs" weight="semibold" tone="muted" className="uppercase">
            {t('workout.schedule.fieldStatus')}
          </Text>
          <Box>
            <Badge status={session.status} domain="session" />
          </Box>
        </VStack>
        <VStack gap={1} className="rounded-xl border border-line-subtle/50 bg-surface-card-inset/50 p-4">
          <Text as="span" size="xs" weight="semibold" tone="muted" className="uppercase">
            {t('workout.schedule.fieldTrainer')}
          </Text>
          <Text as="span" size="sm" weight="semibold">
            {session.trainerName ?? '—'}
          </Text>
        </VStack>
        <VStack gap={1} className="rounded-xl border border-line-subtle/50 bg-surface-card-inset/50 p-4">
          <Text as="span" size="xs" weight="semibold" tone="muted" className="uppercase">
            {t('workout.schedule.fieldRoom')}
          </Text>
          <Text as="span" size="sm" weight="semibold">
            {session.roomName ?? '—'}
          </Text>
        </VStack>
      </Grid>

      {session.workoutPlan && session.planDay ? (
        <Box as="section" className="rounded-xl border border-action-accent/15 bg-surface-card-inset p-4">
          <HStack align="start" gap={3}>
            <Box className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-action-accent/10">
              <Dumbbell size={18} className="text-action-accent" />
            </Box>
            <VStack gap={1}>
              <Text weight="semibold">{session.workoutPlan.name}</Text>
              <Text size="xs" tone="muted">
                {t('workout.schedule.dayWeek', { day: session.planDay.dayNumber, week: session.planDay.weekNumber })} ·{' '}
                {exercises.length} {t('workout.myPlan.unitExercises')}
              </Text>
              {session.planDay.notes && (
                <Text size="xs" tone="muted" className="mt-1 text-fg-secondary">
                  {session.planDay.notes}
                </Text>
              )}
            </VStack>
          </HStack>
        </Box>
      ) : (
        <Text as="p" size="sm" tone="muted" className="rounded-xl border border-line-subtle/50 bg-surface-card-inset/50 p-4">
          {t('workout.schedule.noWorkoutPlan')}
        </Text>
      )}

      {exercises.length > 0 && (
        <VStack as="section" gap={2}>
          {exercises
            .slice()
            .sort((a, b) => a.orderIndex - b.orderIndex)
            .map((item, index) => {
              const isCardio = item.exercise?.bodyPart?.name.toLowerCase() === 'cardio'
              return (
                <HStack
                  key={item.planExerciseId}
                  gap={3}
                  className="rounded-xl border border-line-subtle/50 bg-surface-card-inset/50 px-4 py-3"
                >
                  <Text
                    as="span"
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-action-accent/10 text-xs font-bold text-action-accent"
                  >
                    {index + 1}
                  </Text>
                  <VStack gap={1} className="min-w-0 flex-1">
                    <Text size="sm" weight="semibold" truncate>
                      {item.exercise?.name ?? t('workout.session.defaultExerciseName')}
                    </Text>
                    <Text size="xs" tone="muted">
                      {item.targetSets} sets ·{' '}
                      {isCardio
                        ? `${item.targetDurationSec ?? 0} ${t('workout.schedule.unitSeconds')}`
                        : `${item.targetReps ?? 0} reps`}
                      {item.targetWeightKg ? ` · ${Number(item.targetWeightKg)} kg` : ''}
                    </Text>
                  </VStack>
                </HStack>
              )
            })}
        </VStack>
      )}

      {isWithin2Hours && (
        <Alert tone="warning" description={t('workout.schedule.booking.lateCancelWarning')} />
      )}

      <Box className="border-t border-line-subtle/50 pt-4">
        <Text size="xs" tone="muted">
          {t('workout.schedule.trainerManages')}
        </Text>
      </Box>
    </>
  )
}

export function SessionDetailModal({
  session,
  loading,
  error,
  onClose,
  onStart,
  onCancel,
}: Readonly<{
  session: TrainingSessionDetail | null
  loading: boolean
  error: string | null
  onClose: () => void
  onStart: (sessionId: string) => void
  onCancel?: (session: TrainingSession) => void
}>) {
  const { t, i18n } = useTranslation('member')
  const exercises = session?.planDay?.exercises ?? []
  const isWithin2Hours =
    session?.status === 'scheduled' && session?.startTime
      ? new Date(session.startTime).getTime() - Date.now() < 2 * 60 * 60 * 1000
      : false

  return (
    <Modal
      open={!!session || loading || !!error}
      onClose={onClose}
      title={t('workout.schedule.modalTitle')}
      size="lg"
      footer={
        session ? (
          <>
            {session.status === 'scheduled' && onCancel && !isWithin2Hours && (
              <Button variant="danger" onClick={() => onCancel(session)}>
                {t('workout.schedule.booking.cancelBtn')}
              </Button>
            )}
            <Button variant="primary" onClick={() => onStart(session.sessionId)}>
              {t('workout.schedule.buttonStart')}
            </Button>
          </>
        ) : undefined
      }
    >
      <VStack gap={4}>
        {session?.planDay?.name && (
          <Heading level={3} size="sm" className="-mt-1 mb-2 font-bold">
            {session.planDay.name}
          </Heading>
        )}
        {renderSessionDetailContent({
          loading,
          error,
          session,
          exercises,
          isWithin2Hours,
          t,
          locale: i18n.language,
        })}
      </VStack>
    </Modal>
  )
}
