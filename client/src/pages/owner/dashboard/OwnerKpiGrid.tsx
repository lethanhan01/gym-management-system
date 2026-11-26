import { memo } from 'react'
import { useTranslation } from 'react-i18next'
import { MessageSquare, Package, Users, Wrench } from 'lucide-react'
import { StatCard } from '@/components/ui/data-display'

interface OwnerKpiGridProps {
  readonly memberTotal: number
  readonly totalPackages: number
  readonly openFeedbackCount: number
  readonly equipmentBroken: number
  readonly equipmentRepairing: number
}

export const OwnerKpiGrid = memo(function OwnerKpiGrid({
  memberTotal,
  totalPackages,
  openFeedbackCount,
  equipmentBroken,
  equipmentRepairing,
}: OwnerKpiGridProps) {
  const { t } = useTranslation('owner')
  const equipmentIssues = equipmentBroken + equipmentRepairing

  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard
        icon={<Users size={20} />}
        label={t('dashboard.totalMembers')}
        value={memberTotal}
        hint={t('dashboard.membersInSystem')}
        tone="accent"
        to="/staff/members"
      />
      <StatCard
        icon={<Package size={20} />}
        label={t('dashboard.activePackages')}
        value={totalPackages}
        hint={t('dashboard.activePackagesInSystem')}
        to="/owner/packages"
      />
      <StatCard
        icon={<MessageSquare size={20} />}
        label={t('dashboard.feedbackPending')}
        value={openFeedbackCount}
        hint={openFeedbackCount > 0 ? t('dashboard.needsAttention') : t('dashboard.allHandled')}
        tone={openFeedbackCount > 0 ? 'accent' : 'neutral'}
        to="/owner/feedback"
      />
      <StatCard
        icon={<Wrench size={20} />}
        label={t('dashboard.equipmentBrokenRepairing')}
        value={equipmentIssues}
        hint={
          equipmentIssues > 0
            ? t('dashboard.equipmentAlertDetails', {
                broken: equipmentBroken,
                repairing: equipmentRepairing,
              })
            : t('dashboard.allEquipmentOk')
        }
        tone={equipmentIssues > 0 ? 'accent' : 'neutral'}
        to="/owner/equipment"
      />
    </section>
  )
})
