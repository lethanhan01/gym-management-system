import { useTranslation } from 'react-i18next'
import { Modal } from '@/components/ui/overlay'
import { Button } from '@/components/ui/actions'
import type { WorkoutPlanDay, WorkoutPlanExercise } from '@/services/workout.service'

export type DeleteTarget =
  | { type: 'day'; day: WorkoutPlanDay }
  | { type: 'exercise'; day: WorkoutPlanDay; exercise: WorkoutPlanExercise }
  | null

interface DeleteTargetModalProps {
  deleteTarget: DeleteTarget
  submitting: boolean
  onClose: () => void
  onConfirm: () => void
}

export function DeleteTargetModal({
  deleteTarget,
  submitting,
  onClose,
  onConfirm,
}: Readonly<DeleteTargetModalProps>) {
  const { t } = useTranslation('trainer')

  return (
    <Modal
      open={Boolean(deleteTarget)}
      title={
        deleteTarget?.type === 'day'
          ? t('plans.builder.deleteModal.deleteDay')
          : t('plans.builder.deleteModal.deleteExercise')
      }
      onClose={onClose}
      footer={
        <>
          <Button
            variant="outline-white"
            onClick={onClose}
          >
            {t('plans.builder.deleteModal.cancel')}
          </Button>
          <Button
            variant="danger"
            disabled={submitting}
            onClick={onConfirm}
          >
            {submitting ? t('plans.builder.deleteModal.submitting') : t('plans.builder.deleteModal.submit')}
          </Button>
        </>
      }
    >
      <p className="text-sm leading-6 text-fg-secondary">
        {deleteTarget?.type === 'day'
          ? t('plans.builder.deleteModal.confirmDay')
          : t('plans.builder.deleteModal.confirmExercise')}
      </p>
    </Modal>
  )
}
