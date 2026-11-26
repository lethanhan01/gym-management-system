import { useTranslation } from 'react-i18next'
import { DatePickerInput, FormField, Input } from '@/components/ui/forms'
import { Box } from '@/components/ui/layout'
import { toDateInput } from '@/utils/date'

export interface PersonalInfoEditFieldsProps {
  editFullName: string
  setEditFullName: (val: string) => void
  editPhone: string
  setEditPhone: (val: string) => void
  editDateOfBirth: string
  setEditDateOfBirth: (val: string) => void
  editAddress: string
  setEditAddress: (val: string) => void
}

export function PersonalInfoEditFields({
  editFullName,
  setEditFullName,
  editPhone,
  setEditPhone,
  editDateOfBirth,
  setEditDateOfBirth,
  editAddress,
  setEditAddress,
}: Readonly<PersonalInfoEditFieldsProps>) {
  const { t } = useTranslation('member')

  return (
    <>
      <Box className="border-b border-border-default py-3">
        <FormField label={t('profile.fieldName')} required>
          <Input
            aria-label={t('profile.fieldName')}
            type="text"
            value={editFullName}
            onChange={(e) => setEditFullName(e.target.value)}
            placeholder={t('profile.placeholderName')}
            className="mt-1"
          />
        </FormField>
      </Box>

      <Box className="border-b border-border-default py-3">
        <FormField label={t('profile.fieldPhone')}>
          <Input
            aria-label={t('profile.fieldPhone')}
            type="tel"
            value={editPhone}
            onChange={(e) => setEditPhone(e.target.value)}
            placeholder="0901234567"
            className="mt-1"
          />
        </FormField>
      </Box>

      <Box className="border-b border-border-default py-3">
        <FormField label={t('profile.fieldBirthday')}>
          <DatePickerInput
            aria-label={t('profile.fieldBirthday')}
            value={editDateOfBirth}
            max={toDateInput(new Date())}
            onChange={(value) => setEditDateOfBirth(value)}
            className="mt-1"
          />
        </FormField>
      </Box>

      <Box className="border-b border-border-default py-3">
        <FormField label={t('profile.fieldAddress')}>
          <Input
            aria-label={t('profile.fieldAddress')}
            type="text"
            value={editAddress}
            onChange={(e) => setEditAddress(e.target.value)}
            placeholder={t('profile.placeholderAddress')}
            className="mt-1"
          />
        </FormField>
      </Box>
    </>
  )
}
