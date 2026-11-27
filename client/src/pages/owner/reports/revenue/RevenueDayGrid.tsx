import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Box, Flex } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'
import { cn } from '@/utils/cn'
import { formatVnd } from '@/utils/currency'
import type { RevenueBreakdown } from '@/types/report'
import {
  buildWeeks,
  DOW_HEADERS,
  formatVndShort,
  getMonthQuarterCellBackgroundClass,
  getRevenueCellTextClasses,
  getWeekCellBackgroundClass,
  LEGEND_SWATCH_CLASSES,
  type FilterMode,
} from './revenue-helpers'

function renderWeekCellAmount(
  isFuture: boolean,
  hasRevenue: boolean,
  isHighIntensity: boolean,
  amount: number,
  emptyLabel: string
) {
  if (isFuture) {
    return <Text className="text-[10px] text-fg-muted opacity-80">—</Text>
  }
  if (hasRevenue) {
    return (
      <Text
        className={cn(
          'text-xs font-semibold leading-tight text-center',
          isHighIntensity ? 'text-action-primary-fg-strong' : 'text-fg-primary'
        )}
      >
        {formatVndShort(amount)}
      </Text>
    )
  }
  return <Text className="text-[10px] text-fg-muted">{emptyLabel}</Text>
}

function GridTooltip({ date, amount }: Readonly<{ date: string; amount: number }>) {
  return (
    <aside className="pointer-events-none absolute right-2 top-2 z-50 rounded-xl border border-line-accent-subtle bg-surface-elevated px-3 py-2 text-sm shadow-xl">
      <p className="text-xs text-fg-dim">
        {new Date(date + 'T00:00:00').toLocaleDateString('vi-VN', {
          day: 'numeric',
          month: 'numeric',
          year: 'numeric',
        })}
      </p>
      <p className="font-bold text-action-primary">{formatVnd(amount)}</p>
    </aside>
  )
}

export function RevenueDayGrid({
  data,
  displayFrom,
  displayTo,
  mode,
  todayStr,
}: Readonly<{
  data: RevenueBreakdown[]
  displayFrom: string
  displayTo: string
  mode: FilterMode
  todayStr: string
}>) {
  const { t } = useTranslation('owner')
  const [tip, setTip] = useState<{ date: string; amount: number } | null>(null)

  const amountMap = useMemo(() => {
    const m = new Map<string, number>()
    for (const r of data) m.set(r.date, Number(r.amount))
    return m
  }, [data])

  const maxAmount = useMemo(
    () => (data.length > 0 ? Math.max(...data.map((r) => Number(r.amount))) : 1),
    [data]
  )

  const weeks = useMemo(() => buildWeeks(displayFrom, displayTo), [displayFrom, displayTo])

  if (mode === 'week') {
    const days = weeks[0] ?? []
    return (
      <Box className="relative" onMouseLeave={() => setTip(null)}>
        <Box className="overflow-x-auto -mx-1 px-1">
          <Box className="grid grid-cols-7 gap-2 min-w-80">
            {days.map((date, di) => {
              const isFuture = date ? date > todayStr : false
              const amount = date ? (amountMap.get(date) ?? 0) : 0
              const d = date ? new Date(date + 'T00:00:00') : null
              const hasRevenue = !isFuture && amount > 0
              const isHighIntensity = hasRevenue && maxAmount > 0 && amount / maxAmount >= 0.75
              const cellText = getRevenueCellTextClasses(hasRevenue, isFuture, isHighIntensity)
              return (
                <Box
                  key={date ? `rev-day-${date}` : `empty-day-${di}`}
                  className={cn(
                    'rounded-xl border border-line-subtle flex flex-col items-center justify-center gap-1 min-h-20 px-1 py-3 transition-colors',
                    getWeekCellBackgroundClass(date, isFuture, amount, maxAmount)
                  )}
                  onMouseEnter={hasRevenue ? () => setTip({ date: date!, amount }) : undefined}
                >
                  {date && (
                    <>
                      <Text className={cn('text-[11px] font-medium', cellText.label)}>
                        {DOW_HEADERS[di]}
                      </Text>
                      <Text className={cn('text-sm font-bold', cellText.value)}>
                        {d!.getDate()}/{d!.getMonth() + 1}
                      </Text>
                      {renderWeekCellAmount(
                        isFuture,
                        hasRevenue,
                        isHighIntensity,
                        amount,
                        t('reports.revenue.gridEmpty')
                      )}
                    </>
                  )}
                </Box>
              )
            })}
          </Box>
        </Box>
        {tip && <GridTooltip {...tip} />}
      </Box>
    )
  }

  const isMonth = mode === 'month'
  const cellH = isMonth ? 'min-h-14' : 'min-h-10'
  const dateSize = isMonth ? 'text-xs' : 'text-[10px]'
  const amtSize = isMonth ? 'text-[11px]' : 'text-[10px]'
  const gap = isMonth ? 'gap-1.5' : 'gap-1'

  let prevMonth = -1

  return (
    <Box className="relative" onMouseLeave={() => setTip(null)}>
      <Box className="overflow-x-auto -mx-1 px-1">
        <Box className={`grid grid-cols-7 ${gap} mb-1 min-w-80`}>
          {DOW_HEADERS.map((h) => (
            <Box key={h} className="text-center text-[10px] font-semibold text-fg-dim py-1">
              {h}
            </Box>
          ))}
        </Box>

        <Box className="space-y-1 min-w-80">
          {weeks.map((week, wi) => {
            const firstReal = week.find((d) => d !== null)
            const firstRealMonth = firstReal ? new Date(firstReal + 'T00:00:00').getMonth() : -1
            const showMonthLabel = !isMonth && firstReal && firstRealMonth !== prevMonth
            if (showMonthLabel) prevMonth = firstRealMonth

            return (
              <Box key={firstReal ? `rev-week-${firstReal}` : `week-${wi}`}>
                {showMonthLabel && firstReal && (
                  <p className="text-[10px] font-semibold text-fg-dim pt-2 pb-0.5 pl-0.5">
                    {t('reports.revenue.monthLabel', {
                      month: new Date(firstReal + 'T00:00:00').getMonth() + 1,
                    })}
                  </p>
                )}
                <Box className={`grid grid-cols-7 ${gap}`}>
                  {week.map((date, di) => {
                    const isFuture = date ? date > todayStr : false
                    const amount = date ? (amountMap.get(date) ?? 0) : 0
                    const d = date ? new Date(date + 'T00:00:00') : null
                    const hasRevenue = !isFuture && amount > 0
                    const isHighIntensity = hasRevenue && maxAmount > 0 && amount / maxAmount >= 0.75
                    const cellText = getRevenueCellTextClasses(hasRevenue, isFuture, isHighIntensity)
                    return (
                      <Box
                        key={date ? `rev-cell-${date}` : `empty-cell-${wi}-${di}`}
                        className={cn(
                          'rounded-lg flex flex-col items-center justify-center gap-0.5 px-1',
                          cellH,
                          getMonthQuarterCellBackgroundClass(date, isFuture, amount, maxAmount)
                        )}
                        onMouseEnter={
                          hasRevenue ? () => setTip({ date: date!, amount }) : undefined
                        }
                      >
                        {date && (
                          <>
                            <Text className={cn(dateSize, 'font-medium leading-tight', cellText.label)}>
                              {d!.getDate()}
                            </Text>
                            {hasRevenue && (
                              <Text className={cn(amtSize, 'font-semibold leading-tight text-center', cellText.value)}>
                                {formatVndShort(amount)}
                              </Text>
                            )}
                          </>
                        )}
                      </Box>
                    )
                  })}
                </Box>
              </Box>
            )
          })}
        </Box>
      </Box>

      <Flex align="center" className="gap-1.5 mt-4">
        <Text className="text-[10px] text-fg-dim">{t('reports.revenue.legend.less')}</Text>
        {LEGEND_SWATCH_CLASSES.map((swatchClass) => (
          <Box
            key={swatchClass}
            aria-hidden="true"
            className={cn('w-3 h-3 rounded-[3px]', swatchClass)}
          />
        ))}
        <Text className="text-[10px] text-fg-dim">{t('reports.revenue.legend.more')}</Text>
      </Flex>

      {tip && <GridTooltip {...tip} />}
    </Box>
  )
}
