import { useEffect, useState } from 'react'
import { Check, ChevronRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { formatVnd } from '@/utils/currency'
import packageService from '@/services/package.service'
import type { Package } from '@/types/package'
import { Button } from '@/components/ui/actions'
import { Badge, Card } from '@/components/ui/data-display'
import { PageErrorState, PageSkeleton } from '@/components/ui/layout'
import { cn } from '@/utils/cn'

export function RegisterPackageStep({
  selected,
  onSelect,
  onBack,
  onNext,
}: Readonly<{
  selected: Package | null
  onSelect: (pkg: Package) => void
  onBack: () => void
  onNext: () => void
}>) {
  const { t } = useTranslation('staff')
  const [packages, setPackages] = useState<Package[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    packageService
      .list({ status: 'active', pageSize: 50 })
      .then((res) => setPackages(res.data))
      .catch(() => setError(t('members.register.loadPackagesFailed')))
      .finally(() => setLoading(false))
  }, [t])

  return (
    <div className="space-y-4">
      {loading ? (
        <PageSkeleton rows={3} />
      ) : error ? (
        <PageErrorState message={error} />
      ) : (
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {packages.map((pkg) => {
            const isSelected = selected?.packageId === pkg.packageId
            return (
              <Card
                key={pkg.packageId}
                variant="interactive"
                onClick={() => onSelect(pkg)}
                className={cn(isSelected && 'border-primary bg-primary/10 ring-1 ring-primary')}
              >
                <div className="mb-3 flex items-start justify-between gap-3">
                  <h3 className="font-bold text-fg-primary">{pkg.name}</h3>
                  {isSelected && (
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-action-primary text-action-primary-fg">
                      <Check size={12} strokeWidth={3} />
                    </span>
                  )}
                </div>

                <div className="space-y-1 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-fg-dim">{t('members.register.duration')}</span>
                    <span className="font-medium text-fg-secondary">
                      {t('members.register.durationDays', { days: pkg.durationDays })}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-fg-dim">{t('members.register.price')}</span>
                    <span className="font-bold text-action-accent">{formatVnd(pkg.price)}</span>
                  </div>
                  {pkg.includesPt && (
                    <div className="mt-2">
                      <Badge tone="accent" size="sm">
                        {t('members.register.includesPt')}
                      </Badge>
                    </div>
                  )}
                </div>

                {pkg.benefits && (
                  <p className="mt-3 border-t border-line-subtle pt-3 text-xs text-fg-dim">
                    {pkg.benefits}
                  </p>
                )}
              </Card>
            )
          })}
        </div>
      )}

      <div className="flex justify-between">
        <Button variant="outline-white" onClick={onBack}>
          {t('members.register.back')}
        </Button>
        <Button
          variant="primary"
          className="flex items-center gap-2"
          onClick={onNext}
          disabled={!selected}
        >
          {t('members.register.next')} <ChevronRight size={16} />
        </Button>
      </div>
    </div>
  )
}
