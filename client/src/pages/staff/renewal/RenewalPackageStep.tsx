import { useEffect, useState, type ReactNode } from 'react'
import { Check, ChevronRight, UserRound } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { formatVnd } from '@/utils/currency'
import type { TrainerStudentSummary } from '@/types/member'
import packageService from '@/services/package.service'
import type { Package } from '@/types/package'
import { Button } from '@/components/ui/actions'
import { Badge, Card } from '@/components/ui/data-display'
import { Box, Flex, Grid, PageEmptyState, PageErrorState, PageSkeleton } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'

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
      <Grid gap={3} smCols={2} lgCols={3}>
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
              <Flex align="start" justify="between" gap={2}>
                <p className="font-bold text-fg-primary">{pkg.name}</p>
                {isSelected && (
                  <Flex align="center" justify="center" className="h-5 w-5 shrink-0 rounded-full bg-action-primary">
                    <Check size={12} className="text-action-primary-fg" strokeWidth={2.5} />
                  </Flex>
                )}
                {!isSelected && pkg.includesPt && (
                  <Text as="span" className="shrink-0 text-xs font-medium px-2 py-0.5 rounded-full border border-action-accent text-action-accent">
                    {t('renewal.hasPt')}
                  </Text>
                )}
              </Flex>
              <p className="text-xl font-bold text-action-accent">
                {formatVnd(Number(pkg.price))}
              </p>
              <p className="text-sm text-fg-secondary">
                {t('renewal.durationDays', { days: pkg.durationDays })}
                {pkg.includesPt ? ` · ${t('renewal.withPt')}` : ''}
              </p>
              {pkg.benefits && (
                <p className="text-xs text-fg-dim line-clamp-2">{pkg.benefits}</p>
              )}
            </Card>
          )
        })}
      </Grid>
    )
  }

  return (
    <section className="space-y-4">
      <header className="rogym-card rogym-card--compact p-5 flex items-center gap-4">
        <Flex align="center" justify="center" className="h-12 w-12 shrink-0 rounded-xl bg-primary/10 text-primary">
          <UserRound size={22} />
        </Flex>
        <Box className="flex-1">
          <p className="font-bold text-fg-primary">{member.fullName}</p>
          <p className="text-sm text-fg-dim">
            {member.memberCode} · {member.email}
          </p>
        </Box>
        <Badge tone="neutral">{t('renewal.noPackageBadge')}</Badge>
      </header>

      {packagesContent}

      <footer className="flex justify-between">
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
      </footer>
    </section>
  )
}
