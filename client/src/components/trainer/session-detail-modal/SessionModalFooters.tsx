import { useTranslation } from 'react-i18next'
import { CheckCircle, LoaderCircle, Pencil, Play, XCircle } from 'lucide-react'
import { Button } from '@/components/ui/actions'
import { Flex } from '@/components/ui/layout'
import type {
  CancelFooterProps,
  EditFooterProps,
  StatusConfirmFooterProps,
  ViewFooterProps,
} from './session-detail.types'

export function StatusConfirmFooter({
  updatingStatus,
  statusTarget,
  onDiscard,
  onConfirm,
}: Readonly<StatusConfirmFooterProps>) {
  const { t } = useTranslation('trainer')
  return (
    <>
      <Button
        type="button"
        variant="outline-white"
        onClick={onDiscard}
        disabled={updatingStatus}
      >
        {t('sessionModal.btnDiscard')}
      </Button>
      <Button
        type="button"
        variant="primary"
        onClick={onConfirm}
        disabled={updatingStatus}
      >
        {updatingStatus && <LoaderCircle size={14} className="animate-spin" aria-hidden="true" />}
        {statusTarget === 'in_progress'
          ? t('sessionModal.btnConfirmStart')
          : t('sessionModal.btnConfirmComplete')}
      </Button>
    </>
  )
}

export function CancelFooter({ cancelling, onKeep, onConfirm }: Readonly<CancelFooterProps>) {
  const { t } = useTranslation('trainer')
  return (
    <>
      <Button
        type="button"
        variant="outline-white"
        onClick={onKeep}
        disabled={cancelling}
      >
        {t('sessionModal.btnKeepSchedule')}
      </Button>
      <Button
        type="button"
        variant="danger"
        onClick={onConfirm}
        disabled={cancelling}
      >
        {cancelling ? (
          <LoaderCircle size={14} className="animate-spin" aria-hidden="true" />
        ) : (
          <XCircle size={14} aria-hidden="true" />
        )}
        {t('sessionModal.btnConfirmCancel')}
      </Button>
    </>
  )
}

export function EditFooter({ saving, canSubmit, onCancel }: Readonly<EditFooterProps>) {
  const { t } = useTranslation('trainer')
  return (
    <>
      <Button
        type="button"
        variant="outline-white"
        onClick={onCancel}
        disabled={saving}
      >
        {t('sessionModal.btnCancel')}
      </Button>
      <Button
        type="submit"
        form="session-edit-form"
        variant="primary"
        disabled={!canSubmit || saving}
      >
        {saving && <LoaderCircle size={14} className="animate-spin" aria-hidden="true" />}
        {t('sessionModal.btnSave')}
      </Button>
    </>
  )
}

export function ViewFooter({
  editable,
  canStart,
  canComplete,
  onStart,
  onComplete,
  onEdit,
  onCancel,
}: Readonly<ViewFooterProps>) {
  const { t } = useTranslation('trainer')
  if (!editable && !canStart && !canComplete) return null
  return (
    <Flex wrap="wrap" gap={2}>
      {canStart && (
        <Button type="button" variant="outline-white" onClick={onStart}>
          <Play size={14} aria-hidden="true" /> {t('sessionModal.btnStart')}
        </Button>
      )}
      {canComplete && (
        <Button type="button" variant="primary" onClick={onComplete}>
          <CheckCircle size={14} aria-hidden="true" /> {t('sessionModal.btnComplete')}
        </Button>
      )}
      {editable && (
        <Button type="button" variant="outline-white" onClick={onEdit}>
          <Pencil size={14} aria-hidden="true" /> {t('sessionModal.btnEdit')}
        </Button>
      )}
      {editable && (
        <Button type="button" variant="danger" onClick={onCancel}>
          <XCircle size={14} aria-hidden="true" /> {t('sessionModal.btnCancelSession')}
        </Button>
      )}
    </Flex>
  )
}
