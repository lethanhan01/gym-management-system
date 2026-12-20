import { Cell, Label, Pie, PieChart, Tooltip } from 'recharts'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/actions'
import { Badge, Card } from '@/components/ui/data-display'
import { Box, Flex } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'
import type { EmployeePerformanceItem } from '@/types/report'
import { scoreLabel, scoreTone } from '@/utils/score-utils'
import { SEMANTIC_TOKEN_COLORS } from '@/styles/token-values'
import { minutesToHours } from './performance-helpers'

function PerfTooltipContent({
  active,
  actualMinutes,
  expectedMinutes,
}: Readonly<{
  active?: boolean
  actualMinutes: number
  expectedMinutes: number
}>) {
  const { t } = useTranslation('owner')
  if (!active) return null
  return (
    <Card as="section" padding="none" className="rounded-xl px-3 py-2 text-xs shadow-xl">
      <p className="text-fg-secondary">
        {t('reports.performance.actual')}{' '}
        <strong className="font-semibold text-fg-primary">
          {t('reports.performance.hoursValue', { hours: minutesToHours(actualMinutes) })}
        </strong>
      </p>
      <p className="text-fg-secondary">
        {t('reports.performance.expected')}{' '}
        <strong className="font-semibold text-fg-primary">
          {t('reports.performance.hoursValue', { hours: minutesToHours(expectedMinutes) })}
        </strong>
      </p>
    </Card>
  )
}

export function PerformancePieCard({
  emp,
  onViewDetail,
}: Readonly<{
  emp: EmployeePerformanceItem
  onViewDetail: (staffId: string) => void
}>) {
  const { t } = useTranslation('owner')
  const perf = emp.performancePercent
  const chartData = [
    { name: t('reports.performance.actual'), value: perf },
    { name: t('reports.performance.remaining'), value: Math.max(0, 100 - perf) },
  ]

  return (
    <article className="rogym-card flex flex-col items-center gap-3 p-5 text-center">
      <header>
        <p className="font-mono text-xs text-fg-dim">{emp.staffCode}</p>
        <p className="mt-0.5 font-semibold text-fg-primary leading-tight">{emp.fullName}</p>
        <p className="text-xs text-fg-secondary capitalize">{emp.position}</p>
      </header>

      <PieChart width={140} height={140}>
        <Pie
          data={chartData}
          cx={70}
          cy={70}
          innerRadius={48}
          outerRadius={62}
          dataKey="value"
          startAngle={90}
          endAngle={-270}
          strokeWidth={0}
        >
          <Label
            value={`${perf}%`}
            position="center"
            fill={SEMANTIC_TOKEN_COLORS.fgPrimary}
            className="text-xl font-bold"
          />
          <Cell fill={SEMANTIC_TOKEN_COLORS.actionPrimary} />
          <Cell fill={SEMANTIC_TOKEN_COLORS.lineSubtle} />
        </Pie>
        <Tooltip
          content={
            <PerfTooltipContent
              actualMinutes={emp.actualMinutes}
              expectedMinutes={emp.expectedMinutes}
            />
          }
        />
      </PieChart>

      <Box className="text-xs text-fg-dim space-y-0.5">
        <p>
          {t('reports.performance.actual')}{' '}
          <strong className="text-fg-primary font-medium">
            {t('reports.performance.hoursValue', { hours: minutesToHours(emp.actualMinutes) })}
          </strong>
        </p>
        <p>
          {t('reports.performance.expected')}{' '}
          <strong className="text-fg-primary font-medium">
            {t('reports.performance.hoursValue', { hours: minutesToHours(emp.expectedMinutes) })}
          </strong>
        </p>
      </Box>

      {emp.avgRating != null ? (
        <Flex
          align="center"
          className="gap-1.5 px-3 py-1 rounded-full bg-status-warning-bg border border-status-warning-border text-xs font-semibold text-status-warning-fg"
        >
          <Text>⭐ {emp.avgRating}/5</Text>
          <Text className="text-[10px] text-fg-dim font-normal">({emp.totalRatings ?? 0} lượt)</Text>
        </Flex>
      ) : (
        <Badge tone={scoreTone(emp.avgFeedbackSeverityScore)} size="sm">
          {scoreLabel(emp.avgFeedbackSeverityScore)}
        </Badge>
      )}

      <Button
        variant="secondary"
        size="sm"
        className="w-full text-xs"
        onClick={() => onViewDetail(emp.staffId)}
      >
        {t('reports.performance.viewDetail')}
      </Button>
    </article>
  )
}
