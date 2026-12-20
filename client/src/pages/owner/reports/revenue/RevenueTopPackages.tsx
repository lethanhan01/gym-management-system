import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/actions'
import { ProgressBar } from '@/components/ui/feedback'
import { Box, Flex } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'
import { formatVnd } from '@/utils/currency'
import type { TopPackageItem } from '@/types/report'

interface RevenueTopPackagesProps {
  topPackages: TopPackageItem[]
  showAllPackages: boolean
  onToggleShowAll: () => void
}

export function RevenueTopPackages({
  topPackages,
  showAllPackages,
  onToggleShowAll,
}: Readonly<RevenueTopPackagesProps>) {
  const { t } = useTranslation('owner')

  if (topPackages.length === 0) return null

  return (
    <section className="rogym-card rogym-card--compact p-6 space-y-4">
      <header className="flex items-center justify-between gap-3">
        <h2 className="text-base font-bold text-fg-primary">
          {t('reports.revenue.topPackages')}
        </h2>
        {topPackages.length > 3 && (
          <Button
            type="button"
            variant="plain"
            className="text-xs text-fg-dim hover:text-fg-primary transition-colors p-0 h-auto"
            onClick={onToggleShowAll}
          >
            {showAllPackages
              ? t('reports.revenue.collapse')
              : t('reports.revenue.showMore', { count: topPackages.length - 3 })}
          </Button>
        )}
      </header>
      <ol className="space-y-3">
        {(showAllPackages ? topPackages : topPackages.slice(0, 3)).map((pkg, index) => {
          const maxCount = topPackages[0].count
          const barOpacityClass =
            index === 0 ? 'opacity-100' : index === 1 ? 'opacity-75' : 'opacity-60'
          return (
            <li key={pkg.packageId} className="flex items-center gap-4">
              <Text className="w-5 shrink-0 text-center text-sm font-bold text-fg-dim">
                {index + 1}
              </Text>
              <Box className="flex-1 min-w-0 space-y-1">
                <Flex align="center" justify="between" gap={2}>
                  <Text className="truncate text-sm font-semibold text-fg-primary">
                    {pkg.name}
                  </Text>
                  <Text className="shrink-0 text-xs text-fg-dim">
                    {t('reports.revenue.packageSalesCount', { count: pkg.count })}
                  </Text>
                </Flex>
                <Flex align="center" gap={3}>
                  <ProgressBar
                    value={pkg.count}
                    max={maxCount > 0 ? maxCount : 1}
                    tone="accent"
                    className="flex-1"
                    trackClassName="h-1.5"
                    barClassName={barOpacityClass}
                    aria-label={pkg.name}
                  />
                  <Text className="shrink-0 text-xs text-fg-secondary">
                    {t('reports.revenue.packageDurationPrice', {
                      days: pkg.durationDays,
                      price: formatVnd(Number(pkg.price)),
                    })}
                  </Text>
                </Flex>
              </Box>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
