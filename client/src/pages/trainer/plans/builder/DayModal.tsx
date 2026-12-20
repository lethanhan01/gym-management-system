import { FormEvent, RefObject } from 'react'
import { useTranslation } from 'react-i18next'
import { Modal } from '@/components/ui/overlay'
import { Button, SubmitButton } from '@/components/ui/actions'
import { Form, FormField, Input, Select, Textarea } from '@/components/ui/forms'
import { Grid } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'
import { NumberField } from '@/components/workout/PlanBuilderUI'
import type { WorkoutPlanDay } from '@/types/workout'

interface DayModalProps {
  open: boolean
  editingDay: WorkoutPlanDay | null
  weekNumber: number
  setWeekNumber: (n: number) => void
  dayOfWeek: number
  setDayOfWeek: (n: number) => void
  dayNumber: number
  setDayNumber: (n: number) => void
  dayName: string
  setDayName: (s: string) => void
  dayNotes: string
  setDayNotes: (s: string) => void
  dayLabels: string[]
  submitting: boolean
  dayNameInputRef: RefObject<HTMLInputElement | null>
  onClose: () => void
  onSubmit: (event: FormEvent) => void
}

export function DayModal({
  open,
  editingDay,
  weekNumber,
  setWeekNumber,
  dayOfWeek,
  setDayOfWeek,
  dayNumber,
  setDayNumber,
  dayName,
  setDayName,
  dayNotes,
  setDayNotes,
  dayLabels,
  submitting,
  dayNameInputRef,
  onClose,
  onSubmit,
}: Readonly<DayModalProps>) {
  const { t } = useTranslation('trainer')

  return (
    <Modal
      open={open}
      title={editingDay ? t('plans.builder.dayModal.editTitle') : t('plans.builder.dayModal.createTitle')}
      onClose={onClose}
      footer={
        <>
          <Button
            variant="outline-white"
            onClick={onClose}
          >
            {t('plans.builder.dayModal.cancel')}
          </Button>
          <SubmitButton form="plan-day-form" loading={submitting} disabled={!dayName.trim()}>
            {t('plans.builder.dayModal.submit')}
          </SubmitButton>
        </>
      }
    >
      <Form id="plan-day-form" className="space-y-4" noValidate onSubmit={onSubmit}>
        <Grid gap={4} mdCols={3}>
          <NumberField label={t('plans.builder.dayModal.fieldWeek')} min={1} value={weekNumber} onChange={setWeekNumber} />
          <label className="block space-y-2">
            <Text className="rogym-field-label">{t('plans.builder.dayModal.fieldDayOfWeek')}</Text>
            <Select
              aria-label={t('plans.builder.dayModal.fieldDayOfWeek')}
              value={String(dayOfWeek)}
              onValueChange={(value) => setDayOfWeek(Number(value))}
              options={dayLabels.slice(1).map((label, index) => ({
                value: String(index + 1),
                label,
              }))}
            />
          </label>
          <NumberField label={t('plans.builder.dayModal.fieldDayNumber')} min={1} value={dayNumber} onChange={setDayNumber} />
        </Grid>
        <FormField label={t('plans.builder.dayModal.fieldName')} fullWidth required>
          <Input
            aria-label={t('plans.builder.dayModal.fieldName')}
            ref={dayNameInputRef}
            value={dayName}
            onChange={(event) => setDayName(event.target.value)}
            maxLength={100}
            required
          />
        </FormField>
        <FormField label={t('plans.builder.dayModal.fieldNotes')} fullWidth>
          <Textarea
            aria-label={t('plans.builder.dayModal.fieldNotes')}
            className="min-h-24"
            value={dayNotes}
            onChange={(event) => setDayNotes(event.target.value)}
          />
        </FormField>
      </Form>
    </Modal>
  )
}
