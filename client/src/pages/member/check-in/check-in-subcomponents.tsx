import { CheckCircle2, History, Loader2, RefreshCcw } from 'lucide-react'
import type { AttendanceLog } from '@/services/attendance.service'
import { Button, ButtonLink } from '@/components/ui/actions'
import { Card, DescriptionList } from '@/components/ui/data-display'
import { Box, HStack, VStack } from '@/components/ui/layout'
import { Modal } from '@/components/ui/overlay'
import { Text } from '@/components/ui/typography'
import { formatTime } from '@/utils/date'
import type { ScanState } from './checkInHelpers'

export interface CheckInViewfinderProps {
  setVideoRef: (el: HTMLVideoElement | null) => void
  scanState: ScanState
  scanStatusLabel: string
  checking: boolean
  cameraLabel: string
  startingLabel: string
  scanAgainLabel: string
  viewHistoryLabel: string
  onScanAgain: () => void
}

export function CheckInViewfinder({
  setVideoRef,
  scanState,
  scanStatusLabel,
  checking,
  cameraLabel,
  startingLabel,
  scanAgainLabel,
  viewHistoryLabel,
  onScanAgain,
}: Readonly<CheckInViewfinderProps>) {
  return (
    <Card as="article" variant="compact" padding="none" className="overflow-hidden">
      <Box className="relative aspect-[4/3] min-h-[280px] overflow-hidden bg-surface-base">
        <video
          ref={setVideoRef}
          className="absolute inset-0 h-full w-full object-cover"
          muted
          playsInline
          aria-label={cameraLabel}
        />
        <Box className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <Box className="relative z-10 aspect-square w-[min(64%,224px)] max-w-[calc(100%-72px)] rounded-[28px] border-2 border-accent shadow-[0_0_0_9999px_var(--primitive-black-overlay)]" />
        </Box>
        <Text
          size="xs"
          weight="semibold"
          className="absolute left-4 top-4 z-20 rounded-full border border-line-subtle bg-surface-overlay backdrop-blur-xs px-3 py-1 text-fg-primary block"
        >
          {scanStatusLabel}
        </Text>

        {scanState === 'starting' && (
          <VStack
            data-testid="camera-starting-loader"
            align="center"
            justify="center"
            gap={3}
            className="absolute inset-0 z-15 bg-surface-overlay backdrop-blur-xs text-fg-primary"
          >
            <Loader2 className="h-8 w-8 animate-spin text-action-accent" />
            <Text size="xs" weight="medium" tone="muted">
              {startingLabel}
            </Text>
          </VStack>
        )}
      </Box>

      <HStack as="footer" wrap="wrap" gap={3} className="p-5">
        <Button
          type="button"
          variant="primary"
          onClick={onScanAgain}
          disabled={checking}
          leftIcon={<RefreshCcw size={16} />}
        >
          {scanAgainLabel}
        </Button>
        <ButtonLink
          variant="text-accent"
          className="text-sm"
          to="/member/attendance"
          leftIcon={<History size={15} />}
        >
          {viewHistoryLabel}
        </ButtonLink>
      </HStack>
    </Card>
  )
}

export interface CheckInSuccessCardProps {
  lastLog: AttendanceLog
  title: string
  memberLabel: string
  checkedInAtLabel: string
}

export function CheckInSuccessCard({
  lastLog,
  title,
  memberLabel,
  checkedInAtLabel,
}: Readonly<CheckInSuccessCardProps>) {
  return (
    <Card as="article" variant="compact" className="hidden border-primary/30 p-6 md:block">
      <HStack align="center" gap={3} className="mb-4 text-action-accent">
        <CheckCircle2 size={24} />
        <Text weight="bold" tone="accent">
          {title}
        </Text>
      </HStack>
      <DescriptionList
        layout="horizontal"
        size="sm"
        items={[
          { term: memberLabel, details: lastLog.memberName },
          { term: checkedInAtLabel, details: formatTime(lastLog.startTime) },
        ]}
      />
    </Card>
  )
}

export interface CheckInSuccessModalProps {
  open: boolean
  onClose: () => void
  lastLog: AttendanceLog | null
  title: string
  memberLabel: string
  checkedInAtLabel: string
  scanAgainLabel: string
  onScanAgain: () => void
}

export function CheckInSuccessModal({
  open,
  onClose,
  lastLog,
  title,
  memberLabel,
  checkedInAtLabel,
  scanAgainLabel,
  onScanAgain,
}: Readonly<CheckInSuccessModalProps>) {
  if (!lastLog) return null

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      size="sm"
      footer={
        <Button
          type="button"
          variant="primary"
          onClick={onScanAgain}
          fullWidth
          leftIcon={<RefreshCcw size={16} />}
        >
          {scanAgainLabel}
        </Button>
      }
    >
      <Box className="py-2">
        <DescriptionList
          layout="horizontal"
          size="sm"
          items={[
            { term: memberLabel, details: lastLog.memberName },
            { term: checkedInAtLabel, details: formatTime(lastLog.startTime) },
          ]}
        />
      </Box>
    </Modal>
  )
}
