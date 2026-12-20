import { lazy, Suspense } from 'react'
import type { TFunction } from 'i18next'
import { Activity, Scale } from 'lucide-react'
import { Button } from '@/components/ui/actions'
import { Card, StatCard } from '@/components/ui/data-display'
import { Box, Flex, Grid, HStack, VStack } from '@/components/ui/layout'
import { Heading, Text } from '@/components/ui/typography'
import { PageLoader } from '@/components/shared/spinner/Spinner'
import type { MemberProgress } from '@/types/member-progress'
import { cn } from '@/utils/cn'
import { bmiLabel, bmiTone, BMI_TONE_CLASS, fmtDate } from './progress-utils'

const MemberWeightChart = lazy(() => import('@/components/charts/MemberWeightChart'))

export function ProgressStatsSection({
  latest,
  t,
}: Readonly<{
  latest?: MemberProgress
  t: TFunction<'member'>
}>) {
  return (
    <Grid as="section" aria-label="Body stats" cols={1} gap={4} className="sm:grid-cols-2">
      <StatCard
        icon={<Scale size={20} />}
        label={t('progress.statCurrentWeight')}
        value={latest?.weight != null ? `${latest.weight} kg` : '—'}
        hint={
          latest?.recordedAt
            ? t('progress.recordedAt', { date: fmtDate(latest.recordedAt) })
            : undefined
        }
      />
      <StatCard
        icon={<Activity size={20} />}
        label={t('progress.statCurrentBmi')}
        value={latest?.bmi != null ? latest.bmi.toFixed(1) : '—'}
        hint={latest?.bmi != null ? bmiLabel(latest.bmi, t) : undefined}
      />
    </Grid>
  )
}

export function ProgressChartCard({
  chartData,
  ranges,
  rangeIdx,
  onSelectRange,
  t,
}: Readonly<{
  chartData: Array<{ date: string; weight: number }>
  ranges: Array<{ label: string; days: number | null }>
  rangeIdx: number
  onSelectRange: (idx: number) => void
  t: TFunction<'member'>
}>) {
  return (
    <Card as="article" variant="compact" className="p-5">
      <Flex as="header" align="center" justify="between" className="mb-4">
        <Heading as="h3" size="xs" className="text-sm font-semibold">
          {t('progress.chartTitle')}
        </Heading>
        <HStack gap={1}>
          {ranges.map((r, i) => (
            <Button
              variant="plain"
              size="compact"
              key={r.label}
              type="button"
              onClick={() => onSelectRange(i)}
              className={cn(
                'rounded-full px-3 py-1 text-xs font-medium transition-colors border',
                rangeIdx === i
                  ? 'border-status-success-border bg-status-success-bg text-action-primary'
                  : 'border-line-subtle bg-transparent text-fg-secondary'
              )}
            >
              {r.label}
            </Button>
          ))}
        </HStack>
      </Flex>
      {chartData.length < 2 ? (
        <Text as="p" size="sm" tone="muted" className="py-8 text-center">
          {t('progress.chartNeedMoreData')}
        </Text>
      ) : (
        <Suspense fallback={<PageLoader minHeight="220px" />}>
          <MemberWeightChart data={chartData} />
        </Suspense>
      )}
    </Card>
  )
}

export function ProgressHistoryCard({
  filtered,
  t,
}: Readonly<{
  filtered: MemberProgress[]
  t: TFunction<'member'>
}>) {
  return (
    <Card as="article" variant="compact" className="p-5">
      <Box as="header" className="mb-4">
        <Heading as="h3" size="xs" className="text-sm font-semibold">
          {t('progress.historyTitle')}
        </Heading>
      </Box>
      <VStack gap={0} className="divide-y divide-line-subtle">
        {filtered.map((entry) => (
          <Flex
            key={entry.progressId}
            align="start"
            justify="between"
            className="py-3"
          >
            <Box className="flex-1 min-w-0">
              <Text as="p" size="xs" weight="medium" tone="muted">
                {fmtDate(entry.recordedAt)}
              </Text>
              {entry.goal && (
                <Text as="p" size="sm" className="mt-0.5">
                  {entry.goal}
                </Text>
              )}
              {entry.notes && (
                <Text as="p" size="xs" tone="muted" className="mt-0.5">
                  {entry.notes}
                </Text>
              )}
            </Box>
            <Box className="ml-4 text-right shrink-0">
              {entry.weight != null && (
                <Text as="p" size="sm" weight="semibold">
                  {entry.weight} kg
                </Text>
              )}
              {entry.height != null && (
                <Text as="p" size="xs" tone="muted" className="mt-0.5">
                  {entry.height} cm
                </Text>
              )}
              {entry.bmi != null && (
                <Text
                  as="p"
                  size="xs"
                  weight="medium"
                  className={cn('mt-0.5', BMI_TONE_CLASS[bmiTone(entry.bmi)])}
                >
                  BMI {entry.bmi.toFixed(1)}
                </Text>
              )}
            </Box>
          </Flex>
        ))}
      </VStack>
    </Card>
  )
}
