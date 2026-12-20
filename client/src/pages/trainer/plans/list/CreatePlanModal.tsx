import { FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Modal } from '@/components/ui/overlay'
import { Button, SubmitButton } from '@/components/ui/actions'
import { Form, FormField, Input, Textarea } from '@/components/ui/forms'

interface CreatePlanModalProps {
  open: boolean
  name: string
  setName: (name: string) => void
  description: string
  setDescription: (desc: string) => void
  submitting: boolean
  onClose: () => void
  onSubmit: (event: FormEvent) => void
}

export function CreatePlanModal({
  open,
  name,
  setName,
  description,
  setDescription,
  submitting,
  onClose,
  onSubmit,
}: Readonly<CreatePlanModalProps>) {
  const { t } = useTranslation('trainer')

  return (
    <Modal
      open={open}
      title={t('plans.workout.createModal.title')}
      onClose={onClose}
      footer={
        <>
          <Button variant="outline-white" onClick={onClose}>
            {t('plans.workout.createModal.cancel')}
          </Button>
          <SubmitButton
            form="create-plan-form"
            loading={submitting}
            disabled={!name.trim()}
          >
            {t('plans.workout.createModal.submit')}
          </SubmitButton>
        </>
      }
    >
      <Form id="create-plan-form" className="space-y-4" noValidate onSubmit={onSubmit}>
        <FormField label={t('plans.workout.createModal.fieldName')} required>
          <Input
            aria-label={t('plans.workout.createModal.fieldName')}
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={100}
            required
          />
        </FormField>
        <FormField label={t('plans.workout.createModal.fieldDescription')}>
          <Textarea
            aria-label={t('plans.workout.createModal.fieldDescription')}
            rows={4}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
        </FormField>
      </Form>
    </Modal>
  )
}
