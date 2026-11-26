import { useTranslation } from 'react-i18next'
import { Page, PageEmptyState, PageErrorState, PageHeader, PageSkeleton } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'
import { PerformanceDetailModal } from './performance/PerformanceDetailModal'
import { PerformanceFiltersBar } from './performance/PerformanceFiltersBar'
import { PerformancePieCard } from './performance/PerformancePieCard'
import { useEmployeePerformance } from './performance/useEmployeePerformance'

export default function EmployeePerformanceReportPage() {
  const { t } = useTranslation('owner')
  const perf = useEmployeePerformance()

  return (
    <Page>
      <PageHeader
        eyebrow={t('reports.performance.eyebrow')}
        title={t('reports.performance.title')}
        description={t('reports.performance.subtitle')}
      />

      <PerformanceFiltersBar
        mode={perf.mode}
        selectedYear={perf.selectedYear}
        month={perf.month}
        quarter={perf.quarter}
        customFrom={perf.customFrom}
        customTo={perf.customTo}
        loading={perf.loading}
        onModeChange={perf.handleModeChange}
        onYearChange={perf.handleYearChange}
        onMonthChange={perf.setMonth}
        onQuarterChange={perf.setQuarter}
        onCustomFromChange={perf.setCustomFrom}
        onCustomToChange={perf.setCustomTo}
        onLoad={perf.handleLoad}
      />

      {perf.loading && perf.data.length === 0 ? (
        <PageSkeleton rows={6} />
      ) : perf.error ? (
        <PageErrorState message={perf.error} onRetry={perf.handleLoad} />
      ) : perf.data.length === 0 ? (
        <PageEmptyState
          title={t('reports.performance.noDataTitle')}
          description={t('reports.performance.noStaff')}
        />
      ) : (
        <>
          <section className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {perf.data.map((emp) => (
              <PerformancePieCard key={emp.staffId} emp={emp} onViewDetail={perf.openDetail} />
            ))}
          </section>

          <ul className="flex items-center gap-6 rounded-xl border border-line-subtle bg-surface-sunken p-4 text-xs text-fg-dim">
            <li className="flex items-center gap-2">
              <Text aria-hidden="true" className="h-2 w-2 rounded-full bg-status-success-solid" />{' '}
              {t('reports.performance.legend.good')}
            </li>
            <li className="flex items-center gap-2">
              <Text aria-hidden="true" className="h-2 w-2 rounded-full bg-status-warning-solid" />{' '}
              {t('reports.performance.legend.average')}
            </li>
            <li className="flex items-center gap-2">
              <Text aria-hidden="true" className="h-2 w-2 rounded-full bg-status-danger-solid" />{' '}
              {t('reports.performance.legend.needsImprovement')}
            </li>
          </ul>
        </>
      )}

      <PerformanceDetailModal
        open={perf.detailOpen}
        loading={perf.detailLoading}
        error={perf.detailError}
        detailData={perf.detailData}
        onClose={() => perf.setDetailOpen(false)}
      />
    </Page>
  )
}
