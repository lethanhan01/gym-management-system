import { useTranslation } from 'react-i18next'
import {
  CheckCircle2,
  Clock,
  Dumbbell,
  FastForward,
  Minimize2,
  Pause,
  Play,
  Sparkles,
  Zap,
} from 'lucide-react'
import { Button } from '@/components/ui/actions'
import { Badge, Image } from '@/components/ui/data-display'
import { Box, HStack, VStack } from '@/components/ui/layout'
import { Modal } from '@/components/ui/overlay'
import { Heading, Text } from '@/components/ui/typography'
import type { WorkoutPlanDay } from '@/services/workout.service'
import type { SessionTimerRuntime } from './sessionDraft'
import { formatTimer } from './sessionTimer'

function parseInstructions(input: unknown): string[] {
  if (!input) return []
  if (Array.isArray(input)) {
    return input.map((item) => String(item).trim()).filter(Boolean)
  }
  if (typeof input === 'string') {
    const trimmed = input.trim()
    if (!trimmed) return []
    if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
      try {
        const parsed = JSON.parse(trimmed)
        if (Array.isArray(parsed)) {
          return parsed.map((item) => String(item).trim()).filter(Boolean)
        }
      } catch {
        // fallback to split
      }
    }
    return trimmed.split(/\r?\n/).map((s) => s.trim()).filter(Boolean)
  }
  return []
}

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
    const progressPercent = Math.max(0, Math.min(100, ((5 - celebrationSeconds) / 5) * 100))
    return (
      <Modal
        open={open}
        title={t('workout.createSession.celebrationTitle')}
        onClose={onClose}
        size="lg"
        footer={
          <Button variant="primary" onClick={onClose}>
            {t('workout.createSession.celebrationCloseNow')}
          </Button>
        }
      >
        <VStack align="center" gap={2} className="py-6 text-center">
          <Box className="relative mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-status-success-subtle text-status-success-fg ring-4 ring-status-success-border/40 animate-pulse">
            <CheckCircle2 size={44} className="animate-bounce" />
            <Sparkles size={20} className="absolute -top-1 -right-1 text-status-warning-fg animate-spin" />
          </Box>

          <Heading as="h3" size="lg" className="text-xl sm:text-2xl font-bold text-fg-primary">
            {t('workout.createSession.celebrationTitle')}
          </Heading>

          <Text size="sm" tone="muted" className="mt-2 max-w-md">
            {t('workout.createSession.celebrationSubtitle', { seconds: celebrationSeconds })}
          </Text>

          <Box className="mt-6 w-full max-w-xs overflow-hidden rounded-full bg-bg-elevated h-2">
            <Box
              className="h-full bg-gradient-to-r from-status-success-fg to-action-accent transition-all duration-1000 ease-linear"
              style={{ width: `${progressPercent}%` }}
            />
          </Box>
        </VStack>
      </Modal>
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

  return (
    <Modal
      open={open}
      title={
        <HStack wrap="wrap" gap={2} className="min-w-0">
          <Badge
            tone={isRest ? 'warning' : isRunning ? 'accent' : 'neutral'}
            size="sm"
            className="shrink-0"
          >
            {isRest ? (
              <HStack gap={1}>
                <Clock size={12} />
                <Text as="span" size="xs">{t('workout.createSession.focusStatusRest')}</Text>
              </HStack>
            ) : isRunning ? (
              <HStack gap={1}>
                <Zap size={12} className="fill-current" />
                <Text as="span" size="xs">{t('workout.createSession.focusStatusRunning')}</Text>
              </HStack>
            ) : (
              <HStack gap={1}>
                <Pause size={12} />
                <Text as="span" size="xs">{t('workout.createSession.focusStatusPaused')}</Text>
              </HStack>
            )}
          </Badge>
          <Text as="span" weight="bold" size="sm" tone="default" className="sm:text-base max-w-[200px] sm:max-w-xs truncate">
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
        {/* Active Segment Display */}
        {isRest ? (
          <Box className="rounded-2xl border border-status-warning-border bg-status-warning-subtle p-3.5 sm:p-4 text-center">
            <VStack align="center" gap={1} className="text-center mb-1.5">
              <HStack justify="center" gap={1} className="gap-1.5 text-status-warning-fg">
                <Clock size={18} className="shrink-0" />
                <Heading as="h4" size="xs" className="text-sm sm:text-base font-semibold uppercase tracking-wider text-status-warning-fg">
                  {t('workout.createSession.focusRestTitle')}
                </Heading>
              </HStack>
              <Text size="xs" weight="semibold" tone="muted">
                {t('workout.createSession.timeRemaining')}:{' '}
                <Text as="span" weight="bold" tone="default" className="tabular-nums">
                  {formatTimer(runtime.totalRemainingSec)}
                </Text>
              </Text>
            </VStack>

            {nextGifUrl ? (
              <Box className="my-2 flex justify-center">
                <Image
                  src={nextGifUrl}
                  alt={nextExerciseName}
                  aspectRatio="1/1"
                  fit="contain"
                  radius="lg"
                  containerClassName="aspect-square h-56 sm:h-64 max-w-full rounded-xl border border-status-warning-border/40 bg-bg-elevated/40 p-1 mx-auto"
                />
              </Box>
            ) : null}

            {/* Integrated Countdown Progress Bar */}
            <Box className="relative mx-auto my-3 h-11 sm:h-12 w-full max-w-md overflow-hidden rounded-xl border border-status-warning-border/40 bg-bg-surface">
              <Box
                className="h-full bg-status-warning-solid transition-[width] duration-200 motion-reduce:transition-none"
                style={{ width: `${segmentProgress}%` }}
              />
              <Box className="absolute inset-0 flex items-center justify-center text-2xl sm:text-3xl font-black tabular-nums tracking-tight text-fg-primary drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
                {formatTimer(segmentRemaining)}
              </Box>
            </Box>

            {/* Controls right under countdown */}
            <HStack justify="center" wrap="wrap" gap={2} className="mb-2">
              {isRunning && (
                <Button
                  variant="outline-white"
                  size="sm"
                  className="border-status-warning-border/60 bg-status-warning-subtle text-status-warning-fg hover:bg-status-warning-subtle/80 hover:text-fg-primary"
                  onClick={onPause}
                  leftIcon={<Pause size={14} />}
                >
                  {t('workout.createSession.buttonStopWorkout')}
                </Button>
              )}
              {isPaused && (
                <Button
                  variant="outline-white"
                  size="sm"
                  className="border-status-warning-border/60 bg-status-warning-subtle text-status-warning-fg hover:bg-status-warning-subtle/80 hover:text-fg-primary"
                  onClick={onResume}
                  leftIcon={<Play size={14} />}
                >
                  {t('workout.createSession.buttonResumeWorkout')}
                </Button>
              )}
              <Button
                variant="primary"
                size="sm"
                onClick={onSkipRest}
                leftIcon={<FastForward size={14} />}
              >
                {t('workout.createSession.buttonSkipRest')}
              </Button>
            </HStack>

            {nextSegment ? (
              <Text size="xs" className="text-status-warning-fg/80 mt-1">
                {t('workout.createSession.focusNextSet', {
                  exercise: nextExerciseName,
                  setNumber: nextSegment.setIndex + 1,
                })}
              </Text>
            ) : null}
          </Box>
        ) : (
          <Box className="rounded-2xl border border-action-accent/30 bg-action-accent/10 p-3.5 sm:p-4 text-center">
            <VStack align="center" gap={1} className="text-center mb-1.5">
              <HStack justify="center" gap={1} className="gap-1.5 text-action-accent">
                <Dumbbell size={18} className="shrink-0" />
                <Heading as="h4" size="sm" className="text-base sm:text-lg font-bold text-fg-primary break-words">
                  {exerciseName}
                </Heading>
              </HStack>
              <Text size="xs" weight="semibold" tone="muted">
                {t('workout.createSession.timeRemaining')}:{' '}
                <Text as="span" weight="bold" tone="default" className="tabular-nums">
                  {formatTimer(runtime.totalRemainingSec)}
                </Text>
              </Text>
            </VStack>

            <Text size="xs" tone="accent" className="text-action-accent/90">
              Set {segment.setIndex + 1} / {currentSets.length}
              {currentSetConfig ? (
                <>
                  {' · '}
                  {isCardio
                    ? `${currentSetConfig.actualDurationSec || 60}s`
                    : `${currentSetConfig.actualReps || '—'} reps`}
                  {currentSetConfig.actualWeightKg ? ` · ${currentSetConfig.actualWeightKg} kg` : ''}
                </>
              ) : null}
            </Text>

            {currentGifUrl ? (
              <Box className="my-2 flex justify-center">
                <Image
                  src={currentGifUrl}
                  alt={exerciseName}
                  aspectRatio="1/1"
                  fit="contain"
                  radius="lg"
                  containerClassName="aspect-square h-56 sm:h-64 max-w-full rounded-xl border border-action-accent/30 bg-bg-elevated/40 p-1 mx-auto"
                />
              </Box>
            ) : null}

            {/* Integrated Countdown Progress Bar */}
            <Box className="relative mx-auto my-3 h-11 sm:h-12 w-full max-w-md overflow-hidden rounded-xl border border-action-accent/30 bg-bg-surface">
              <Box
                className="h-full bg-action-accent transition-[width] duration-200 motion-reduce:transition-none"
                style={{ width: `${segmentProgress}%` }}
              />
              <Box className="absolute inset-0 flex items-center justify-center text-2xl sm:text-3xl font-black tabular-nums tracking-tight text-fg-primary drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
                {formatTimer(segmentRemaining)}
              </Box>
            </Box>

            {/* Controls right under countdown */}
            <HStack justify="center" gap={2} className="mt-2">
              {isRunning && (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={onPause}
                  leftIcon={<Pause size={14} />}
                >
                  {t('workout.createSession.buttonStopWorkout')}
                </Button>
              )}
              {isPaused && (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={onResume}
                  leftIcon={<Play size={14} />}
                >
                  {t('workout.createSession.buttonResumeWorkout')}
                </Button>
              )}
            </HStack>
          </Box>
        )}

        {/* Exercise Steps / Instructions */}
        <Box className="rounded-xl border border-border-subtle bg-bg-surface p-3 sm:p-4">
          <Heading as="h5" size="xs" className="mb-2 flex items-center gap-2 text-xs sm:text-sm font-semibold text-fg-primary">
            <Dumbbell size={14} className="text-action-accent" />
            {t('workout.createSession.focusExerciseSteps')}: {exerciseName}
          </Heading>

          {instructions && instructions.length > 0 ? (
            <ol className="list-decimal space-y-1.5 pl-4 text-xs leading-relaxed text-fg-secondary">
              {instructions.map((step) => (
                <li key={step} className="pl-0.5">
                  {step}
                </li>
              ))}
            </ol>
          ) : (
            <Text size="xs" tone="muted" className="italic">
              {t('workout.createSession.focusNoSteps')}
            </Text>
          )}
        </Box>
      </VStack>
    </Modal>
  )
}
