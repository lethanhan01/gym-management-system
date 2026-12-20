import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/actions'
import { Badge } from '@/components/ui/data-display'
import { Box, Flex } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'
import { formatDate, formatShortDate, toDateInput } from '@/utils/date'
import { startOfWeekVN } from '@/pages/trainer/sessions/calendar-utils'
import { WEEKDAY_OPTIONS } from '@/pages/trainer/nutrition/nutrition-labels'

export interface NutritionDaySummary {
  readonly mealCount: number
  readonly calories: number
}

export interface NutritionWeekStripProps {
  readonly selectedDay: number
  readonly onSelectDay: (day: number) => void
  readonly daySummaries: Readonly<Record<number, NutritionDaySummary>>
  readonly showCurrentWeekDates?: boolean
  readonly todayDayOfWeek?: number
  readonly ariaLabel: string
  readonly namespace: 'member' | 'trainer'
}

interface DayTabCardProps {
  readonly dayValue: number
  readonly topLabel: string
  readonly mainLabel: string
  readonly dateTimeAttr?: string
  readonly isSelected: boolean
  readonly isToday: boolean
  readonly todayLabel: string
  readonly summary: NutritionDaySummary
  readonly mealsCountLabel: string
  readonly emptyLabel: string
  readonly onSelect: () => void
}

function DayTabCard({
  topLabel,
  mainLabel,
  dateTimeAttr,
  isSelected,
  isToday,
  todayLabel,
  summary,
  mealsCountLabel,
  emptyLabel,
  onSelect,
}: DayTabCardProps) {
  const cardToneClass = isSelected
    ? 'border-action-accent bg-action-accent-soft/15 ring-1 ring-action-accent/30'
    : 'border-line-subtle bg-surface-card hover:border-line-strong'

  const headerBorderClass = isSelected ? 'border-b-line-accent-subtle' : 'border-line-subtle'
  const labelColorClass = isSelected ? 'text-action-accent' : 'text-fg-muted'
  const mainColorClass = isSelected ? 'text-action-accent' : 'text-fg-primary'

  return (
    <Button
      variant="plain"
      type="button"
      role="tab"
      aria-selected={isSelected}
      onClick={onSelect}
      className={`flex min-h-24 min-w-28 shrink-0 flex-col rounded-2xl border p-3 text-left transition-colors xl:min-w-0 ${cardToneClass}`}
    >
      <Box className={`w-full border-b pb-2 ${headerBorderClass}`}>
        <Flex align="center" justify="between" gap={1} className="min-w-0">
          <Text as="span" className={`truncate text-xs font-medium uppercase tracking-wide ${labelColorClass}`}>
            {topLabel}
          </Text>
          {isToday ? (
            <Badge tone="accent" emphasis="solid" size="xs">
              {todayLabel}
            </Badge>
          ) : null}
        </Flex>
        {dateTimeAttr ? (
          <time dateTime={dateTimeAttr} className={`mt-1 block text-sm font-bold tabular-nums ${mainColorClass}`}>
            {mainLabel}
          </time>
        ) : (
          <strong className={`mt-1 block text-sm font-bold ${mainColorClass}`}>{mainLabel}</strong>
        )}
      </Box>

      <Box className="mt-2.5 flex w-full flex-1 flex-col justify-center gap-0.5">
        {summary.mealCount > 0 ? (
          <>
            <strong className="text-xs font-semibold text-fg-primary">{mealsCountLabel}</strong>
            <p className="text-xs tabular-nums text-fg-secondary">{summary.calories} kcal</p>
          </>
        ) : (
          <p className="text-xs text-fg-muted">{emptyLabel}</p>
        )}
      </Box>
    </Button>
  )
}

export function NutritionWeekStrip({
  selectedDay,
  onSelectDay,
  daySummaries,
  showCurrentWeekDates = false,
  todayDayOfWeek,
  ariaLabel,
  namespace,
}: NutritionWeekStripProps) {
  const { t } = useTranslation(namespace)

  const weekDates = useMemo(() => {
    if (!showCurrentWeekDates) return null
    const monday = startOfWeekVN(new Date())
    return Array.from({ length: 7 }, (_, idx) => {
      const date = new Date(monday)
      date.setDate(monday.getDate() + idx)
      return date
    })
  }, [showCurrentWeekDates])

  const todayLabel = t('nutrition.today', 'Hôm nay')
  const emptyLabel =
    namespace === 'member'
      ? t('nutrition.noMealsShort', 'Chưa có bữa')
      : t('nutrition.builder.noMealsShort', 'Chưa có bữa')

  return (
    <Box className="space-y-2.5">
      {showCurrentWeekDates && weekDates ? (
        <Flex align="center" justify="between" wrap="wrap" gap={2}>
          <p className="text-sm font-semibold tabular-nums text-fg-primary">
            {formatDate(weekDates[0])} – {formatDate(weekDates[6])}
          </p>
          {todayDayOfWeek != null ? (
            <Button
              type="button"
              variant="outline-white"
              size="sm"
              onClick={() => onSelectDay(todayDayOfWeek)}
            >
              {todayLabel}
            </Button>
          ) : null}
        </Flex>
      ) : null}

      <Box
        role="tablist"
        aria-label={ariaLabel}
        className="flex gap-2 overflow-x-auto pb-1 xl:grid xl:grid-cols-7 xl:gap-3 xl:overflow-visible xl:pb-0"
      >
        {WEEKDAY_OPTIONS.map((day, idx) => {
          const summary = daySummaries[day.value] ?? { mealCount: 0, calories: 0 }
          const mealsCountLabel =
            namespace === 'member'
              ? t('nutrition.daySummaryMeals', '{{count}} bữa', { count: summary.mealCount })
              : t('nutrition.builder.daySummaryMeals', '{{count}} bữa', { count: summary.mealCount })
          const dayDate = weekDates ? weekDates[idx] : undefined
          const fullWeekdayLabel = t(day.fullKey, day.fullFallback)
          const topLabel = showCurrentWeekDates
            ? day.value === 7
              ? t(day.shortKey, day.shortFallback)
              : fullWeekdayLabel
            : t('nutrition.builder.dayShort', 'Ngày {{n}}', { n: day.value })
          const mainLabel = dayDate ? formatShortDate(dayDate) : fullWeekdayLabel

          return (
            <DayTabCard
              key={day.value}
              dayValue={day.value}
              topLabel={topLabel}
              mainLabel={mainLabel}
              dateTimeAttr={dayDate ? toDateInput(dayDate) : undefined}
              isSelected={selectedDay === day.value}
              isToday={showCurrentWeekDates && todayDayOfWeek === day.value}
              todayLabel={todayLabel}
              summary={summary}
              mealsCountLabel={mealsCountLabel}
              emptyLabel={emptyLabel}
              onSelect={() => onSelectDay(day.value)}
            />
          )
        })}
      </Box>
    </Box>
  )
}
