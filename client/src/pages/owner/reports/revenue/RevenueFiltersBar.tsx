import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/actions'
import { FormField, Input, Select } from '@/components/ui/forms'
import { Flex } from '@/components/ui/layout'
import { cn } from '@/utils/cn'
import { getRevenueTabLabel, WEEKS, YEARS, type FilterMode } from './revenue-helpers'

interface RevenueFiltersBarProps {
  mode: FilterMode
  year: number
  week: number
  month: number
  quarter: number
  customFrom: string
  customTo: string
  paymentMethod: string
  loading: boolean
  onModeChange: (mode: FilterMode) => void
  onYearChange: (year: number) => void
  onWeekChange: (week: number) => void
  onMonthChange: (month: number) => void
  onQuarterChange: (quarter: number) => void
  onCustomFromChange: (value: string) => void
  onCustomToChange: (value: string) => void
  onPaymentMethodChange: (value: string) => void
  onLoad: () => void
}

export function RevenueFiltersBar({
  mode,
  year,
  week,
  month,
  quarter,
  customFrom,
  customTo,
  paymentMethod,
  loading,
  onModeChange,
  onYearChange,
  onWeekChange,
  onMonthChange,
  onQuarterChange,
  onCustomFromChange,
  onCustomToChange,
  onPaymentMethodChange,
  onLoad,
}: Readonly<RevenueFiltersBarProps>) {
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

  const paymentMethodOptions = [
    { value: '', label: t('reports.revenue.paymentMethod.all') },
    { value: 'cash', label: t('reports.revenue.paymentMethod.cash') },
    { value: 'bank_card', label: t('reports.revenue.paymentMethod.transfer') },
    { value: 'ewallet', label: t('reports.revenue.paymentMethod.card') },
  ]

  return (
    <section className="rogym-card rogym-card--compact space-y-4 p-5">
      <Flex wrap="wrap" align="center" justify="between" gap={3}>
        <Flex gap={1} className="rounded-xl bg-surface-sunken p-1">
          {(['week', 'month', 'quarter', 'custom'] as FilterMode[]).map((m) => (
            <Button
              key={m}
              variant="plain"
              type="button"
              onClick={() => onModeChange(m)}
              aria-pressed={mode === m}
              className={cn(
                'rounded-lg px-3 py-1.5 text-xs sm:px-4 sm:text-sm font-medium transition-colors whitespace-nowrap border',
                mode === m
                  ? 'border-status-success-border bg-status-success-bg text-action-primary'
                  : 'border-line-subtle bg-transparent text-fg-secondary'
              )}
            >
              {getRevenueTabLabel(m, t)}
            </Button>
          ))}
        </Flex>
        <Select
          id="revenue-payment-method"
          value={paymentMethod}
          onValueChange={onPaymentMethodChange}
          ariaLabel={t('reports.revenue.filter.method')}
          options={paymentMethodOptions}
        />
      </Flex>

      <Flex wrap="wrap" align="end" gap={4}>
        {(mode === 'week' || mode === 'month' || mode === 'quarter') && (
          <Flex direction="column" className="gap-1.5">
            <label htmlFor="revenue-filter-year" className="text-xs font-medium text-fg-dim">
              {t('reports.revenue.filter.year')}
            </label>
            <Select
              id="revenue-filter-year"
              value={String(year)}
              onValueChange={(v) => onYearChange(Number(v))}
              ariaLabel={t('reports.revenue.filter.year')}
              options={YEARS.map((y) => ({ value: String(y), label: String(y) }))}
            />
          </Flex>
        )}

        {mode === 'week' && (
          <Flex direction="column" className="gap-1.5">
            <label htmlFor="revenue-filter-week" className="text-xs font-medium text-fg-dim">
              {t('reports.revenue.filter.week')}
            </label>
            <Select
              id="revenue-filter-week"
              value={String(week)}
              onValueChange={(v) => onWeekChange(Number(v))}
              ariaLabel={t('reports.revenue.filter.week')}
              options={WEEKS.map((w) => ({
                value: String(w),
                label: `${t('reports.revenue.filter.week')} ${w}`,
              }))}
            />
          </Flex>
        )}

        {mode === 'month' && (
          <Flex direction="column" className="gap-1.5">
            <label htmlFor="revenue-filter-month" className="text-xs font-medium text-fg-dim">
              {t('reports.revenue.filter.month')}
            </label>
            <Select
              id="revenue-filter-month"
              value={String(month)}
              onValueChange={(v) => onMonthChange(Number(v))}
              ariaLabel={t('reports.revenue.filter.month')}
              options={monthOptions}
            />
          </Flex>
        )}

        {mode === 'quarter' && (
          <Flex direction="column" className="gap-1.5">
            <label htmlFor="revenue-filter-quarter" className="text-xs font-medium text-fg-dim">
              {t('reports.revenue.filter.quarter')}
            </label>
            <Select
              id="revenue-filter-quarter"
              value={String(quarter)}
              onValueChange={(v) => onQuarterChange(Number(v))}
              ariaLabel={t('reports.revenue.filter.quarter')}
              options={quarterOptions}
            />
          </Flex>
        )}

        {mode === 'custom' && (
          <>
            <FormField
              htmlFor="revenue-custom-from"
              label={t('reports.revenue.filter.from')}
              className="min-w-[140px]"
            >
              <Input
                id="revenue-custom-from"
                type="date"
                value={customFrom}
                max={customTo}
                onChange={(e) => onCustomFromChange(e.target.value)}
              />
            </FormField>
            <FormField
              htmlFor="revenue-custom-to"
              label={t('reports.revenue.filter.to')}
              className="min-w-[140px]"
            >
              <Input
                id="revenue-custom-to"
                type="date"
                value={customTo}
                min={customFrom}
                onChange={(e) => onCustomToChange(e.target.value)}
              />
            </FormField>
            <Button variant="primary" className="self-end" onClick={onLoad} loading={loading}>
              {t('reports.revenue.viewReport')}
            </Button>
          </>
        )}
      </Flex>
    </section>
  )
}
