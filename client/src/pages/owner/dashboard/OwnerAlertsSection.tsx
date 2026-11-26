import { memo, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { ArrowRight, Package, Shield, TrendingUp, Users } from 'lucide-react'
import { formatDate } from '@/utils/date'
import { FEEDBACK_SEVERITY_TONE } from '@/lib/owner-constants'
import type { Feedback } from '@/types/feedback'
import { ButtonLink } from '@/components/ui/actions'
import { Badge } from '@/components/ui/data-display'
import { Alert } from '@/components/ui/feedback'
import { PageEmptyState } from '@/components/ui/layout'

export const EquipmentAlert = memo(function EquipmentAlert({
  equipmentBroken,
  equipmentRepairing,
}: {
  equipmentBroken: number
  equipmentRepairing: number
}) {
  const { t } = useTranslation('owner')
  return (
    <Alert tone="danger">
      <div className="flex-1 text-sm">
        <span className="font-semibold">{t('dashboard.equipmentAlert')}: </span>
        {equipmentBroken > 0 && (
          <span>{t('dashboard.brokenCount', { count: equipmentBroken })} </span>
        )}
        {equipmentRepairing > 0 && (
          <span>{t('dashboard.repairingCount', { count: equipmentRepairing })}</span>
        )}
      </div>
    </Alert>
  )
})

export const MemberPackageSummary = memo(function MemberPackageSummary({
  memberTotal,
  totalPackages,
}: {
  memberTotal: number
  totalPackages: number
}) {
  const { t } = useTranslation('owner')
  return (
    <section className="rogym-card rogym-card--compact p-6">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-lg font-bold text-content-primary">
          {t('dashboard.membersAndPackages')}
        </h2>
        <Link className="text-sm font-medium text-brand-secondary hover:underline" to="/owner/staff">
          {t('dashboard.viewDetail')}
        </Link>
      </div>
      <div className="space-y-3">
        <div className="flex items-center justify-between rounded-xl border border-border-subtle bg-surface-subtle p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-secondary/15 text-brand-secondary">
              <Users size={18} />
            </div>
            <div>
              <div className="text-sm font-semibold text-content-primary">
                {t('dashboard.totalMembers')}
              </div>
              <div className="text-xs text-content-muted">{t('dashboard.systemWide')}</div>
            </div>
          </div>
          <div className="text-xl font-bold text-content-primary">{memberTotal}</div>
        </div>
        <div className="flex items-center justify-between rounded-xl border border-border-subtle bg-surface-subtle p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-secondary/15 text-brand-secondary">
              <Package size={18} />
            </div>
            <div>
              <div className="text-sm font-semibold text-content-primary">
                {t('dashboard.activePackages')}
              </div>
              <div className="text-xs text-content-muted">{t('dashboard.activeStatus')}</div>
            </div>
          </div>
          <div className="text-xl font-bold text-content-primary">{totalPackages}</div>
        </div>
      </div>
    </section>
  )
})

const OpenFeedbackItem = memo(function OpenFeedbackItem({ feedback }: { feedback: Feedback }) {
  const { t } = useTranslation('owner')
  const severityLabel = {
    low: t('dashboard.severity.low'),
    medium: t('dashboard.severity.medium'),
    high: t('dashboard.severity.high'),
  }
  const feedbackTypeLabel: Record<string, string> = {
    staff: t('dashboard.feedbackType.staff'),
    facility: t('dashboard.feedbackType.facility', { defaultValue: 'Cơ sở vật chất' }),
    equipment: t('dashboard.feedbackType.equipment'),
    service: t('dashboard.feedbackType.service'),
  }

  return (
    <div className="rounded-xl border border-border-subtle bg-surface-subtle p-3">
      <div className="flex items-start justify-between gap-3">
        <div className="line-clamp-2 flex-1 text-sm font-medium text-content-primary">
          {feedback.content}
        </div>
        <Badge tone={FEEDBACK_SEVERITY_TONE[feedback.severity] ?? 'neutral'} size="xs">
          {severityLabel[feedback.severity]}
        </Badge>
      </div>
      <div className="mt-1 text-xs text-content-muted">
        {formatDate(feedback.createdAt)} · {feedbackTypeLabel[feedback.feedbackType]}
      </div>
    </div>
  )
})

export const OpenFeedbackSection = memo(function OpenFeedbackSection({
  openFeedbacks,
}: {
  openFeedbacks: Feedback[]
}) {
  const { t } = useTranslation('owner')
  return (
    <section className="rogym-card rogym-card--compact p-6">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-lg font-bold text-content-primary">{t('dashboard.pendingFeedback')}</h2>
        <Link
          className="text-sm font-medium text-brand-secondary hover:underline"
          to="/owner/feedback"
        >
          {t('dashboard.allFeedback')}
        </Link>
      </div>
      {openFeedbacks.length === 0 ? (
        <PageEmptyState title={t('dashboard.noNewFeedback')} />
      ) : (
        <div className="space-y-2">
          {openFeedbacks.map((fb) => (
            <OpenFeedbackItem key={fb.feedbackId} feedback={fb} />
          ))}
        </div>
      )}
    </section>
  )
})

const QuickLink = memo(function QuickLink({
  to,
  label,
  icon,
}: {
  to: string
  label: string
  icon: ReactNode
}) {
  return (
    <ButtonLink
      variant="outline"
      fullWidth
      rightIcon={<ArrowRight size={15} />}
      className="justify-between py-4"
      to={to}
    >
      <span className="flex items-center gap-2 whitespace-nowrap">
        {icon} {label}
      </span>
    </ButtonLink>
  )
})

export const OwnerQuickLinks = memo(function OwnerQuickLinks() {
  const { t } = useTranslation('owner')
  const quickLinks = [
    { to: '/owner/staff', label: t('dashboard.staffManagement'), icon: <Users size={16} /> },
    { to: '/owner/rbac/groups', label: t('dashboard.permissions'), icon: <Shield size={16} /> },
    { to: '/owner/packages', label: t('dashboard.packages'), icon: <Package size={16} /> },
    { to: '/owner/revenue', label: t('dashboard.reports'), icon: <TrendingUp size={16} /> },
  ]

  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {quickLinks.map((link) => (
        <QuickLink key={link.to} {...link} />
      ))}
    </section>
  )
})
