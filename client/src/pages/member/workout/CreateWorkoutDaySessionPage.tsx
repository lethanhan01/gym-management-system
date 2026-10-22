import { ArrowLeft, CheckCircle2, Maximize2, Pause, Play, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/actions'
import { Card } from '@/components/ui/data-display'
import { Alert } from '@/components/ui/feedback'
import { HStack, Page, PageErrorState, PageHeader, PageSkeleton, VStack } from '@/components/ui/layout'
import { Modal } from '@/components/ui/overlay'
import { Text } from '@/components/ui/typography'
import { WorkoutFocusModal } from './create-session/WorkoutFocusModal'
import { WorkoutDayExerciseList } from './create-session/WorkoutDayExerciseList'
import { useCreateWorkoutDaySession } from './create-session/useCreateWorkoutDaySession'
import { formatTimer } from './create-session/sessionTimer'

export default function CreateWorkoutDaySessionPage() {
  const {
    loaded,
    loading,
    error,
    submitError,
    status,
    runtime,
    cardRefs,
    isFocusModalOpen,
    celebrationSeconds,
    leaveTarget,
    setLeaveTarget,
    load,
    navigate,
    t,
    startTimer,
    pauseTimer,
    resumeTimer,
    retrySave,
    handleCloseFocusModal,
    skipRest,
    requestLeave,
    confirmLeave,
    setIsFocusModalOpen,
  } = useCreateWorkoutDaySession()

  if (loading)
    return (
      <Page>
        <PageSkeleton rows={5} />
      </Page>
    )

  if (error || !loaded) {
    return (
      <Page>
        <PageErrorState message={error ?? t('workout.createSession.invalidDayLink')} onRetry={load} />
      </Page>
    )
  }

  const exercises = [...(loaded.day.exercises ?? [])].sort((a, b) => a.orderIndex - b.orderIndex)

  if (status === 'completed') {
    return (
      <Page>
        <Card as="article" variant="compact" className="flex min-h-[300px] flex-col items-center justify-center gap-4 p-8 text-center">
          <CheckCircle2 size={48} className="text-status-success-fg" />
          <Text size="xl" weight="bold">
            {t('workout.createSession.completedTitle')}
          </Text>
          <Text size="sm" tone="muted">
            {t('workout.createSession.completedDesc')}
          </Text>
          <HStack gap={3}>
            <Button variant="secondary" onClick={() => navigate('/member/workout/plan')}>
              {t('workout.createSession.buttonGoToPlan')}
            </Button>
            <Button variant="primary" onClick={() => navigate('/member/workout/history')}>
              {t('workout.createSession.buttonViewHistory')}
            </Button>
          </HStack>
        </Card>
      </Page>
    )
  }

  return (
    <Page>
      <PageHeader
        eyebrow={loaded.planName}
        title={loaded.day.name}
        description={t('workout.session.descriptionDay', { day: loaded.day.dayNumber, count: exercises.length })}
      />
      <Button
        variant="secondary"
        size="sm"
        className="mb-5"
        onClick={() => requestLeave('/member/workout/create-session')}
        leftIcon={<ArrowLeft size={15} />}
      >
        {t('workout.createSession.buttonBackToDays')}
      </Button>

      {runtime && (
        <HStack wrap="wrap" justify="between" gap={3} className="mb-4 rounded-2xl border border-action-accent/20 bg-action-accent/10 px-5 py-4">
          <VStack gap={1}>
            <Text size="xs" tone="muted" className="uppercase tracking-wider">
              {t('workout.createSession.timeRemaining')}
            </Text>
            <Text weight="bold" className="text-3xl tabular-nums" aria-live="polite">
              {formatTimer(runtime.totalRemainingSec)}
            </Text>
          </VStack>
          <Button
            variant="primary"
            size="sm"
            onClick={() => setIsFocusModalOpen(true)}
            leftIcon={<Maximize2 size={15} />}
          >
            {t('workout.createSession.focusOpenModal')}
          </Button>
        </HStack>
      )}

      <main className="space-y-4 pb-20 md:pb-6">
        <WorkoutDayExerciseList
          exercises={exercises}
          runtime={runtime}
          loadedConfig={loaded.config}
          cardRefs={cardRefs}
        />
        {submitError && <Alert tone="danger" description={submitError} className="pt-2 text-center" />}
        <HStack justify="end" gap={3} className="hidden md:flex pt-2">
          {status === 'idle' && (
            <Button variant="primary" onClick={startTimer} leftIcon={<Play size={15} />}>
              {t('workout.createSession.buttonStartWorkout')}
            </Button>
          )}
          {status === 'running' && (
            <Button variant="primary" onClick={pauseTimer} leftIcon={<Pause size={15} />}>
              {t('workout.createSession.buttonStopWorkout')}
            </Button>
          )}
          {status === 'paused' && (
            <Button variant="primary" onClick={resumeTimer} leftIcon={<Play size={15} />}>
              {t('workout.createSession.buttonResumeWorkout')}
            </Button>
          )}
          {status === 'saving' && (
            <Button variant="primary" disabled loading>
              {t('workout.createSession.buttonSaving')}
            </Button>
          )}
          {status === 'save-error' && (
            <Button variant="primary" onClick={retrySave} leftIcon={<RotateCcw size={15} />}>
              {t('workout.createSession.buttonRetrySave')}
            </Button>
          )}
        </HStack>
      </main>

      <WorkoutFocusModal
        open={isFocusModalOpen}
        onClose={handleCloseFocusModal}
        runtime={runtime}
        status={status}
        day={loaded.day}
        onPause={pauseTimer}
        onResume={resumeTimer}
        onSkipRest={skipRest}
        celebrationSeconds={celebrationSeconds}
      />

      <Modal
        open={leaveTarget !== null}
        title={t('workout.createSession.leaveTimerTitle')}
        onClose={() => setLeaveTarget(null)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setLeaveTarget(null)}>
              {t('workout.createSession.buttonContinueWorkout')}
            </Button>
            <Button variant="primary" onClick={confirmLeave}>
              {t('workout.createSession.buttonStopAndLeave')}
            </Button>
          </>
        }
      >
        <Text size="sm" tone="muted">
          {t('workout.createSession.leaveTimerDescription')}
        </Text>
      </Modal>
    </Page>
  )
}
