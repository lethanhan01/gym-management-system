import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Select, type SelectOption } from '@/components/ui/forms'
import type { TrainerStudentSummary } from '@/types/member'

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
  const options: SelectOption[] = useMemo(
    () => [
      { value: '', label: t('students.selectStudent') },
      ...students.map((student) => ({
        value: student.memberId,
        label: `${student.memberCode} - ${student.fullName}`,
      })),
    ],
    [students, t]
  )
  return (
    <Select
      id="trainer-student-combobox"
      ariaLabel={t('students.selectStudent')}
      value={value}
      onValueChange={onChange}
      disabled={disabled}
      options={options}
      placeholder={t('students.selectStudent')}
    />
  )
}
