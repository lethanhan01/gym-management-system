import { memo } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { formatDate } from '@/utils/date'
import type { TrainerStudentSummary } from '@/services/member.service'

interface ExpiringStudentLinkProps {
  student: TrainerStudentSummary
}

export const ExpiringStudentLink = memo(function ExpiringStudentLink({
  student,
}: ExpiringStudentLinkProps) {
  const { t } = useTranslation('trainer')
  return (
    <Link
      to={`/trainer/students/${student.memberId}`}
      className="block rounded-xl border border-line-subtle bg-surface-sunken hover:bg-action-accent-soft p-4 transition-colors"
    >
      <div className="font-semibold text-fg-primary">{student.fullName}</div>
      <div className="mt-1 text-xs font-medium text-status-warning-fg">
        {t('dashboard.expiring.expiresOn', { date: formatDate(student.activeSubscription?.endDate) })}
      </div>
    </Link>
  )
})
