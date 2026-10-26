import { FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Modal } from '@/components/ui/overlay'
import { Button, SubmitButton } from '@/components/ui/actions'
import { DatePickerInput, Form, FormField, Textarea } from '@/components/ui/forms'
import { StudentCombobox } from '@/components/trainer/StudentCombobox'
import type { TrainerStudentSummary } from '@/services/member.service'
import type { WorkoutPlan } from '@/services/workout.service'

interface AssignStudentModalProps {
  assignPlan: WorkoutPlan | null
  memberId: string
  setMemberId: (id: string) => void
  startDate: string
  setStartDate: (date: string) => void
  assignNotes: string
  setAssignNotes: (notes: string) => void
  students: TrainerStudentSummary[]
  submitting: boolean
  onClose: () => void
  onSubmit: (event: FormEvent) => void
}

export function AssignStudentModal({
  assignPlan,
  memberId,
  setMemberId,
  startDate,
  setStartDate,
  assignNotes,
  setAssignNotes,
  students,
  submitting,
  onClose,
  onSubmit,
}: Readonly<AssignStudentModalProps>) {
  const { t } = useTranslation('trainer')

  return (
    <Modal
      open={Boolean(assignPlan)}
      title={t('plans.workout.assignModal.title', { name: assignPlan?.name ?? '' })}
      onClose={onClose}
      footer={
        <>
          <Button variant="outline-white" onClick={onClose}>
            {t('plans.workout.assignModal.cancel')}
          </Button>
          <SubmitButton
            form="assign-plan-list-form"
            loading={submitting}
            disabled={!memberId}
          >
            {t('plans.workout.assignModal.submit')}
          </SubmitButton>
        </>
      }
    >
      <Form id="assign-plan-list-form" className="space-y-4" noValidate onSubmit={onSubmit}>
        <FormField label={t('plans.workout.assignModal.fieldStudent')} required>
          <StudentCombobox students={students} value={memberId} onChange={setMemberId} />
        </FormField>
        <FormField label={t('plans.workout.assignModal.fieldStartDate')} required>
          <DatePickerInput
            aria-label={t('plans.workout.assignModal.fieldStartDate')}
            value={startDate}
            onChange={(value) => setStartDate(value)}
          />
        </FormField>
        <FormField label={t('plans.workout.assignModal.fieldNotes')}>
          <Textarea
            aria-label={t('plans.workout.assignModal.fieldNotes')}
            rows={3}
            value={assignNotes}
            onChange={(event) => setAssignNotes(event.target.value)}
          />
        </FormField>
        <p className="text-xs leading-5 text-status-warning-fg">
          {t('plans.workout.assignModal.warning')}
        </p>
      </Form>
    </Modal>
  )
}
