import { useTranslation } from 'react-i18next'
import { DatePickerInput, FormField, Input } from '@/components/ui/forms'
import { Box } from '@/components/ui/layout'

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
}: PersonalInfoEditFieldsProps) {
  const { t } = useTranslation('member')

  return (
    <>
      <Box className="border-b border-border-default py-3">
        <FormField label={t('profile.fieldName')} required>
          <Input
            type="text"
            value={editFullName}
            onChange={(e) => setEditFullName(e.target.value)}
            placeholder="Nhập họ và tên"
            className="mt-1"
          />
        </FormField>
      </Box>

      <Box className="border-b border-border-default py-3">
        <FormField label={t('profile.fieldPhone')}>
          <Input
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
            value={editDateOfBirth}
            max={new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' })}
            onChange={(value) => setEditDateOfBirth(value)}
            className="mt-1"
          />
        </FormField>
      </Box>

      <Box className="border-b border-border-default py-3">
        <FormField label={t('profile.fieldAddress')}>
          <Input
            type="text"
            value={editAddress}
            onChange={(e) => setEditAddress(e.target.value)}
            placeholder="Số nhà, đường, quận, thành phố"
            className="mt-1"
          />
        </FormField>
      </Box>
    </>
  )
}
