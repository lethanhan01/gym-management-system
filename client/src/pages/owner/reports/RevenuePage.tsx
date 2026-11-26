import { Info } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Page, PageEmptyState, PageErrorState, PageHeader, PageSkeleton } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'
import { RevenueDayGrid } from './revenue/RevenueDayGrid'
import { RevenueFiltersBar } from './revenue/RevenueFiltersBar'
import { RevenueKpiRow } from './revenue/RevenueKpiRow'
import { RevenueTopPackages } from './revenue/RevenueTopPackages'
import { useRevenueReport } from './revenue/useRevenueReport'

export default function RevenuePage() {
  const { t } = useTranslation('owner')
  const report = useRevenueReport()

  function renderChartCard() {
    if (report.data.length === 0 && !report.loading) {
      return (
        <PageEmptyState
          title={t('reports.revenue.noData')}
          description={t('reports.revenue.tryOtherPeriod')}
        />
      )
    }
    if (!report.loadedDisplay) return null
    return (
      <section className="rogym-card rogym-card--compact p-6 space-y-4">
        <header className="flex flex-wrap items-start justify-between gap-3">
          <h2 className="text-base font-bold text-fg-primary">
            {t('reports.revenue.chartTitle')}
          </h2>
          {report.isPartial && (
            <aside className="flex items-center gap-1.5 rounded-xl bg-status-warning-bg border border-status-warning-border px-3 py-1.5">
              <Info size={13} className="text-status-warning-fg shrink-0" />
              <Text className="text-xs text-status-warning-fg">
                {t('reports.revenue.partialNote', {
                  from: new Date(report.loadedDisplay.from + 'T00:00:00').toLocaleDateString(
                    'vi-VN',
                    { day: 'numeric', month: 'numeric' }
                  ),
                  to: new Date(report.todayStr + 'T00:00:00').toLocaleDateString('vi-VN', {
                    day: 'numeric',
                    month: 'numeric',
                    year: 'numeric',
                  }),
                })}
              </Text>
            </aside>
          )}
        </header>
        <RevenueDayGrid
          data={report.data}
          displayFrom={report.loadedDisplay.from}
          displayTo={report.loadedDisplay.to}
          mode={report.mode}
          todayStr={report.todayStr}
        />
      </section>
    )
  }

  function renderContent() {
    if (report.loading && report.data.length === 0) {
      return <PageSkeleton rows={4} />
    }
    if (report.error) {
      return <PageErrorState message={report.error} onRetry={report.handleLoad} />
    }
    return (
      <>
        <RevenueKpiRow
          total={report.total}
          uniqueDays={report.uniqueDays}
          newMembers={report.newMembers}
          renewals={report.renewals}
          growth={report.growth}
          prevTotal={report.prevTotal}
          isPositive={report.isPositive}
        />
        {renderChartCard()}
        <RevenueTopPackages
          topPackages={report.topPackages}
          showAllPackages={report.showAllPackages}
          onToggleShowAll={() => report.setShowAllPackages((prev) => !prev)}
        />
      </>
    )
  }

  return (
    <Page>
      <PageHeader
        eyebrow={t('reports.revenue.eyebrow')}
        title={t('reports.revenue.title')}
        description={t('reports.revenue.subtitle')}
      />

      <RevenueFiltersBar
        mode={report.mode}
        year={report.year}
        week={report.week}
        month={report.month}
        quarter={report.quarter}
        customFrom={report.customFrom}
        customTo={report.customTo}
        paymentMethod={report.paymentMethod}
        loading={report.loading}
        onModeChange={report.handleModeChange}
        onYearChange={report.setYear}
        onWeekChange={report.setWeek}
        onMonthChange={report.setMonth}
        onQuarterChange={report.setQuarter}
        onCustomFromChange={report.setCustomFrom}
        onCustomToChange={report.setCustomTo}
        onPaymentMethodChange={report.setPaymentMethod}
        onLoad={report.handleLoad}
      />

      {renderContent()}
    </Page>
  )
}
