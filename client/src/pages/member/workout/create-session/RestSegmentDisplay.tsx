import { useTranslation } from 'react-i18next'
import { Clock, FastForward, Pause, Play } from 'lucide-react'
import { Button } from '@/components/ui/actions'
import { Image } from '@/components/ui/data-display'
import { ProgressBar } from '@/components/ui/feedback'
import { Box, HStack, VStack } from '@/components/ui/layout'
import { Heading, Text } from '@/components/ui/typography'
import type { SessionTimerRuntime } from './sessionDraft'
import { formatTimer } from './sessionTimer'

export interface RestSegmentDisplayProps {
  runtime: SessionTimerRuntime
  nextGifUrl?: string | null
  nextExerciseName: string
  nextSegment?: { setIndex: number } | null
  segmentProgress: number
  segmentRemaining: number
  isRunning: boolean
  isPaused: boolean
  onPause: () => void
  onResume: () => void
  onSkipRest: () => void
}

export function RestSegmentDisplay({
  runtime,
  nextGifUrl,
  nextExerciseName,
  nextSegment,
  segmentProgress,
  segmentRemaining,
  isRunning,
  isPaused,
  onPause,
  onResume,
  onSkipRest,
}: Readonly<RestSegmentDisplayProps>) {
  const { t } = useTranslation('member')

  return (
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
        <ProgressBar
          value={segmentProgress}
          max={100}
          tone="warning"
          className="h-full"
          trackClassName="h-full rounded-none bg-transparent"
          barClassName="h-full rounded-none bg-status-warning-solid transition-[width] duration-200 motion-reduce:transition-none"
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
  )
}
