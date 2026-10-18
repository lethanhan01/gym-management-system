import { useTranslation } from 'react-i18next'
import { Select } from '@/components/ui'
import type { TrainerStudentSummary } from '@/services/member.service'

export interface StudentComboboxProps {
  students: TrainerStudentSummary[]
  value: string
  onChange: (value: string) => void
  disabled?: boolean
}

export function StudentCombobox({
  students,
  value,
  onChange,
  disabled,
}: Readonly<StudentComboboxProps>) {
  const { t } = useTranslation('trainer')
  return (
    <Select value={value} onValueChange={onChange} disabled={disabled}>
      <option value="">{t('students.selectStudent')}</option>
      {students.map((student) => (
        <option key={student.memberId} value={student.memberId}>
          {student.memberCode} - {student.fullName}
        </option>
      ))}
    </Select>
  )
}
