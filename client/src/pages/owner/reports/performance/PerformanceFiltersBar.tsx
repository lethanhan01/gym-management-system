import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/actions'
import { FormField, Input, Select } from '@/components/ui/forms'
import { Flex } from '@/components/ui/layout'
import { cn } from '@/utils/cn'
import { todayInput } from '@/utils/date'
import { getPerformanceTabLabel, YEARS, type FilterMode } from './performance-helpers'

interface PerformanceFiltersBarProps {
  mode: FilterMode
  selectedYear: number
  month: number
  quarter: number
  customFrom: string
  customTo: string
  loading: boolean
  onModeChange: (mode: FilterMode) => void
  onYearChange: (value: string) => void
  onMonthChange: (month: number) => void
  onQuarterChange: (quarter: number) => void
  onCustomFromChange: (value: string) => void
  onCustomToChange: (value: string) => void
  onLoad: () => void
}

export function PerformanceFiltersBar({
  mode,
  selectedYear,
  month,
  quarter,
  customFrom,
  customTo,
  loading,
  onModeChange,
  onYearChange,
  onMonthChange,
  onQuarterChange,
  onCustomFromChange,
  onCustomToChange,
  onLoad,
}: Readonly<PerformanceFiltersBarProps>) {
  const { t } = useTranslation('owner')

  const monthOptions = Array.from({ length: 12 }, (_, idx) => ({
    value: String(idx + 1),
    label: t('reports.revenue.monthLabel', { month: idx + 1 }),
  }))

  const quarterOptions = [
    { value: '1', label: t('reports.revenue.quarters.q1') },
    { value: '2', label: t('reports.revenue.quarters.q2') },
    { value: '3', label: t('reports.revenue.quarters.q3') },
    { value: '4', label: t('reports.revenue.quarters.q4') },
  ]

  return (
    <section className="rogym-card rogym-card--compact space-y-4 p-5">
      <Flex gap={1} className="rounded-xl bg-surface-sunken p-1 w-fit">
        {(['month', 'quarter', 'custom'] as FilterMode[]).map((m) => (
          <Button
            key={m}
            variant="plain"
            type="button"
            onClick={() => onModeChange(m)}
            aria-pressed={mode === m}
            className={cn(
              'rounded-lg px-4 py-1.5 text-sm font-medium transition-colors border',
              mode === m
                ? 'border-status-success-border bg-status-success-bg text-action-primary'
                : 'border-line-subtle bg-transparent text-fg-secondary'
            )}
          >
            {getPerformanceTabLabel(m, t)}
          </Button>
        ))}
      </Flex>

      <Flex wrap="wrap" align="end" gap={4}>
        {(mode === 'month' || mode === 'quarter') && (
          <>
            <FormField htmlFor="perf-filter-year" label={t('reports.performance.filter.year')}>
              <Select
                id="perf-filter-year"
                value={String(selectedYear)}
                onValueChange={onYearChange}
                ariaLabel={t('reports.performance.filter.year')}
                options={YEARS.map((y) => ({ value: String(y), label: String(y) }))}
              />
            </FormField>

            {mode === 'month' && (
              <FormField htmlFor="perf-filter-month" label={t('reports.performance.filter.month')}>
                <Select
                  id="perf-filter-month"
                  value={String(month)}
                  onValueChange={(v) => onMonthChange(Number(v))}
                  ariaLabel={t('reports.performance.filter.month')}
                  options={monthOptions}
                />
              </FormField>
            )}

            {mode === 'quarter' && (
              <FormField
                htmlFor="perf-filter-quarter"
                label={t('reports.performance.filter.quarter')}
              >
                <Select
                  id="perf-filter-quarter"
                  value={String(quarter)}
                  onValueChange={(v) => onQuarterChange(Number(v))}
                  ariaLabel={t('reports.performance.filter.quarter')}
                  options={quarterOptions}
                />
              </FormField>
            )}
          </>
        )}

        {mode === 'custom' && (
          <>
            <FormField htmlFor="perf-custom-from" label={t('reports.performance.filter.from')}>
              <Input
                id="perf-custom-from"
                type="date"
                value={customFrom}
                max={customTo}
                onChange={(e) => onCustomFromChange(e.target.value)}
              />
            </FormField>
            <FormField htmlFor="perf-custom-to" label={t('reports.performance.filter.to')}>
              <Input
                id="perf-custom-to"
                type="date"
                value={customTo}
                min={customFrom}
                max={todayInput()}
                onChange={(e) => onCustomToChange(e.target.value)}
              />
            </FormField>
            <Button variant="primary" className="self-end" onClick={onLoad} loading={loading}>
              {t('reports.performance.filter.view')}
            </Button>
          </>
        )}
      </Flex>
    </section>
  )
}
