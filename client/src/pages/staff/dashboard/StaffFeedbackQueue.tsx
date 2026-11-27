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
  if (type === 'facility') return t('feedback.facility')
  if (type === 'equipment') return t('feedback.equipment')
  return t('feedback.service')
}

function severityLabel(severity: string, t: TFunction<'staff'>) {
  if (severity === 'urgent') return t('feedback.severityUrgent')
  if (severity === 'high') return t('feedback.severityHigh')
  if (severity === 'medium') return t('feedback.severityMedium')
  if (severity === 'low') return t('feedback.severityLow')
  return severity
}

function severityTone(severity: string): 'danger' | 'warning' | 'neutral' {
  if (severity === 'urgent' || severity === 'high') return 'danger'
  if (severity === 'medium') return 'warning'
  return 'neutral'
}

const PendingFeedbackRow = memo(function PendingFeedbackRow({ feedback }: { feedback: Feedback }) {
  const { t } = useTranslation('staff')
  return (
    <li className="rounded-xl border border-line-subtle p-3">
      <Flex align="start" justify="between" className="gap-3">
        <p className="text-sm font-medium text-fg-primary line-clamp-2">{feedback.content}</p>
        <StatusBadge
          status={feedback.severity}
          label={severityLabel(feedback.severity, t)}
          tone={severityTone(feedback.severity)}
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
