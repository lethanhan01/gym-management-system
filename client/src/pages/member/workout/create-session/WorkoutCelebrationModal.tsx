import { useTranslation } from 'react-i18next'
import { CheckCircle2, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/actions'
import { ProgressBar } from '@/components/ui/feedback'
import { Box, VStack } from '@/components/ui/layout'
import { Modal } from '@/components/ui/overlay'
import { Heading, Text } from '@/components/ui/typography'

export interface WorkoutCelebrationModalProps {
  open: boolean
  onClose: () => void
  celebrationSeconds: number
}

export function WorkoutCelebrationModal({
  open,
  onClose,
  celebrationSeconds,
}: Readonly<WorkoutCelebrationModalProps>) {
  const { t } = useTranslation('member')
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
        <Box className="relative mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-status-success-bg text-status-success-fg ring-4 ring-status-success-border/40 animate-pulse">
          <CheckCircle2 size={44} className="animate-bounce" />
          <Sparkles size={20} className="absolute -top-1 -right-1 text-status-warning-fg animate-spin" />
        </Box>

        <Heading as="h3" size="lg" className="text-xl sm:text-2xl font-bold text-fg-primary">
          {t('workout.createSession.celebrationTitle')}
        </Heading>

        <Text size="sm" tone="muted" className="mt-2 max-w-md">
          {t('workout.createSession.celebrationSubtitle', { seconds: celebrationSeconds })}
        </Text>

        <ProgressBar
          value={progressPercent}
          max={100}
          tone="success"
          size="sm"
          className="mt-6 w-full max-w-xs"
          trackClassName="bg-surface-elevated"
          barClassName="bg-gradient-to-r from-status-success-fg to-action-accent transition-all duration-1000 ease-linear"
        />
      </VStack>
    </Modal>
  )
}
