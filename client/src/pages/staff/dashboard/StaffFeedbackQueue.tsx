import { memo } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import type { TFunction } from 'i18next'
import type { Feedback } from '@/types/feedback'
import { formatDate } from '@/utils/date'
import { StatusBadge } from '@/components/ui/data-display'
import { PageEmptyState } from '@/components/ui/layout'

function feedbackTypeLabel(type: string, t: TFunction<'staff'>) {
  if (type === 'staff') return t('feedback.staff')
  if (type === 'equipment') return t('feedback.equipment')
  return t('feedback.service')
}

const PendingFeedbackRow = memo(function PendingFeedbackRow({ feedback }: { feedback: Feedback }) {
  const { t } = useTranslation('staff')
  return (
    <div className="rounded-xl border border-line-subtle p-3">
      <div className="flex items-start justify-between gap-3">
        <div className="text-sm font-medium text-fg-primary line-clamp-2">{feedback.content}</div>
        <StatusBadge
          status={feedback.severity}
          tone={
            feedback.severity === 'high'
              ? 'danger'
              : feedback.severity === 'medium'
                ? 'warning'
                : 'neutral'
          }
        />
      </div>
      <div className="mt-1 text-xs text-fg-dim">
        {formatDate(feedback.createdAt)} · {feedbackTypeLabel(feedback.feedbackType, t)}
      </div>
    </div>
  )
})

interface StaffFeedbackQueueProps {
  readonly pendingFeedback: Feedback[]
}

export function StaffFeedbackQueue({ pendingFeedback }: StaffFeedbackQueueProps) {
  const { t } = useTranslation('staff')
  const visiblePendingFeedback = pendingFeedback.slice(0, 6)

  return (
    <section className="rogym-card rogym-card--compact p-6">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-lg font-bold text-fg-primary">{t('dashboard.pendingFeedbackSection')}</h2>
        <Link className="text-action-accent hover:underline text-sm" to="/staff/feedback">
          {t('dashboard.viewAll')}
        </Link>
      </div>
      {pendingFeedback.length === 0 ? (
        <PageEmptyState title={t('dashboard.noFeedback')} />
      ) : (
        <div className="space-y-2">
          {visiblePendingFeedback.map((fb) => (
            <PendingFeedbackRow key={fb.feedbackId} feedback={fb} />
          ))}
        </div>
      )}
    </section>
  )
}
