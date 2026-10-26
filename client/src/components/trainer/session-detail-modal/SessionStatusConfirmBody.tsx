import { useTranslation } from 'react-i18next'
import type { SessionStatusConfirmBodyProps } from './session-detail.types'

export function SessionStatusConfirmBody({ memberName, statusTarget }: Readonly<SessionStatusConfirmBodyProps>) {
  const { t } = useTranslation('trainer')

  return (
    <p className="text-sm leading-6 text-fg-secondary">
      {statusTarget === 'in_progress'
        ? t('sessionModal.confirmStartBody', { name: memberName })
        : t('sessionModal.confirmCompleteBody', { name: memberName })}
    </p>
  )
}
