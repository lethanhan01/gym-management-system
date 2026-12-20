import { useEffect, useState } from 'react'
import { Check, ChevronRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { formatVnd } from '@/utils/currency'
import packageService from '@/services/package.service'
import type { Package } from '@/types/package'
import { Button } from '@/components/ui/actions'
import { Badge, Card } from '@/components/ui/data-display'
import { Box, Flex, Grid, PageErrorState, PageSkeleton } from '@/components/ui/layout'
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
    <Box as="section" className="space-y-4">
      {loading ? (
        <PageSkeleton rows={3} />
      ) : error ? (
        <PageErrorState message={error} />
      ) : (
        <Grid mdCols={2} lgCols={3} gap={3}>
          {packages.map((pkg) => {
            const isSelected = selected?.packageId === pkg.packageId
            return (
              <Card
                key={pkg.packageId}
                variant="interactive"
                onClick={() => onSelect(pkg)}
                className={cn(isSelected && 'border-primary bg-primary/10 ring-1 ring-primary')}
              >
                <Flex align="start" justify="between" gap={3} className="mb-3">
                  <h3 className="font-bold text-fg-primary">{pkg.name}</h3>
                  {isSelected && (
                    <Flex
                      align="center"
                      justify="center"
                      className="h-5 w-5 shrink-0 rounded-full bg-action-primary text-action-primary-fg"
                    >
                      <Check size={12} strokeWidth={3} />
                    </Flex>
                  )}
                </Flex>

                <dl className="space-y-1 text-sm">
                  <Flex align="center" justify="between">
                    <dt className="text-fg-dim">{t('members.register.duration')}</dt>
                    <dd className="font-medium text-fg-secondary">
                      {t('members.register.durationDays', { days: pkg.durationDays })}
                    </dd>
                  </Flex>
                  <Flex align="center" justify="between">
                    <dt className="text-fg-dim">{t('members.register.price')}</dt>
                    <dd className="font-bold text-action-accent">{formatVnd(pkg.price)}</dd>
                  </Flex>
                </dl>
                {pkg.includesPt && (
                  <Box className="mt-2">
                    <Badge tone="accent" size="sm">
                      {t('members.register.includesPt')}
                    </Badge>
                  </Box>
                )}

                {pkg.benefits && (
                  <p className="mt-3 border-t border-line-subtle pt-3 text-xs text-fg-dim">
                    {pkg.benefits}
                  </p>
                )}
              </Card>
            )
          })}
        </Grid>
      )}

      <Flex justify="between">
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
      </Flex>
    </Box>
  )
}
