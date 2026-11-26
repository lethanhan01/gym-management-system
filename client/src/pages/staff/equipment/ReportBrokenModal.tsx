import type { FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/actions'
import { Form, FormField, Textarea } from '@/components/ui/forms'
import { Modal } from '@/components/ui/overlay'

interface ReportBrokenModalProps {
  open: boolean
  equipmentName: string
  description: string
  reporting: boolean
  onDescriptionChange: (value: string) => void
  onClose: () => void
  onSubmit: (event: FormEvent) => void
}

export function ReportBrokenModal({
  open,
  equipmentName,
  description,
  reporting,
  onDescriptionChange,
  onClose,
  onSubmit,
}: Readonly<ReportBrokenModalProps>) {
  const { t } = useTranslation('staff')

  return (
    <Modal
      open={open}
      title={t('equipment.reportTitle', { name: equipmentName })}
      onClose={onClose}
      footer={
        <>
          <Button variant="outline-white" onClick={onClose}>
            {t('equipment.cancel')}
          </Button>
          <Button
            variant="primary"
            type="submit"
            form="report-form"
            loading={reporting}
            disabled={!description.trim()}
          >
            {t('equipment.sendReport')}
          </Button>
        </>
      }
    >
      <Form id="report-form" className="space-y-4" onSubmit={onSubmit}>
        <FormField label={t('equipment.incidentDesc')} htmlFor="equipment-incident-desc" required>
          <Textarea
            id="equipment-incident-desc"
            rows={4}
            value={description}
            onChange={(event) => onDescriptionChange(event.target.value)}
            placeholder={t('equipment.incidentPlaceholder')}
            required
          />
        </FormField>
      </Form>
    </Modal>
  )
}
