import type { FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import type { Equipment, GymRoom } from '@/types/facility'
import { Button } from '@/components/ui/actions'
import { DatePickerInput, Form, FormField, Input, Select } from '@/components/ui/forms'
import { Grid } from '@/components/ui/layout'
import { Modal } from '@/components/ui/overlay'
import type { EquipmentFormState } from './useOwnerEquipment'

interface OwnerEquipmentFormModalProps {
  readonly open: boolean
  readonly editing: Equipment | null
  readonly form: EquipmentFormState
  readonly rooms: GymRoom[]
  readonly saving: boolean
  readonly formError: string | null
  readonly statusOptions: { value: string; label: string }[]
  readonly onClose: () => void
  readonly onSubmit: (event: FormEvent) => void
  readonly onFieldChange: <K extends keyof EquipmentFormState>(
    key: K,
    value: EquipmentFormState[K]
  ) => void
}

export function OwnerEquipmentFormModal({
  open,
  editing,
  form,
  rooms,
  saving,
  formError,
  statusOptions,
  onClose,
  onSubmit,
  onFieldChange,
}: OwnerEquipmentFormModalProps) {
  const { t } = useTranslation('owner')
  const { t: tCommon } = useTranslation('common')

  return (
    <Modal
      open={open}
      title={
        editing ? t('equipment.editTitle', { name: editing.name }) : t('equipment.createTitle')
      }
      onClose={onClose}
      footer={
        <>
          <Button variant="outline-white" onClick={onClose}>
            {tCommon('button.cancel')}
          </Button>
          <Button
            type="submit"
            form="equipment-form"
            variant="primary"
            loading={saving}
            disabled={!form.name.trim() || !form.roomId}
          >
            {editing ? t('equipment.saveChanges') : t('equipment.addEquipment')}
          </Button>
        </>
      }
    >
      <Form id="equipment-form" className="space-y-4" onSubmit={onSubmit}>
        {formError && (
          <p
            role="alert"
            className="rounded-xl border border-status-danger-border bg-status-danger-bg px-4 py-3 text-sm text-status-danger-fg"
          >
            {formError}
          </p>
        )}

        <FormField htmlFor="equipment-name" label={t('equipment.form.name')} required>
          <Input
            id="equipment-name"
            value={form.name}
            onChange={(e) => onFieldChange('name', e.target.value)}
            placeholder={t('equipment.form.namePlaceholder')}
            required
          />
        </FormField>

        <FormField htmlFor="equipment-room" label={t('equipment.form.room')} required>
          <Select
            id="equipment-room"
            value={form.roomId}
            onValueChange={(v) => onFieldChange('roomId', v)}
            required
            options={[
              { value: '', label: t('equipment.form.selectRoom') },
              ...rooms.map((r) => ({ value: r.roomId, label: r.name })),
            ]}
          />
        </FormField>

        <Grid cols={1} smCols={2} gap={4}>
          <FormField label={t('equipment.form.importDate')}>
            <DatePickerInput
              value={form.importDate}
              onChange={(value) => onFieldChange('importDate', value)}
              aria-label={t('equipment.form.importDate')}
            />
          </FormField>
          <FormField label={t('equipment.form.warrantyUntil')}>
            <DatePickerInput
              value={form.warrantyUntil}
              onChange={(value) => onFieldChange('warrantyUntil', value)}
              aria-label={t('equipment.form.warrantyUntil')}
            />
          </FormField>
        </Grid>

        {editing && (
          <FormField htmlFor="equipment-status" label={t('equipment.form.status')} required>
            <Select
              id="equipment-status"
              value={form.status}
              onValueChange={(v) => onFieldChange('status', v)}
              required
              options={statusOptions}
            />
          </FormField>
        )}
      </Form>
    </Modal>
  )
}
