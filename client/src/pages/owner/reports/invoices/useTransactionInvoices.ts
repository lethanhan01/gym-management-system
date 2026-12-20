import { useCallback, useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { getApiError } from '@/lib/api-error'
import { monthStart, todayInput } from '@/utils/date'
import paymentService from '@/services/payment.service'
import type { ListPaymentsParams, Payment, PaymentMethod, PaymentStatus } from '@/types/payment'
import { downloadPaymentListExcel } from '../invoice-excel'
import {
  EXPORT_PAGE_SIZE,
  getPaymentMethodOptions,
  getPaymentStatusOptions,
  getSortOptions,
  PAGE_SIZE,
  paymentStatusLabel,
  staffName,
  transactionCode,
  type Translate,
} from './invoice-helpers'

export function useTransactionInvoices() {
  const { t } = useTranslation('owner')
  const translate = t as Translate

  const [payments, setPayments] = useState<Payment[]>([])
  const [totalItems, setTotalItems] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [page, setPage] = useState(1)
  const [from, setFrom] = useState(monthStart)
  const [to, setTo] = useState(todayInput)
  const [method, setMethod] = useState<'' | PaymentMethod>('')
  const [status, setStatus] = useState<'' | PaymentStatus>('')
  const [sort, setSort] = useState('paid_at:desc')
  const [loading, setLoading] = useState(true)
  const [exporting, setExporting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [exportError, setExportError] = useState<string | null>(null)
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null)

  const paymentMethodOptions = useMemo(() => getPaymentMethodOptions(translate), [translate])
  const paymentStatusOptions = useMemo(() => getPaymentStatusOptions(translate), [translate])
  const sortOptions = useMemo(() => getSortOptions(translate), [translate])

  const buildListParams = useCallback(
    (targetPage: number, pageSize: number): ListPaymentsParams => ({
      page: targetPage,
      pageSize,
      from,
      to,
      method: method || undefined,
      status: status || undefined,
      sort,
    }),
    [from, method, sort, status, to]
  )

  const load = useCallback(
    async (targetPage = page) => {
      setLoading(true)
      setError(null)
      try {
        const result = await paymentService.list(buildListParams(targetPage, PAGE_SIZE))
        setPayments(result.data)
        setTotalItems(result.meta.totalItems)
        setTotalPages(result.meta.totalPages)
      } catch (err) {
        setError(getApiError(err, t('reports.invoices.loadFailed')))
      } finally {
        setLoading(false)
      }
    },
    [buildListParams, page, t]
  )

  const handleExportList = useCallback(async () => {
    setExporting(true)
    setExportError(null)
    try {
      const firstPage = await paymentService.list(buildListParams(1, EXPORT_PAGE_SIZE))
      if (firstPage.meta.totalItems === 0) {
        setExportError(t('reports.invoices.noMatchingInvoices'))
        return
      }

      const pagePromises = []
      for (let nextPage = 2; nextPage <= firstPage.meta.totalPages; nextPage += 1) {
        pagePromises.push(paymentService.list(buildListParams(nextPage, EXPORT_PAGE_SIZE)))
      }
      const remainingPages = await Promise.all(pagePromises)
      const allRows = [
        ...firstPage.data,
        ...remainingPages.flatMap((pageResult) => pageResult.data),
      ]

      downloadPaymentListExcel(
        allRows,
        {
          from,
          to,
          method:
            paymentMethodOptions.find((option) => option.value === method)?.label ??
            t('reports.revenue.paymentMethod.all'),
          status:
            paymentStatusOptions.find((option) => option.value === status)?.label ??
            t('reports.invoices.filterStatus.all'),
          sort: sortOptions.find((option) => option.value === sort)?.label ?? sort,
        },
        (p) => staffName(p, translate),
        (s) => paymentStatusLabel(s, translate),
        transactionCode,
        translate
      )
    } catch (err) {
      setExportError(getApiError(err, t('reports.invoices.exportFailed')))
    } finally {
      setExporting(false)
    }
  }, [
    buildListParams,
    from,
    method,
    paymentMethodOptions,
    paymentStatusOptions,
    sort,
    sortOptions,
    status,
    t,
    to,
    translate,
  ])

  useEffect(() => {
    void load(page)
  }, [load, page])

  const pageTotal = useMemo(
    () => payments.reduce((sum, payment) => sum + Number(payment.amount), 0),
    [payments]
  )
  const refundableCount = useMemo(
    () => payments.filter((payment) => payment.canRefund).length,
    [payments]
  )

  const handleFromChange = useCallback((value: string) => {
    setFrom(value)
    setPage(1)
  }, [])

  const handleToChange = useCallback((value: string) => {
    setTo(value)
    setPage(1)
  }, [])

  const handleMethodChange = useCallback((value: '' | PaymentMethod) => {
    setMethod(value)
    setPage(1)
  }, [])

  const handleStatusChange = useCallback((value: '' | PaymentStatus) => {
    setStatus(value)
    setPage(1)
  }, [])

  const handleSortChange = useCallback((value: string) => {
    setSort(value)
    setPage(1)
  }, [])

  return {
    payments,
    totalItems,
    totalPages,
    page,
    setPage,
    from,
    to,
    method,
    status,
    sort,
    loading,
    exporting,
    error,
    exportError,
    selectedPayment,
    setSelectedPayment,
    paymentMethodOptions,
    paymentStatusOptions,
    sortOptions,
    pageTotal,
    refundableCount,
    load,
    handleExportList,
    handleFromChange,
    handleToChange,
    handleMethodChange,
    handleStatusChange,
    handleSortChange,
  }
}
