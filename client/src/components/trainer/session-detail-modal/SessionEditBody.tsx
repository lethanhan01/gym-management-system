import { useTranslation } from 'react-i18next'
import { Clock3 } from 'lucide-react'
import { toDateTimeLocalInput } from '@/utils/date'
import { Form, FormField, DateTimePickerInput, NumberInput, Select } from '@/components/ui/forms'
import type { SessionEditBodyProps } from './session-detail.types'

export function SessionEditBody({
  error,
  rooms,
  editRoomId,
  setEditRoomId,
  editStartTime,
  setEditStartTime,
  editDuration,
  setEditDuration,
  editEndTime,
  handleSaveEdit,
}: Readonly<SessionEditBodyProps>) {
  const { t } = useTranslation('trainer')

  return (
    <Form
      id="session-edit-form"
      onSubmit={handleSaveEdit}
      className="space-y-4"
    >
      {error && (
        <div className="rounded-xl border border-status-danger-border bg-status-danger-bg px-4 py-3 text-sm text-status-danger-fg">
          {error}
        </div>
      )}

      <FormField label={t('sessionModal.fieldRoom')} required fullWidth>
        <Select
          value={editRoomId}
          onValueChange={setEditRoomId}
          required
          placeholder={t('sessionModal.selectRoom')}
          aria-label={t('sessionModal.fieldRoom')}
          options={[
            { value: '', label: t('sessionModal.selectRoom') },
            ...rooms.map((room) => ({
              value: room.roomId,
              label: `${room.roomCode} - ${room.name} (${room.capacity} ${t('sessionModal.capacityUnit')})`,
            })),
          ]}
        />
      </FormField>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <span className="block rogym-field-label">{t('sessionModal.fieldStartTime')}</span>
          <DateTimePickerInput
            value={editStartTime}
            onChange={setEditStartTime}
            aria-label={t('sessionModal.fieldStartTime')}
          />
        </div>
        <FormField label={t('sessionModal.fieldDuration')} fullWidth>
          <NumberInput
            min={15}
            max={360}
            step={15}
            value={editDuration}
            onChange={(val) => setEditDuration(val)}
            required
            aria-label={t('sessionModal.fieldDuration')}
          />
        </FormField>
      </div>

      <div className="flex items-center gap-2 rounded-xl border border-line-subtle bg-surface-sunken p-3 text-sm text-fg-secondary">
        <Clock3 size={15} className="shrink-0 text-action-accent" aria-hidden="true" />
        {t('sessionModal.endTimePrefix')}{' '}
        {editEndTime ? toDateTimeLocalInput(editEndTime).replace('T', ' ') : t('sessionModal.endTimeUnknown')}
      </div>
    </Form>
  )
}
