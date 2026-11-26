import { memo } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import type { TFunction } from 'i18next'
import type { Feedback } from '@/types/feedback'
import { formatDate } from '@/utils/date'
import { StatusBadge } from '@/components/ui/data-display'
import { Flex, PageEmptyState } from '@/components/ui/layout'

function feedbackTypeLabel(type: string, t: TFunction<'staff'>) {
  if (type === 'staff') return t('feedback.staff')
  if (type === 'equipment') return t('feedback.equipment')
  return t('feedback.service')
}

const PendingFeedbackRow = memo(function PendingFeedbackRow({ feedback }: { feedback: Feedback }) {
  const { t } = useTranslation('staff')
  return (
    <li className="rounded-xl border border-line-subtle p-3">
      <Flex align="start" justify="between" className="gap-3">
        <p className="text-sm font-medium text-fg-primary line-clamp-2">{feedback.content}</p>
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
      </Flex>
      <p className="mt-1 text-xs text-fg-dim">
        {formatDate(feedback.createdAt)} · {feedbackTypeLabel(feedback.feedbackType, t)}
      </p>
    </li>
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
      <header className="mb-5 flex items-center justify-between">
        <h2 className="text-lg font-bold text-fg-primary">{t('dashboard.pendingFeedbackSection')}</h2>
        <Link className="text-action-accent hover:underline text-sm" to="/staff/feedback">
          {t('dashboard.viewAll')}
        </Link>
      </header>
      {pendingFeedback.length === 0 ? (
        <PageEmptyState title={t('dashboard.noFeedback')} />
      ) : (
        <ul className="space-y-2">
          {visiblePendingFeedback.map((fb) => (
            <PendingFeedbackRow key={fb.feedbackId} feedback={fb} />
          ))}
        </ul>
      )}
    </section>
  )
}
