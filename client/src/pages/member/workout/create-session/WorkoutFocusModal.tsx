import { useTranslation } from 'react-i18next'
import {
  Clock,
  Minimize2,
  Pause,
  Zap,
} from 'lucide-react'
import { Button } from '@/components/ui/actions'
import { Badge } from '@/components/ui/data-display'
import { HStack, VStack } from '@/components/ui/layout'
import { Modal } from '@/components/ui/overlay'
import { Text } from '@/components/ui/typography'
import type { WorkoutPlanDay } from '@/types/workout'
import type { SessionTimerRuntime } from './sessionDraft'
import { WorkoutCelebrationModal } from './WorkoutCelebrationModal'
import { parseInstructions } from './workout-segment-helpers'
import {
  ActiveExerciseSegmentDisplay,
  ExerciseInstructionsCard,
  RestSegmentDisplay,
} from './WorkoutSegmentViews'

interface WorkoutFocusModalProps {
  open: boolean
  onClose: () => void
  runtime: SessionTimerRuntime | null
  status: 'idle' | 'running' | 'paused' | 'saving' | 'completed' | 'save-error'
  day: WorkoutPlanDay
  onPause: () => void
  onResume: () => void
  onSkipRest: () => void
  celebrationSeconds: number | null
}

export function WorkoutFocusModal({
  open,
  onClose,
  runtime,
  status,
  day,
  onPause,
  onResume,
  onSkipRest,
  celebrationSeconds,
}: Readonly<WorkoutFocusModalProps>) {
  const { t } = useTranslation('member')

  if (!open) return null

  // Celebration state when workout finishes
  if (celebrationSeconds !== null) {
    return (
      <WorkoutCelebrationModal
        open={open}
        onClose={onClose}
        celebrationSeconds={celebrationSeconds}
      />
    )
  }

  if (!runtime) return null

  const segment = runtime.segments[runtime.segmentIndex]
  if (!segment) return null

  const isRest = segment.kind === 'rest'
  const isRunning = status === 'running'
  const isPaused = status === 'paused'

  // Current exercise matching this segment
  const currentPlanExercise = day.exercises?.find(
    (e) => e.planExerciseId === segment.planExerciseId
  )
  const currentConfig = runtime.config[segment.planExerciseId]
  const currentSets = currentConfig?.sets ?? []
  const currentSetConfig = currentSets[segment.setIndex]
  const isCardio = currentPlanExercise?.exercise?.bodyPart?.name?.trim().toLowerCase() === 'cardio'
  const exerciseName =
    currentPlanExercise?.exercise?.name ?? t('workout.session.defaultExerciseName')
  const currentGifUrl =
    currentPlanExercise?.exercise?.gifUrl || currentPlanExercise?.exercise?.imageUrl
  const instructions = parseInstructions(currentPlanExercise?.exercise?.instructions)

  // Next segment info for rest period
  const nextSegment = runtime.segments[runtime.segmentIndex + 1]
  const nextPlanExercise = nextSegment
    ? day.exercises?.find((e) => e.planExerciseId === nextSegment.planExerciseId)
    : null
  const nextExerciseName =
    nextPlanExercise?.exercise?.name ?? t('workout.session.defaultExerciseName')
  const nextGifUrl =
    nextPlanExercise?.exercise?.gifUrl || nextPlanExercise?.exercise?.imageUrl

  // Progress percentage for current segment
  const segmentDuration = segment.durationSec > 0 ? segment.durationSec : 1
  const segmentRemaining = runtime.segmentRemainingSec
  const segmentProgress = Math.max(0, Math.min(100, (segmentRemaining / segmentDuration) * 100))

  let statusTone: 'warning' | 'accent' | 'neutral' = 'neutral'
  let statusBadgeContent = (
    <HStack gap={1}>
      <Pause size={12} />
      <Text as="span" size="xs">{t('workout.createSession.focusStatusPaused')}</Text>
    </HStack>
  )

  if (isRest) {
    statusTone = 'warning'
    statusBadgeContent = (
      <HStack gap={1}>
        <Clock size={12} />
        <Text as="span" size="xs">{t('workout.createSession.focusStatusRest')}</Text>
      </HStack>
    )
  } else if (isRunning) {
    statusTone = 'accent'
    statusBadgeContent = (
      <HStack gap={1}>
        <Zap size={12} className="fill-current" />
        <Text as="span" size="xs">{t('workout.createSession.focusStatusRunning')}</Text>
      </HStack>
    )
  }

  return (
    <Modal
      open={open}
      title={
        <HStack wrap="wrap" gap={2} className="min-w-0">
          <Badge
            tone={statusTone}
            size="sm"
            className="shrink-0"
          >
            {statusBadgeContent}
          </Badge>
          <Text as="span" weight="bold" size="sm" tone="default" className="sm:text-base max-w-48 sm:max-w-xs truncate">
            {day.name}
          </Text>
        </HStack>
      }
      onClose={onClose}
      size="xl"
      showCloseButton={false}
      bodyClassName="p-2 sm:p-3"
      headerActions={
        <Button
          variant="icon"
          size="sm"
          onClick={onClose}
          aria-label={t('workout.createSession.focusMinimize')}
          title={t('workout.createSession.focusMinimize')}
        >
          <Minimize2 size={16} />
        </Button>
      }
    >
      <VStack gap={4} className="space-y-3.5 sm:space-y-4">
        {isRest ? (
          <RestSegmentDisplay
            runtime={runtime}
            nextGifUrl={nextGifUrl}
            nextExerciseName={nextExerciseName}
            nextSegment={nextSegment}
            segmentProgress={segmentProgress}
            segmentRemaining={segmentRemaining}
            isRunning={isRunning}
            isPaused={isPaused}
            onPause={onPause}
            onResume={onResume}
            onSkipRest={onSkipRest}
          />
        ) : (
          <ActiveExerciseSegmentDisplay
            runtime={runtime}
            exerciseName={exerciseName}
            segmentIndex={segment.setIndex}
            currentSetsLength={currentSets.length}
            currentSetConfig={currentSetConfig}
            isCardio={isCardio}
            currentGifUrl={currentGifUrl}
            segmentProgress={segmentProgress}
            segmentRemaining={segmentRemaining}
            isRunning={isRunning}
            isPaused={isPaused}
            onPause={onPause}
            onResume={onResume}
          />
        )}

        <ExerciseInstructionsCard
          exerciseName={exerciseName}
          instructions={instructions}
        />
      </VStack>
    </Modal>
  )
}
