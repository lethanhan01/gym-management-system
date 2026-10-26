import { useTranslation } from 'react-i18next'
import { FormField, Textarea } from '@/components/ui/forms'
import type { SessionCancelBodyProps } from './session-detail.types'

export function SessionCancelBody({
  error,
  cancelReason,
  setCancelReason,
}: Readonly<SessionCancelBodyProps>) {
  const { t } = useTranslation('trainer')

  return (
    <div className="space-y-4">
      {error && (
        <div className="rounded-xl border border-status-danger-border bg-status-danger-bg px-4 py-3 text-sm text-status-danger-fg">
          {error}
        </div>
      )}
      <FormField label={t('sessionModal.cancelReasonLabel')} fullWidth>
        <Textarea
          aria-label={t('sessionModal.cancelReasonLabel')}
          className="min-h-24"
          value={cancelReason}
          onChange={(e) => setCancelReason(e.target.value)}
        />
      </FormField>
    </div>
  )
}
