import { useTranslation } from 'react-i18next'
import { FormField, Select } from '@/components/ui/forms'
import { VStack } from '@/components/ui/layout'
import type { FeedbackRoomOption, FeedbackEquipmentOption } from '@/types/feedback'

interface FacilityFeedbackFieldsProps {
  rooms: FeedbackRoomOption[]
  selectedRoomId: string
  onRoomChange: (id: string) => void
  availableEquipment: FeedbackEquipmentOption[]
  selectedEquipmentId: string
  onEquipmentChange: (id: string) => void
}

export function FacilityFeedbackFields({
  rooms,
  selectedRoomId,
  onRoomChange,
  availableEquipment,
  selectedEquipmentId,
  onEquipmentChange,
}: Readonly<FacilityFeedbackFieldsProps>) {
  const { t } = useTranslation('member')

  return (
    <VStack
      gap={4}
      className="rounded-xl border border-border-default bg-surface-card p-3.5 sm:p-5"
    >
      <FormField label={t('feedback.send.selectRoom')} required>
        <Select
          id="feedback-room-select"
          ariaLabel={t('feedback.send.selectRoom')}
          value={selectedRoomId}
          onChange={onRoomChange}
          required
          placeholder={`-- ${t('feedback.send.selectRoom')} --`}
          options={[
            { value: '', label: `-- ${t('feedback.send.selectRoom')} --` },
            ...rooms.map((rm) => ({
              value: rm.roomId,
              label: `${rm.name}${rm.roomType ? ` (${rm.roomType})` : ''}`,
            })),
          ]}
        />
      </FormField>

      {availableEquipment.length > 0 && (
        <FormField
          label={t('feedback.send.selectEquipment')}
          hint={t('feedback.send.selectEquipmentHint')}
        >
          <Select
            id="feedback-equipment-select"
            ariaLabel={t('feedback.send.selectEquipment')}
            value={selectedEquipmentId}
            onChange={onEquipmentChange}
            placeholder={`-- ${t('feedback.send.allRoomEquipment')} --`}
            options={[
              { value: '', label: `-- ${t('feedback.send.allRoomEquipment')} --` },
              ...availableEquipment.map((eq) => ({
                value: eq.equipmentId,
                label: `${eq.name} (${eq.equipmentCode})`,
              })),
            ]}
          />
        </FormField>
      )}
    </VStack>
  )
}
