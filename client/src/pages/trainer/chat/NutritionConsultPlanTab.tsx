import { useTranslation } from 'react-i18next'
import type { NutritionPlan } from '@/types/nutrition'
import { Checkbox, DatePickerInput, FormField, Select, Textarea } from '@/components/ui/forms'
import { Box } from '@/components/ui/layout'

interface NutritionConsultPlanTabProps {
  readonly activePlans: NutritionPlan[]
  readonly planId: string
  readonly planError?: string
  readonly assignPlanToMember: boolean
  readonly startDate: string
  readonly startDateError?: string
  readonly notes: string
  readonly onChangePlanId: (value: string) => void
  readonly onChangeAssignPlan: (checked: boolean) => void
  readonly onChangeStartDate: (value: string) => void
  readonly onChangeNotes: (value: string) => void
}

export function NutritionConsultPlanTab({
  activePlans,
  planId,
  planError,
  assignPlanToMember,
  startDate,
  startDateError,
  notes,
  onChangePlanId,
  onChangeAssignPlan,
  onChangeStartDate,
  onChangeNotes,
}: NutritionConsultPlanTabProps) {
  const { t } = useTranslation('chat')

  return (
    <Box className="space-y-3">
      <FormField
        label={t('nutritionConsult.selectPlanLabel', 'Chọn giáo án dinh dưỡng (đang kích hoạt)')}
        required
        error={planError}
      >
        <Select
          aria-label={t(
            'nutritionConsult.selectPlanLabel',
            'Chọn giáo án dinh dưỡng (đang kích hoạt)'
          )}
          value={planId}
          onValueChange={onChangePlanId}
          placeholder={t('nutritionConsult.selectPlanPlaceholder', 'Chọn giáo án...')}
          options={activePlans.map((plan) => ({
            value: plan.planId,
            label: plan.targetCalories ? `${plan.name} (${plan.targetCalories} kcal)` : plan.name,
          }))}
        />
      </FormField>

      <Checkbox
        checked={assignPlanToMember}
        onCheckedChange={onChangeAssignPlan}
        label={t(
          'nutritionConsult.assignCheckbox',
          'Đồng thời gán giáo án này làm giáo án hiện tại của học viên'
        )}
        description={t(
          'nutritionConsult.assignCheckboxDesc',
          'Nếu bỏ chọn, hệ thống chỉ gửi thẻ gợi ý tóm tắt vào Chat và LINE.'
        )}
      />

      {assignPlanToMember ? (
        <FormField
          label={t('nutritionConsult.startDateLabel', 'Ngày bắt đầu áp dụng')}
          required
          error={startDateError}
        >
          <DatePickerInput
            aria-label={t('nutritionConsult.startDateLabel', 'Ngày bắt đầu áp dụng')}
            value={startDate}
            onChange={onChangeStartDate}
            required
            error={startDateError}
          />
        </FormField>
      ) : null}

      <FormField
        label={t('nutritionConsult.notesLabel', 'Ghi chú kèm theo')}
        htmlFor="nutrition-consult-notes"
      >
        <Textarea
          id="nutrition-consult-notes"
          rows={3}
          value={notes}
          onChange={(e) => onChangeNotes(e.target.value)}
          placeholder={t('nutritionConsult.notesPlaceholder', 'Ghi chú cho học viên...')}
        />
      </FormField>
    </Box>
  )
}
