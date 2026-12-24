import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { getApiError } from '@/lib/api-error'
import { toast } from '@/lib/toast'
import { todayInput } from '@/utils/date'
import { useAssignNutritionPlan } from '@/hooks/queries/useNutritionQueries'
import type { NutritionPlan } from '@/types/nutrition'
import type { TrainerStudentSummary } from '@/types/member'
import { Button, SubmitButton } from '@/components/ui/actions'
import { DatePickerInput, Form, FormField, Select, Textarea } from '@/components/ui/forms'
import { Flex } from '@/components/ui/layout'
import { Modal } from '@/components/ui/overlay'

export interface AssignNutritionModalProps {
  open: boolean
  plan?: NutritionPlan | null
  plans?: NutritionPlan[]
  fixedMemberId?: string
  fixedMemberName?: string
  students?: TrainerStudentSummary[]
  onClose: () => void
  onAssigned?: () => void
}

export function AssignNutritionModal({
  open,
  plan,
  plans = [],
  fixedMemberId,
  fixedMemberName,
  students = [],
  onClose,
  onAssigned,
}: Readonly<AssignNutritionModalProps>) {
  const { t } = useTranslation('trainer')
  const assignMutation = useAssignNutritionPlan()

  const [selectedPlanId, setSelectedPlanId] = useState('')
  const [selectedMemberId, setSelectedMemberId] = useState('')
  const [startDate, setStartDate] = useState(todayInput())
  const [notes, setNotes] = useState('')
  const [error, setError] = useState<string | undefined>()

  const effectivePlanId = plan?.planId ?? selectedPlanId
  const effectiveMemberId = fixedMemberId ?? selectedMemberId

  function resetAndClose() {
    setSelectedPlanId('')
    setSelectedMemberId('')
    setNotes('')
    setError(undefined)
    onClose()
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!effectivePlanId) {
      setError(t('nutrition.errors.planRequired', 'Vui lòng chọn giáo án dinh dưỡng'))
      return
    }
    if (!effectiveMemberId) {
      setError(t('nutrition.errors.studentRequired', 'Vui lòng chọn học viên'))
      return
    }
    if (!startDate) {
      setError(t('nutrition.errors.startDateRequired', 'Vui lòng chọn ngày bắt đầu'))
      return
    }

    try {
      const res = await assignMutation.mutateAsync({
        memberId: effectiveMemberId,
        dto: {
          planId: effectivePlanId,
          startDate,
          notes: notes.trim() || undefined,
        },
      })

      if (res.lineDeliveryStatus === 'sent') {
        toast.success(
          t('nutrition.toast.assignedWithLine', 'Đã gán giáo án dinh dưỡng và gửi đồng bộ Chat + LINE')
        )
      } else if (res.lineDeliveryStatus === 'not_linked') {
        toast.success(
          t(
            'nutrition.toast.assignedNoLine',
            'Đã gán giáo án dinh dưỡng (học viên chưa liên kết LINE)'
          )
        )
      } else {
        toast.success(t('nutrition.toast.assigned', 'Đã gán giáo án dinh dưỡng cho học viên'))
      }

      resetAndClose()
      onAssigned?.()
    } catch (err) {
      toast.error(getApiError(err, t('nutrition.errors.assignFailed', 'Không thể gán giáo án dinh dưỡng')))
    }
  }

  return (
    <Modal
      open={open}
      onClose={resetAndClose}
      size="md"
      title={t('nutrition.assignModal.title', 'Gán giáo án dinh dưỡng')}
      description={
        plan
          ? plan.name
          : fixedMemberName
            ? t('nutrition.assignModal.forStudent', 'Gán cho học viên {{name}}', {
                name: fixedMemberName,
              })
            : undefined
      }
    >
      <Form onSubmit={handleSubmit} noValidate className="space-y-4">
        {!plan ? (
          <FormField
            label={t('nutrition.fields.selectPlan', 'Giáo án dinh dưỡng (active)')}
            htmlFor="assign-nutrition-plan"
            required
          >
            <Select
              aria-label={t('nutrition.fields.selectPlan', 'Giáo án dinh dưỡng (active)')}
              value={selectedPlanId}
              onValueChange={(v) => {
                setSelectedPlanId(v)
                setError(undefined)
              }}
              placeholder={t('nutrition.fields.selectPlanPlaceholder', 'Chọn giáo án...')}
              options={plans.map((item) => ({
                value: item.planId,
                label: item.targetCalories ? `${item.name} (${item.targetCalories} kcal)` : item.name,
              }))}
            />
          </FormField>
        ) : null}

        {!fixedMemberId ? (
          <FormField
            label={t('nutrition.fields.student', 'Học viên phụ trách')}
            htmlFor="assign-nutrition-student"
            required
          >
            <Select
              aria-label={t('nutrition.fields.student', 'Học viên phụ trách')}
              value={selectedMemberId}
              onValueChange={(v) => {
                setSelectedMemberId(v)
                setError(undefined)
              }}
              placeholder={t('nutrition.fields.studentPlaceholder', 'Chọn học viên...')}
              options={students.map((student) => ({
                value: student.memberId,
                label: `${student.fullName} (${student.memberCode})`,
              }))}
            />
          </FormField>
        ) : null}

        <FormField
          label={t('nutrition.fields.startDate', 'Ngày bắt đầu')}
          required
        >
          <DatePickerInput
            aria-label={t('nutrition.fields.startDate', 'Ngày bắt đầu')}
            value={startDate}
            onChange={(v) => {
              setStartDate(v)
              setError(undefined)
            }}
            required
          />
        </FormField>

        <FormField
          label={t('nutrition.fields.notes', 'Ghi chú cho học viên')}
          htmlFor="assign-nutrition-notes"
        >
          <Textarea
            id="assign-nutrition-notes"
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={t('nutrition.fields.notesPlaceholder', 'Lưu ý uống nước, chia bữa...')}
          />
        </FormField>

        {error ? <p className="text-xs text-status-danger-fg">{error}</p> : null}

        <Flex justify="end" gap={2} className="pt-2 border-t border-line-subtle">
          <Button type="button" variant="outline-white" onClick={resetAndClose}>
            {t('nutrition.actions.cancel', 'Hủy')}
          </Button>
          <SubmitButton loading={assignMutation.isPending}>
            {t('nutrition.actions.assign', 'Gán giáo án')}
          </SubmitButton>
        </Flex>
      </Form>
    </Modal>
  )
}
