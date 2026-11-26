import { DollarSign, RefreshCw, TrendingDown, TrendingUp, UserPlus } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { StatCard } from '@/components/ui/data-display'
import { Text } from '@/components/ui/typography'
import { formatVndCompact } from '@/utils/currency'
import type { RenewalData } from '@/types/report'
import { formatGrowthValue } from './revenue-helpers'

interface RevenueKpiRowProps {
  total: number
  uniqueDays: number
  newMembers: number
  renewals: RenewalData | null
  growth: number | null
  prevTotal: string
  isPositive: boolean
}

export function RevenueKpiRow({
  total,
  uniqueDays,
  newMembers,
  renewals,
  growth,
  prevTotal,
  isPositive,
}: Readonly<RevenueKpiRowProps>) {
  const { t, i18n } = useTranslation('owner')

  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 gap-4 lg:grid-cols-4">
      <StatCard
        icon={<DollarSign size={18} />}
        label={t('reports.revenue.kpi.totalRevenue')}
        value={formatVndCompact(total, i18n.language)}
        hint={t('reports.revenue.transactionDays', { count: uniqueDays })}
        tone="accent"
      />
      <StatCard
        icon={<UserPlus size={18} />}
        label={t('reports.revenue.kpi.newMembers')}
        value={String(newMembers)}
        hint={t('reports.revenue.newSubscriptions')}
        tone="neutral"
      />
      <StatCard
        icon={<RefreshCw size={18} />}
        label={t('reports.revenue.kpi.renewalRate')}
        value={renewals?.renewalRate != null ? `${renewals.renewalRate.toFixed(1)}%` : '—'}
        hint={
          renewals
            ? t('reports.revenue.renewalHint', {
                renewed: renewals.renewed,
                churned: renewals.churned,
              })
            : t('reports.revenue.noDataYet')
        }
        tone="neutral"
      />
      <StatCard
        icon={
          <Text className={!isPositive ? 'text-status-danger-fg' : ''}>
            {isPositive ? <TrendingUp size={18} /> : <TrendingDown size={18} />}
          </Text>
        }
        label={t('reports.revenue.kpi.vsLastPeriod')}
        value={formatGrowthValue(growth)}
        hint={t('reports.revenue.prevPeriod', {
          amount: formatVndCompact(Number(prevTotal), i18n.language),
        })}
        tone={isPositive ? 'accent' : 'neutral'}
      />
    </section>
  )
}
