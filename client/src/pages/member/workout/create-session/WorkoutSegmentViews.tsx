import { useTranslation } from 'react-i18next'
import {
  Dumbbell,
  Pause,
  Play,
} from 'lucide-react'
import { Button } from '@/components/ui/actions'
import { Image } from '@/components/ui/data-display'
import { Box, HStack, VStack } from '@/components/ui/layout'
import { Heading, Text } from '@/components/ui/typography'
import type { SessionTimerRuntime } from './sessionDraft'
import { formatTimer } from './sessionTimer'

export { RestSegmentDisplay, type RestSegmentDisplayProps } from './RestSegmentDisplay'

export function parseInstructions(input: unknown): string[] {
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

export interface ActiveExerciseSegmentDisplayProps {
  runtime: SessionTimerRuntime
  exerciseName: string
  segmentIndex: number
  currentSetsLength: number
  currentSetConfig?: {
    actualDurationSec?: number | string
    actualReps?: number | string
    actualWeightKg?: number | string
  }
  isCardio: boolean
  currentGifUrl?: string | null
  segmentProgress: number
  segmentRemaining: number
  isRunning: boolean
  isPaused: boolean
  onPause: () => void
  onResume: () => void
}

export function ActiveExerciseSegmentDisplay({
  runtime,
  exerciseName,
  segmentIndex,
  currentSetsLength,
  currentSetConfig,
  isCardio,
  currentGifUrl,
  segmentProgress,
  segmentRemaining,
  isRunning,
  isPaused,
  onPause,
  onResume,
}: Readonly<ActiveExerciseSegmentDisplayProps>) {
  const { t } = useTranslation('member')

  return (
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
        Set {segmentIndex + 1} / {currentSetsLength}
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
  )
}

export interface ExerciseInstructionsCardProps {
  exerciseName: string
  instructions: string[]
}

export function ExerciseInstructionsCard({
  exerciseName,
  instructions,
}: Readonly<ExerciseInstructionsCardProps>) {
  const { t } = useTranslation('member')

  return (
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
  )
}
