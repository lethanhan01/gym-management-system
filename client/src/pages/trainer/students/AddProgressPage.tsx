import { FormEvent, useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ButtonLink, SubmitButton } from '@/components/ui/actions'
import { DatePickerInput, Form, FormField, Input, Textarea } from '@/components/ui/forms'
import { Page, PageErrorState, PageHeader, PageSkeleton } from '@/components/ui/layout'
import { ArrowLeft, Calculator } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { getApiError } from '@/lib/api-error'
import { todayInput } from '@/utils/date'
import { memberService } from '@/services/member.service'
import type { TrainerStudentDetail } from '@/types/member'
import { toast } from '@/lib/toast'

export default function AddProgressPage() {
  const { t } = useTranslation('trainer')
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const [student, setStudent] = useState<TrainerStudentDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [weight, setWeight] = useState('')
  const [height, setHeight] = useState('')
  const [goal, setGoal] = useState('')
  const [notes, setNotes] = useState('')
  const [recordedAt, setRecordedAt] = useState(todayInput())

  useEffect(() => {
    memberService
      .getById({ memberId: id })
      .then(setStudent)
      .catch((err) => setError(getApiError(err, t('students.addProgress.error.loadFailed'))))
      .finally(() => setLoading(false))
  }, [id, t])

  const bmi = useMemo(() => {
    const weightValue = Number(weight)
    const heightValue = Number(height)
    if (weightValue <= 0 || heightValue <= 0) return null
    return weightValue / (heightValue / 100) ** 2
  }, [weight, height])

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const weightValue = Number(weight)
    if (!(weightValue > 0 && weightValue <= 500)) {
      setError(t('students.addProgress.error.invalidWeight'))
      return
    }
    if (bmi !== null && (bmi < 10 || bmi > 50)) {
      setError(t('students.addProgress.error.invalidBmi'))
      return
    }

    setSaving(true)
    setError(null)
    try {
      const recordedAtIso =
        recordedAt === todayInput()
          ? new Date().toISOString()
          : new Date(`${recordedAt}T12:00:00+07:00`).toISOString()
      await memberService.createProgress(id, {
        weight: weightValue,
        bmi: bmi ? Number(bmi.toFixed(2)) : undefined,
        goal: goal.trim() || undefined,
        notes: notes.trim() || undefined,
        recordedAt: recordedAtIso,
      })
      navigate(`/trainer/students/${id}?tab=progress`, { replace: true })
    } catch (err) {
      toast.error(getApiError(err, t('students.addProgress.error.saveFailed')), {
        action: { label: t('button.retry', { defaultValue: 'Thử lại' }), onClick: handleSubmit },
      })
    } finally {
      setSaving(false)
    }
  }

  return (
    <Page className="max-w-3xl">
      <PageHeader
        eyebrow={t('students.addProgress.eyebrow')}
        title={
          student
            ? t('students.addProgress.titleWith', { name: student.fullName })
            : t('students.addProgress.title')
        }
        actions={
          <ButtonLink
            variant="text-muted"
            to={`/trainer/students/${id}?tab=progress`}
          >
            <ArrowLeft size={15} /> {t('students.addProgress.back')}
          </ButtonLink>
        }
      />
      {loading ? (
        <PageSkeleton rows={3} />
      ) : error && !student ? (
        <PageErrorState message={error} />
      ) : (
        <Form className="rounded-2xl border border-border-default bg-surface-card space-y-5 p-6" noValidate onSubmit={handleSubmit}>
          <div className="grid gap-5 md:grid-cols-2">
            <FormField label={t('students.addProgress.fieldDate')} fullWidth>
              <DatePickerInput
                value={recordedAt}
                onChange={(value) => setRecordedAt(value)}
                max={todayInput()}
              />
            </FormField>
            <FormField label={t('students.addProgress.fieldWeight')} htmlFor="progress-weight" fullWidth required>
              <Input
                id="progress-weight"
                type="number"
                min="0.1"
                max="500"
                step="0.1"
                value={weight}
                onChange={(event) => setWeight(event.target.value)}
                required
              />
            </FormField>
            <FormField label={t('students.addProgress.fieldHeight')} htmlFor="progress-height" fullWidth>
              <Input
                id="progress-height"
                type="number"
                min="80"
                max="250"
                step="0.1"
                value={height}
                onChange={(event) => setHeight(event.target.value)}
              />
            </FormField>
            <div className="rounded-xl border border-line-accent-subtle bg-action-accent-soft p-4">
              <div className="flex items-center gap-2 text-sm text-fg-secondary">
                <Calculator size={16} className="text-action-accent" /> {t('students.addProgress.bmiLabel')}
              </div>
              <div className="mt-2 text-2xl font-bold text-fg-primary">
                {bmi ? bmi.toFixed(2) : '--'}
              </div>
              <div className="mt-1 text-xs text-fg-dim">
                {t('students.addProgress.bmiNote')}
              </div>
            </div>
          </div>
          <FormField label={t('students.addProgress.fieldGoal')} htmlFor="progress-goal" fullWidth>
            <Input
              id="progress-goal"
              value={goal}
              maxLength={255}
              onChange={(event) => setGoal(event.target.value)}
              placeholder={t('students.addProgress.goalPlaceholder')}
            />
          </FormField>
          <FormField label={t('students.addProgress.fieldNotes')} htmlFor="progress-notes" fullWidth>
            <Textarea
              id="progress-notes"
              className="min-h-32 resize-y"
              value={notes}
              maxLength={2000}
              onChange={(event) => setNotes(event.target.value)}
            />
          </FormField>
          <div className="flex justify-end gap-3">
            <ButtonLink
              variant="outline-white"
              to={`/trainer/students/${id}?tab=progress`}
            >
              {t('students.addProgress.cancel')}
            </ButtonLink>
            <SubmitButton loading={saving}>{t('students.addProgress.submit')}</SubmitButton>
          </div>
        </Form>
      )}
    </Page>
  )
}
