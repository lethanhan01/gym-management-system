import { useTranslation } from 'react-i18next'
import { FormField, Textarea } from '@/components/ui/forms'
import { Box } from '@/components/ui/layout'
import type { SessionCancelBodyProps } from './session-detail.types'

export function SessionCancelBody({
  error,
  cancelReason,
  setCancelReason,
}: Readonly<SessionCancelBodyProps>) {
  const { t } = useTranslation('trainer')

  return (
    <Box className="space-y-4">
      {error && (
        <p
          role="alert"
          className="rounded-xl border border-status-danger-border bg-status-danger-bg px-4 py-3 text-sm text-status-danger-fg"
        >
          {error}
        </p>
      )}
      <FormField label={t('sessionModal.cancelReasonLabel')} fullWidth>
        <Textarea
          aria-label={t('sessionModal.cancelReasonLabel')}
          className="min-h-24"
          value={cancelReason}
          onChange={(e) => setCancelReason(e.target.value)}
        />
      </FormField>
    </Box>
  )
}
