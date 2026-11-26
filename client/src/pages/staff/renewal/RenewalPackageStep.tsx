import { useEffect, useState, type ReactNode } from 'react'
import { Check, ChevronRight, UserRound } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { formatVnd } from '@/utils/currency'
import type { TrainerStudentSummary } from '@/types/member'
import packageService from '@/services/package.service'
import type { Package } from '@/types/package'
import { Button } from '@/components/ui/actions'
import { Badge, Card } from '@/components/ui/data-display'
import { PageEmptyState, PageErrorState, PageSkeleton } from '@/components/ui/layout'

export function RenewalPackageStep({
  member,
  onBack,
  onSelect,
}: Readonly<{
  member: TrainerStudentSummary
  onBack: () => void
  onSelect: (pkg: Package) => void
}>) {
  const { t } = useTranslation('staff')
  const [packages, setPackages] = useState<Package[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selected, setSelected] = useState<Package | null>(null)

  useEffect(() => {
    packageService
      .list({ status: 'active' })
      .then((res) => setPackages(res.data))
      .catch(() => setError(t('renewal.loadPackagesFailed')))
      .finally(() => setLoading(false))
  }, [t])

  let packagesContent: ReactNode
  if (loading) {
    packagesContent = <PageSkeleton rows={3} />
  } else if (error) {
    packagesContent = <PageErrorState message={error} />
  } else if (packages.length === 0) {
    packagesContent = (
      <PageEmptyState title={t('renewal.noPackages')} description={t('renewal.noPackagesDesc')} />
    )
  } else {
    packagesContent = (
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {packages.map((pkg) => {
          const isSelected = selected?.packageId === pkg.packageId
          return (
            <Card
              key={pkg.packageId}
              variant="interactive"
              onClick={() => setSelected(pkg)}
              className={[
                'text-left p-5 space-y-2 transition-all',
                isSelected ? 'border-primary bg-primary/10' : '',
              ].join(' ')}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="font-bold text-fg-primary">{pkg.name}</div>
                {isSelected && (
                  <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-action-primary">
                    <Check size={12} className="text-action-primary-fg" strokeWidth={2.5} />
                  </div>
                )}
                {!isSelected && pkg.includesPt && (
                  <span className="shrink-0 text-xs font-medium px-2 py-0.5 rounded-full border border-action-accent text-action-accent">
                    {t('renewal.hasPt')}
                  </span>
                )}
              </div>
              <div className="text-xl font-bold text-action-accent">
                {formatVnd(Number(pkg.price))}
              </div>
              <div className="text-sm text-fg-secondary">
                {t('renewal.durationDays', { days: pkg.durationDays })}
                {pkg.includesPt ? ` · ${t('renewal.withPt')}` : ''}
              </div>
              {pkg.benefits && (
                <p className="text-xs text-fg-dim line-clamp-2">{pkg.benefits}</p>
              )}
            </Card>
          )
        })}
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="rogym-card rogym-card--compact p-5 flex items-center gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <UserRound size={22} />
        </div>
        <div className="flex-1">
          <div className="font-bold text-fg-primary">{member.fullName}</div>
          <div className="text-sm text-fg-dim">
            {member.memberCode} · {member.email}
          </div>
        </div>
        <Badge tone="neutral">{t('renewal.noPackageBadge')}</Badge>
      </div>

      {packagesContent}

      <div className="flex justify-between">
        <Button type="button" variant="outline" onClick={onBack}>
          {t('renewal.back')}
        </Button>
        <Button
          type="button"
          variant="primary"
          className="flex items-center gap-2"
          disabled={!selected}
          onClick={() => selected && onSelect(selected)}
        >
          {t('renewal.proceedPayment')} <ChevronRight size={16} />
        </Button>
      </div>
    </div>
  )
}
