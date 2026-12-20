import { useTranslation } from 'react-i18next'
import type { StaffProfile } from '@/types/staff'
import { Button } from '@/components/ui/actions'
import { Form, FormField, Select } from '@/components/ui/forms'
import { Modal } from '@/components/ui/overlay'
import { STAFF_SCHEDULE_SHIFTS, type StaffScheduleShift } from '@/utils/staff-schedule-calendar'

interface OwnerShiftModalProps {
  open: boolean
  selectedDate: string | null
  addShift: StaffScheduleShift
  addStaffId: string
  adding: boolean
  addError: string | null
  availableStaff: StaffProfile[]
  onShiftChange: (shift: StaffScheduleShift) => void
  onStaffChange: (staffId: string) => void
  onClose: () => void
  onSubmit: () => Promise<void>
}

export function OwnerShiftModal({
  open,
  selectedDate,
  addShift,
  addStaffId,
  adding,
  addError,
  availableStaff,
  onShiftChange,
  onStaffChange,
  onClose,
  onSubmit,
}: OwnerShiftModalProps) {
  const { t, i18n } = useTranslation('owner')
  const { t: tCommon } = useTranslation('common')

  const modalTitle = (() => {
    if (!selectedDate) return t('staffManagement.schedule.addStaffBtn')
    const locale = i18n.language === 'ja' ? 'ja-JP' : 'vi-VN'
    const dateStr = new Date(`${selectedDate}T00:00:00`).toLocaleDateString(locale, {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    })
    return t('staffManagement.schedule.modalTitle', { date: dateStr })
  })()

  return (
    <Modal
      open={open}
      title={modalTitle}
      onClose={onClose}
      size="md"
      footer={
        <>
          <Button type="button" variant="outline-white" onClick={onClose}>
            {tCommon('button.cancel')}
          </Button>
          <Button
            type="submit"
            form="add-schedule-form"
            variant="primary"
            loading={adding}
            disabled={!addStaffId}
          >
            {tCommon('button.add')}
          </Button>
        </>
      }
    >
      <Form
        id="add-schedule-form"
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault()
          void onSubmit()
        }}
      >
        {addError && (
          <p
            role="alert"
            className="rounded-xl border border-status-danger-border bg-status-danger-bg px-4 py-3 text-sm text-status-danger-fg"
          >
            {addError}
          </p>
        )}
        {availableStaff.length === 0 ? (
          <p className="text-sm text-content-muted">{t('staffManagement.schedule.allAssigned')}</p>
        ) : (
          <>
            <FormField
              htmlFor="schedule-add-shift"
              label={t('staffManagement.schedule.shiftLabel')}
              fullWidth
            >
              <Select
                id="schedule-add-shift"
                value={addShift}
                onValueChange={(value) => onShiftChange(value as StaffScheduleShift)}
                required
                options={STAFF_SCHEDULE_SHIFTS.map((shift) => ({
                  value: shift,
                  label: tCommon(`shift.${shift}` as const),
                }))}
              />
            </FormField>
            <FormField
              htmlFor="schedule-add-staff"
              label={t('staffManagement.schedule.staffLabel')}
              fullWidth
            >
              <Select
                id="schedule-add-staff"
                value={addStaffId}
                onValueChange={onStaffChange}
                required
                options={[
                  { value: '', label: t('staffManagement.schedule.selectStaff') },
                  ...availableStaff.map((staff) => ({
                    value: staff.staffId,
                    label: `${staff.fullName} (${staff.staffCode})`,
                  })),
                ]}
              />
            </FormField>
          </>
        )}
      </Form>
    </Modal>
  )
}
