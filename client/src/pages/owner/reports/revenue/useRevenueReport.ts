import { useCallback, useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { getApiError } from '@/lib/api-error'
import { todayInput } from '@/utils/date'
import { reportService } from '@/services/report.service'
import type { RevenueBreakdown, RenewalData, TopPackageItem } from '@/types/report'
import {
  CURRENT_MONTH,
  CURRENT_QUARTER,
  CURRENT_WEEK,
  CURRENT_YEAR,
  getDefaultCustomFrom,
  getFullWeekRange,
  getMonthRange,
  getPreviousRange,
  getQuarterRange,
  getWeekRange,
  type FilterMode,
} from './revenue-helpers'

export function useRevenueReport() {
  const { t } = useTranslation('owner')

  const [mode, setMode] = useState<FilterMode>('month')
  const [year, setYear] = useState(CURRENT_YEAR)
  const [week, setWeek] = useState(CURRENT_WEEK)
  const [month, setMonth] = useState(CURRENT_MONTH)
  const [quarter, setQuarter] = useState(CURRENT_QUARTER)
  const [customFrom, setCustomFrom] = useState(getDefaultCustomFrom)
  const [customTo, setCustomTo] = useState(todayInput)
  const [paymentMethod, setPaymentMethod] = useState('')

  const [data, setData] = useState<RevenueBreakdown[]>([])
  const [prevTotal, setPrevTotal] = useState<string>('0')
  const [renewals, setRenewals] = useState<RenewalData | null>(null)
  const [newMembers, setNewMembers] = useState(0)
  const [topPackages, setTopPackages] = useState<TopPackageItem[]>([])
  const [showAllPackages, setShowAllPackages] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loadedDisplay, setLoadedDisplay] = useState<{ from: string; to: string } | null>(null)

  const total = useMemo(() => data.reduce((sum, r) => sum + Number(r.amount), 0), [data])
  const growth = useMemo(() => {
    const prev = Number(prevTotal)
    if (prev === 0) return null
    return ((total - prev) / prev) * 100
  }, [total, prevTotal])
  const uniqueDays = useMemo(() => new Set(data.map((r) => r.date)).size, [data])

  const todayStr = todayInput()
  const isPartial = loadedDisplay ? loadedDisplay.to > todayStr : false
  const isPositive = growth === null || growth >= 0

  const load = useCallback(
    (from: string, to: string) => {
      const today = todayInput()
      const effectiveTo = to > today ? today : to
      setLoading(true)
      setError(null)
      const prevRange = getPreviousRange(from, effectiveTo)
      const method = paymentMethod || undefined
      Promise.all([
        reportService.getRevenue({ from, to: effectiveTo, method }),
        reportService.getRevenue({ from: prevRange.from, to: prevRange.to, method }),
        reportService.getRenewals({ from, to: effectiveTo }),
        reportService.getMembers({ from, to: effectiveTo }),
        reportService.getTopPackages({ from, to: effectiveTo }),
      ])
        .then(([current, prev, renewalResult, memberResult, topPkgResult]) => {
          setData(current.breakdown)
          setPrevTotal(prev.total)
          setRenewals(renewalResult)
          setNewMembers(memberResult.total)
          setTopPackages(topPkgResult)
          setShowAllPackages(false)
        })
        .catch((err) => setError(getApiError(err, t('reports.revenue.loadFailed'))))
        .finally(() => setLoading(false))
    },
    [paymentMethod, t]
  )

  const handleLoad = useCallback(() => {
    if (mode === 'week') {
      const api = getWeekRange(year, week)
      const disp = getFullWeekRange(year, week)
      setLoadedDisplay(disp)
      load(api.from, api.to)
    } else if (mode === 'month') {
      const r = getMonthRange(year, month)
      setLoadedDisplay(r)
      load(r.from, r.to)
    } else if (mode === 'quarter') {
      const r = getQuarterRange(year, quarter)
      setLoadedDisplay(r)
      load(r.from, r.to)
    } else {
      setLoadedDisplay({ from: customFrom, to: customTo })
      load(customFrom, customTo)
    }
  }, [mode, year, week, month, quarter, customFrom, customTo, load])

  useEffect(() => {
    if (mode !== 'custom') handleLoad()
  }, [mode, year, week, month, quarter, handleLoad])

  const handleModeChange = useCallback((nextMode: FilterMode) => {
    if (nextMode === 'custom') setData([])
    setMode(nextMode)
  }, [])

  return {
    mode,
    year,
    setYear,
    week,
    setWeek,
    month,
    setMonth,
    quarter,
    setQuarter,
    customFrom,
    setCustomFrom,
    customTo,
    setCustomTo,
    paymentMethod,
    setPaymentMethod,
    data,
    prevTotal,
    renewals,
    newMembers,
    topPackages,
    showAllPackages,
    setShowAllPackages,
    loading,
    error,
    loadedDisplay,
    total,
    growth,
    uniqueDays,
    todayStr,
    isPartial,
    isPositive,
    handleLoad,
    handleModeChange,
  }
}
