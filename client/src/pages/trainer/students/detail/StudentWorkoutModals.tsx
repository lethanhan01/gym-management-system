import { FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Button, SubmitButton } from '@/components/ui/actions'
import { DatePickerInput, Form, FormField, Select, Textarea } from '@/components/ui/forms'
import { Modal } from '@/components/ui/overlay'
import type { WorkoutPlan } from '@/types/workout'

interface StudentWorkoutModalsProps {
  plans: WorkoutPlan[]
  activePlanName?: string
  assignOpen: boolean
  onCloseAssign: () => void
  assignPlanId: string
  setAssignPlanId: (value: string) => void
  assignDate: string
  setAssignDate: (value: string) => void
  assignNotes: string
  setAssignNotes: (value: string) => void
  assigning: boolean
  onAssign: (event: FormEvent) => void
  unassignOpen: boolean
  onCloseUnassign: () => void
  unassigning: boolean
  onUnassign: () => void
}

export function StudentWorkoutModals({
  plans,
  activePlanName,
  assignOpen,
  onCloseAssign,
  assignPlanId,
  setAssignPlanId,
  assignDate,
  setAssignDate,
  assignNotes,
  setAssignNotes,
  assigning,
  onAssign,
  unassignOpen,
  onCloseUnassign,
  unassigning,
  onUnassign,
}: Readonly<StudentWorkoutModalsProps>) {
  const { t } = useTranslation('trainer')

  return (
    <>
      <Modal
        open={assignOpen}
        title={t('students.detail.assignModal.title')}
        onClose={onCloseAssign}
        footer={
          <>
            <Button variant="outline-white" onClick={onCloseAssign}>
              {t('students.detail.assignModal.cancel')}
            </Button>
            <SubmitButton form="assign-plan-form" loading={assigning} disabled={!assignPlanId}>
              {t('students.detail.assignModal.submit')}
            </SubmitButton>
          </>
        }
      >
        <Form id="assign-plan-form" className="space-y-4" noValidate onSubmit={onAssign}>
          <FormField label={t('students.detail.assignModal.fieldPlan')} htmlFor="assign-plan-select" required>
            <Select
              id="assign-plan-select"
              value={assignPlanId}
              onValueChange={setAssignPlanId}
              required
              options={[
                { value: '', label: t('students.detail.assignModal.selectPlan') },
                ...plans.map((plan) => ({
                  value: plan.planId,
                  label: plan.name,
                })),
              ]}
            />
          </FormField>
          <FormField label={t('students.detail.assignModal.fieldStartDate')}>
            <DatePickerInput value={assignDate} onChange={(value) => setAssignDate(value)} />
          </FormField>
          <FormField label={t('students.detail.assignModal.fieldNotes')} htmlFor="assign-plan-notes">
            <Textarea
              id="assign-plan-notes"
              className="min-h-24"
              value={assignNotes}
              onChange={(event) => setAssignNotes(event.target.value)}
            />
          </FormField>
          <p className="text-xs leading-5 text-status-warning-fg">
            {t('students.detail.assignModal.warning')}
          </p>
          <Button type="submit" variant="plain" className="hidden" aria-hidden="true" tabIndex={-1} />
        </Form>
      </Modal>

      <Modal
        open={unassignOpen}
        title={t('students.detail.unassignModal.title')}
        onClose={onCloseUnassign}
        footer={
          <>
            <Button variant="outline-white" onClick={onCloseUnassign} disabled={unassigning}>
              {t('students.detail.unassignModal.cancel')}
            </Button>
            <Button variant="danger" onClick={onUnassign} disabled={unassigning}>
              {unassigning
                ? t('students.detail.unassignModal.submitting')
                : t('students.detail.unassignModal.submit')}
            </Button>
          </>
        }
      >
        <p className="text-sm text-fg-secondary">
          {t('students.detail.unassignModal.confirm', { name: activePlanName ?? '' })}
        </p>
      </Modal>
    </>
  )
}
