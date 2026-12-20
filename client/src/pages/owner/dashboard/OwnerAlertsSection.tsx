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
import { Box, Flex, PageEmptyState } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'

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
      <p className="flex-1 text-sm">
        <strong className="font-semibold">{t('dashboard.equipmentAlert')}:</strong>{' '}
        {equipmentBroken > 0 && (
          <Text>{t('dashboard.brokenCount', { count: equipmentBroken })}</Text>
        )}{' '}
        {equipmentRepairing > 0 && (
          <Text>{t('dashboard.repairingCount', { count: equipmentRepairing })}</Text>
        )}
      </p>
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
      <header className="mb-5 flex items-center justify-between">
        <h2 className="text-lg font-bold text-content-primary">
          {t('dashboard.membersAndPackages')}
        </h2>
        <Link className="text-sm font-medium text-brand-secondary hover:underline" to="/owner/staff">
          {t('dashboard.viewDetail')}
        </Link>
      </header>
      <ul className="space-y-3">
        <li className="flex items-center justify-between rounded-xl border border-border-subtle bg-surface-subtle p-4">
          <Flex align="center" gap={3}>
            <Flex
              align="center"
              justify="center"
              className="h-9 w-9 rounded-xl bg-brand-secondary/15 text-brand-secondary"
            >
              <Users size={18} />
            </Flex>
            <Box>
              <p className="text-sm font-semibold text-content-primary">
                {t('dashboard.totalMembers')}
              </p>
              <p className="text-xs text-content-muted">{t('dashboard.systemWide')}</p>
            </Box>
          </Flex>
          <strong className="text-xl font-bold text-content-primary">{memberTotal}</strong>
        </li>
        <li className="flex items-center justify-between rounded-xl border border-border-subtle bg-surface-subtle p-4">
          <Flex align="center" gap={3}>
            <Flex
              align="center"
              justify="center"
              className="h-9 w-9 rounded-xl bg-brand-secondary/15 text-brand-secondary"
            >
              <Package size={18} />
            </Flex>
            <Box>
              <p className="text-sm font-semibold text-content-primary">
                {t('dashboard.activePackages')}
              </p>
              <p className="text-xs text-content-muted">{t('dashboard.activeStatus')}</p>
            </Box>
          </Flex>
          <strong className="text-xl font-bold text-content-primary">{totalPackages}</strong>
        </li>
      </ul>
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
    <li className="rounded-xl border border-border-subtle bg-surface-subtle p-3">
      <Flex align="start" justify="between" gap={3}>
        <p className="line-clamp-2 flex-1 text-sm font-medium text-content-primary">
          {feedback.content}
        </p>
        <Badge tone={FEEDBACK_SEVERITY_TONE[feedback.severity] ?? 'neutral'} size="xs">
          {severityLabel[feedback.severity]}
        </Badge>
      </Flex>
      <p className="mt-1 text-xs text-content-muted">
        <time dateTime={feedback.createdAt}>{formatDate(feedback.createdAt)}</time> ·{' '}
        {feedbackTypeLabel[feedback.feedbackType]}
      </p>
    </li>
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
      <header className="mb-5 flex items-center justify-between">
        <h2 className="text-lg font-bold text-content-primary">{t('dashboard.pendingFeedback')}</h2>
        <Link
          className="text-sm font-medium text-brand-secondary hover:underline"
          to="/owner/feedback"
        >
          {t('dashboard.allFeedback')}
        </Link>
      </header>
      {openFeedbacks.length === 0 ? (
        <PageEmptyState title={t('dashboard.noNewFeedback')} />
      ) : (
        <ul className="space-y-2">
          {openFeedbacks.map((fb) => (
            <OpenFeedbackItem key={fb.feedbackId} feedback={fb} />
          ))}
        </ul>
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
      <Text className="flex items-center gap-2 whitespace-nowrap">
        {icon} {label}
      </Text>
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
