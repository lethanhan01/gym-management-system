import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { getApiError } from '@/lib/api-error'
import { todayInput } from '@/utils/date'
import { reportService } from '@/services/report.service'
import type { EmployeePerformanceDetail, EmployeePerformanceItem } from '@/types/report'
import {
  getDefaultCustomFrom,
  getMonthRange,
  getQuarterRange,
  PREVIOUS_MONTH_PERIOD,
  PREVIOUS_QUARTER_PERIOD,
  type FilterMode,
} from './performance-helpers'

export function useEmployeePerformance() {
  const { t } = useTranslation('owner')

  const [mode, setMode] = useState<FilterMode>('month')
  const [monthYear, setMonthYear] = useState(PREVIOUS_MONTH_PERIOD.year)
  const [month, setMonth] = useState(PREVIOUS_MONTH_PERIOD.month)
  const [quarterYear, setQuarterYear] = useState(PREVIOUS_QUARTER_PERIOD.year)
  const [quarter, setQuarter] = useState(PREVIOUS_QUARTER_PERIOD.quarter)
  const [customFrom, setCustomFrom] = useState(getDefaultCustomFrom)
  const [customTo, setCustomTo] = useState(todayInput)
  const [data, setData] = useState<EmployeePerformanceItem[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [currentRange, setCurrentRange] = useState<{ from: string; to: string } | null>(null)

  const [detailOpen, setDetailOpen] = useState(false)
  const [detailData, setDetailData] = useState<EmployeePerformanceDetail | null>(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const [detailError, setDetailError] = useState<string | null>(null)

  const load = useCallback(
    (from: string, to: string) => {
      setLoading(true)
      setError(null)
      reportService
        .getEmployeePerformance({ from, to })
        .then((result) => {
          setData(result)
          setCurrentRange({ from, to })
        })
        .catch((err) => setError(getApiError(err, t('reports.performance.loadFailed'))))
        .finally(() => setLoading(false))
    },
    [t]
  )

  const handleLoad = useCallback(() => {
    if (mode === 'month') {
      const r = getMonthRange(monthYear, month)
      load(r.from, r.to)
    } else if (mode === 'quarter') {
      const r = getQuarterRange(quarterYear, quarter)
      load(r.from, r.to)
    } else {
      load(customFrom, customTo)
    }
  }, [mode, monthYear, month, quarterYear, quarter, customFrom, customTo, load])

  useEffect(() => {
    if (mode !== 'custom') handleLoad()
  }, [mode, monthYear, month, quarterYear, quarter, handleLoad])

  const selectedYear = mode === 'quarter' ? quarterYear : monthYear

  const handleYearChange = useCallback(
    (value: string) => {
      const nextYear = Number(value)
      if (mode === 'quarter') setQuarterYear(nextYear)
      else setMonthYear(nextYear)
    },
    [mode]
  )

  const handleModeChange = useCallback((nextMode: FilterMode) => {
    if (nextMode === 'custom') setData([])
    setMode(nextMode)
  }, [])

  const openDetail = useCallback(
    (staffId: string) => {
      if (!currentRange) return
      setDetailOpen(true)
      setDetailData(null)
      setDetailLoading(true)
      setDetailError(null)
      reportService
        .getEmployeePerformanceDetail({ staffId, from: currentRange.from, to: currentRange.to })
        .then(setDetailData)
        .catch((err) => setDetailError(getApiError(err)))
        .finally(() => setDetailLoading(false))
    },
    [currentRange]
  )

  return {
    mode,
    selectedYear,
    month,
    setMonth,
    quarter,
    setQuarter,
    customFrom,
    setCustomFrom,
    customTo,
    setCustomTo,
    data,
    loading,
    error,
    detailOpen,
    setDetailOpen,
    detailData,
    detailLoading,
    detailError,
    handleLoad,
    handleYearChange,
    handleModeChange,
    openDetail,
  }
}
