import { useTranslation } from 'react-i18next'
import type { NutritionPlanMeal, NutritionScheduleMode } from '@/types/nutrition'
import { Modal } from '@/components/ui/overlay'
import { MealFormBody } from './MealFormBody'

export interface MealFormModalProps {
  open: boolean
  planId: string
  scheduleMode: NutritionScheduleMode
  dayOfWeek: number | null
  editingMeal: NutritionPlanMeal | null
  onClose: () => void
}

export function MealFormModal({
  open,
  planId,
  scheduleMode,
  dayOfWeek,
  editingMeal,
  onClose,
}: Readonly<MealFormModalProps>) {
  const { t } = useTranslation('trainer')

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title={
        editingMeal
          ? t('nutrition.mealModal.editTitle', 'Chỉnh sửa bữa ăn')
          : t('nutrition.mealModal.addTitle', 'Thêm bữa ăn mới')
      }
    >
      {open ? (
        <MealFormBody
          key={editingMeal?.mealId ?? 'new'}
          planId={planId}
          scheduleMode={scheduleMode}
          dayOfWeek={dayOfWeek}
          editingMeal={editingMeal}
          onClose={onClose}
        />
      ) : null}
    </Modal>
  )
}
