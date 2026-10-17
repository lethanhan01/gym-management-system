import { memo, useEffect, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import {
  Users,
  Package,
  MessageSquare,
  Wrench,
  TrendingUp,
  ArrowRight,
  AlertTriangle,
  Shield,
} from 'lucide-react'
import { getApiError } from '@/lib/api-error'
import { formatDate } from '@/lib/date'
import { FEEDBACK_SEVERITY_TONE } from '@/lib/owner-constants'
import { useAuthStore } from '@/stores/authStore'
import { feedbackService, type Feedback } from '@/services/feedback.service'
import { memberService } from '@/services/member.service'
import packageService from '@/services/package.service'
import { facilityService } from '@/services/facility.service'
import { Badge, ButtonLink } from '@/components/ui'
import {
  OwnerEmptyState,
  OwnerErrorState,
  OwnerPage,
  OwnerPageHeader,
  OwnerSkeleton,
  OwnerStatCard,
} from '@/components/OwnerUI'

const OwnerReportAction = memo(function OwnerReportAction() {
  const { t } = useTranslation('owner')
  return (
    <ButtonLink variant="primary" leftIcon={<TrendingUp size={16} />} to="/owner/revenue">
      {t('dashboard.viewReports')}
    </ButtonLink>
  )
})

const EquipmentAlert = memo(function EquipmentAlert({
  equipmentBroken,
  equipmentRepairing,
}: {
  equipmentBroken: number
  equipmentRepairing: number
}) {
  const { t } = useTranslation('owner')
  return (
    <div className="flex items-center gap-4 rounded-xl border border-status-danger-border bg-status-danger-bg px-4 py-3 text-sm text-status-danger-fg">
      <AlertTriangle size={20} className="shrink-0 text-status-danger-fg" />
      <div className="flex-1 text-sm">
        <span className="font-semibold">{t('dashboard.equipmentAlert')}: </span>
        {equipmentBroken > 0 && (
          <span>{t('dashboard.brokenCount', { count: equipmentBroken })} </span>
        )}
        {equipmentRepairing > 0 && (
          <span>{t('dashboard.repairingCount', { count: equipmentRepairing })}</span>
        )}
      </div>
    </div>
  )
})

const MemberPackageSummary = memo(function MemberPackageSummary({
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
        <h2 className="text-lg font-bold text-content-primary">{t('dashboard.membersAndPackages')}</h2>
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
              <div className="text-sm font-semibold text-content-primary">{t('dashboard.totalMembers')}</div>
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
        <div className="text-sm font-medium text-content-primary line-clamp-2 flex-1">{feedback.content}</div>
        <Badge
          tone={FEEDBACK_SEVERITY_TONE[feedback.severity] ?? 'neutral'}
          size="xs"
        >
          {severityLabel[feedback.severity]}
        </Badge>
      </div>
      <div className="mt-1 text-xs text-content-muted">
        {formatDate(feedback.createdAt)} · {feedbackTypeLabel[feedback.feedbackType]}
      </div>
    </div>
  )
})

export default function OwnerDashboardPage() {
  const { t } = useTranslation('owner')
  const { t: tCommon } = useTranslation('common')
  const user = useAuthStore((s) => s.user)

  const QUICK_LINKS = [
    { to: '/owner/staff', label: t('dashboard.staffManagement'), icon: <Users size={16} /> },
    { to: '/owner/rbac/groups', label: t('dashboard.permissions'), icon: <Shield size={16} /> },
    { to: '/owner/packages', label: t('dashboard.packages'), icon: <Package size={16} /> },
    { to: '/owner/revenue', label: t('dashboard.reports'), icon: <TrendingUp size={16} /> },
  ]

  const [memberTotal, setMemberTotal] = useState(0)
  const [openFeedbacks, setOpenFeedbacks] = useState<Feedback[]>([])
  const [openFeedbackCount, setOpenFeedbackCount] = useState(0)
  const [totalPackages, setTotalPackages] = useState(0)
  const [equipmentBroken, setEquipmentBroken] = useState(0)
  const [equipmentRepairing, setEquipmentRepairing] = useState(0)

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    Promise.all([
      memberService.list({ pageSize: 1 }),
      feedbackService.list({ status: 'open', pageSize: 100 }),
      packageService.list({ pageSize: 1, status: 'active' }),
      facilityService.listEquipment({ status: 'broken', pageSize: 1 }),
      facilityService.listEquipment({ status: 'repairing', pageSize: 1 }),
    ])
      .then(([members, feedbacks, packages, brokenEq, repairingEq]) => {
        setMemberTotal(members.total)
        setOpenFeedbacks(feedbacks.data.slice(0, 5))
        setOpenFeedbackCount(feedbacks.total)
        setTotalPackages(packages.meta?.total ?? 0)
        setEquipmentBroken(brokenEq.total)
        setEquipmentRepairing(repairingEq.total)
      })
      .catch((err) => setError(getApiError(err, tCommon('error.loadFailed'))))
      .finally(() => setLoading(false))
  }, [tCommon])

  return (
    <OwnerPage>
      <OwnerPageHeader
        eyebrow={t('dashboard.title')}
        title={t('dashboard.greeting', { name: user?.fullName ?? 'Owner' })}
        description={t('dashboard.subtitle')}
        actions={<OwnerReportAction />}
      />

      {loading ? (
        <OwnerSkeleton rows={6} />
      ) : error ? (
        <OwnerErrorState message={error} />
      ) : (
        <>
          {/* KPI Cards — 1 cột mobile, 2 cột sm, 4 cột lg */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 lg:grid-cols-4">
            <OwnerStatCard
              icon={<Users size={20} />}
              label={t('dashboard.totalMembers')}
              value={memberTotal}
              hint={t('dashboard.membersInSystem')}
              accent
              to="/staff/members"
            />
            <OwnerStatCard
              icon={<Package size={20} />}
              label={t('dashboard.activePackages')}
              value={totalPackages}
              hint={t('dashboard.activePackagesInSystem')}
              to="/owner/packages"
            />
            <OwnerStatCard
              icon={<MessageSquare size={20} />}
              label={t('dashboard.feedbackPending')}
              value={openFeedbackCount}
              hint={
                openFeedbackCount > 0 ? t('dashboard.needsAttention') : t('dashboard.allHandled')
              }
              accent={openFeedbackCount > 0}
              to="/owner/feedback"
            />
            <OwnerStatCard
              icon={<Wrench size={20} />}
              label={t('dashboard.equipmentBrokenRepairing')}
              value={equipmentBroken + equipmentRepairing}
              hint={
                equipmentBroken + equipmentRepairing > 0
                  ? t('dashboard.equipmentAlertDetails', {
                      broken: equipmentBroken,
                      repairing: equipmentRepairing,
                    })
                  : t('dashboard.allEquipmentOk')
              }
              accent={equipmentBroken + equipmentRepairing > 0}
              to="/owner/equipment"
            />
          </div>

          {/* Equipment Alert */}
          {(equipmentBroken > 0 || equipmentRepairing > 0) && (
            <EquipmentAlert
              equipmentBroken={equipmentBroken}
              equipmentRepairing={equipmentRepairing}
            />
          )}

          {/* Bottom 2-col grid */}
          <div className="grid gap-5 xl:grid-cols-[1.4fr_1fr]">
            {/* Member summary */}
            <MemberPackageSummary memberTotal={memberTotal} totalPackages={totalPackages} />

            {/* Open feedback */}
            <section className="rogym-card rogym-card--compact p-6">
              <div className="mb-5 flex items-center justify-between">
                <h2 className="text-lg font-bold text-content-primary">{t('dashboard.pendingFeedback')}</h2>
                <Link className="text-sm font-medium text-brand-secondary hover:underline" to="/owner/feedback">
                  {t('dashboard.allFeedback')}
                </Link>
              </div>
              {openFeedbacks.length === 0 ? (
                <OwnerEmptyState title={t('dashboard.noNewFeedback')} />
              ) : (
                <div className="space-y-2">
                  {openFeedbacks.map((fb) => (
                    <OpenFeedbackItem key={fb.feedbackId} feedback={fb} />
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Quick Actions — 1 cột mobile, 2 cột sm, 4 cột lg */}
          <section className="grid grid-cols-1 sm:grid-cols-2 gap-4 lg:grid-cols-4">
            {QUICK_LINKS.map((link) => (
              <QuickLink key={link.to} {...link} />
            ))}
          </section>
        </>
      )}
    </OwnerPage>
  )
}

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
