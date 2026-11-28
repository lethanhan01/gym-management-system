import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Clock, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/actions'
import { Alert } from '@/components/ui/feedback'
import { FormField, Textarea } from '@/components/ui/forms'
import { Box, HStack, VStack } from '@/components/ui/layout'
import { Modal } from '@/components/ui/overlay'
import { Text } from '@/components/ui/typography'
import { toast } from '@/lib/toast'
import { getApiError } from '@/lib/api-error'
import { trainingSessionService } from '@/services/training-session.service'
import type { TrainingSession } from '@/types/training-session'

export interface CancelPtBookingModalProps {
  open: boolean
  session: TrainingSession | null
  onClose: () => void
  onSuccess: () => void
}

export function CancelPtBookingModal({
  open,
  session,
  onClose,
  onSuccess,
}: Readonly<CancelPtBookingModalProps>) {
  const { t, i18n } = useTranslation('member')
  const locale = i18n.language
  const [reason, setReason] = useState('')
  const [loading, setLoading] = useState(false)
  const [prevOpen, setPrevOpen] = useState(open)
  const [prevSessionId, setPrevSessionId] = useState(session?.sessionId)

  if (open !== prevOpen || session?.sessionId !== prevSessionId) {
    setPrevOpen(open)
    setPrevSessionId(session?.sessionId)
    if (open) {
      setReason('')
    }
  }

  if (!session) return null

  const sessionStart = new Date(session.startTime)
  const isLessThan2Hours = sessionStart.getTime() - Date.now() < 2 * 60 * 60 * 1000

  const handleCancel = async () => {
    if (reason.trim().length < 3) {
      toast.error(t('workout.schedule.booking.cancelReasonRequired'))
      return
    }

    setLoading(true)
    try {
      await trainingSessionService.cancelBooking(session.sessionId, reason.trim())
      toast.success(t('workout.schedule.booking.cancelSuccess'))
      onSuccess()
      onClose()
    } catch (err: unknown) {
      toast.error(getApiError(err, t('workout.schedule.errorLoad')))
    } finally {
      setLoading(false)
    }
  }

  const formattedTime = sessionStart.toLocaleString(locale, {
    weekday: 'long',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })

  return (
    <Modal
      open={open}
      onClose={loading ? () => {} : onClose}
      title={t('workout.schedule.booking.cancelModalTitle')}
      size="md"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            {t('workout.schedule.buttonClose')}
          </Button>
          {!isLessThan2Hours && (
            <Button
              variant="danger"
              onClick={() => void handleCancel()}
              disabled={reason.trim().length < 3 || loading}
              loading={loading}
            >
              <Trash2 size={16} className="mr-1.5" />
              {t('workout.schedule.booking.confirmCancelBtn')}
            </Button>
          )}
        </>
      }
    >
      <VStack gap={4} className="sm:gap-5">
        {/* Session Brief */}
        <Box className="rounded-xl border border-line-subtle bg-surface-card-inset p-3.5 text-sm">
          <HStack gap={2} className="font-semibold text-fg-primary">
            <Clock size={16} className="text-action-accent" />
            <Text as="span" weight="semibold" tone="default">{formattedTime}</Text>
          </HStack>
          {session.trainerName ? (
            <Text as="p" size="xs" tone="muted" className="mt-1">
              {t('workout.schedule.fieldTrainer')}: <Text as="span" tone="default">{session.trainerName}</Text>
            </Text>
          ) : null}
        </Box>

        {/* < 2h Late Cancellation Warning */}
        {isLessThan2Hours ? (
          <Alert tone="warning" description={t('workout.schedule.booking.lateCancelWarning')} />
        ) : (
          /* Reason input */
          <FormField
            label={t('workout.schedule.booking.cancelReasonPrompt')}
            htmlFor="cancel-pt-booking-reason"
            required
          >
            <Textarea
              id="cancel-pt-booking-reason"
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder={t('workout.schedule.booking.cancelReasonPlaceholder')}
              maxLength={255}
            />
            <Box className="mt-1 flex justify-end">
              <Text size="xs" tone="muted" className="text-[11px]">
                {reason.length}/255
              </Text>
            </Box>
          </FormField>
        )}
      </VStack>
    </Modal>
  )
}

