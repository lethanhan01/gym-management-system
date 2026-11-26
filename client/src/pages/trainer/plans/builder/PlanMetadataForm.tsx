import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Form, FormField, Input } from '@/components/ui/forms'
import { SubmitButton } from '@/components/ui/actions'
import { Box } from '@/components/ui/layout'

interface PlanMetadataFormProps {
  name: string
  description: string
  readonly: boolean
  submitting: boolean
  onSave: (name: string, description: string) => Promise<void>
}

export function PlanMetadataForm({
  name: initialName,
  description: initialDescription,
  readonly,
  submitting,
  onSave,
}: Readonly<PlanMetadataFormProps>) {
  const { t } = useTranslation('trainer')
  const [name, setName] = useState(initialName)
  const [description, setDescription] = useState(initialDescription)

  return (
    <Form
      noValidate
      className="rounded-2xl border border-border-default bg-surface-card grid gap-4 p-6 lg:grid-cols-[1fr_1.5fr_auto]"
      onSubmit={(event) => {
        event.preventDefault()
        void onSave(name, description)
      }}
    >
      <FormField label={t('plans.builder.metadata.fieldName')} fullWidth required>
        <Input
          aria-label={t('plans.builder.metadata.fieldName')}
          value={name}
          onChange={(event) => setName(event.target.value)}
          disabled={readonly}
          required
        />
      </FormField>
      <FormField label={t('plans.builder.metadata.fieldDescription')} fullWidth>
        <Input
          aria-label={t('plans.builder.metadata.fieldDescription')}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          disabled={readonly}
        />
      </FormField>
      {!readonly && (
        <Box className="self-end">
          <SubmitButton loading={submitting} disabled={!name.trim()}>
            {t('plans.builder.metadata.save')}
          </SubmitButton>
        </Box>
      )}
    </Form>
  )
}
