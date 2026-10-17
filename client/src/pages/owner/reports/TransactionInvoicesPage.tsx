import { useCallback, useEffect, useMemo, useState } from 'react'
import { Eye, FileDown, ReceiptText, RotateCcw, WalletCards } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { TFunction } from 'i18next'
import { Badge, DatePickerInput, Modal } from '@/components/ui'
import { PaymentMethodIcon } from '@/components/payment/payment-methods'
import { Button } from '@/components/ui/Button'
import {
  OwnerEmptyState,
  OwnerErrorState,
  OwnerPage,
  OwnerPageHeader,
  OwnerPagination,
  OwnerSelect,
  OwnerSkeleton,
  OwnerStatCard,
} from '@/components/OwnerUI'
import { formatVnd } from '@/lib/currency'
import { formatDateTime, monthStart, todayInput } from '@/lib/date'
import { getApiError } from '@/lib/api-error'
import paymentService, {
  type ListPaymentsParams,
  type Payment,
  type PaymentMethod,
  type PaymentStatus,
} from '@/services/payment.service'
import { downloadPaymentListExcel } from './invoice-excel'

const PAGE_SIZE = 12
const EXPORT_PAGE_SIZE = 100
type Translate = TFunction<'owner'>

function paymentStatusTone(status: PaymentStatus): 'success' | 'danger' {
  return status === 'success' ? 'success' : 'danger'
}

function transactionCode(payment: Payment): string {
  return payment.transactionReference || `PAY-${payment.paymentId.padStart(6, '0')}`
}

function memberName(payment: Payment, t: Translate): string {
  return payment.member?.fullName ?? t('reports.invoices.memberFallback', { id: payment.memberId })
}

function memberCode(payment: Payment): string {
  return payment.member?.memberCode ?? `ID ${payment.memberId}`
}

function serviceName(payment: Payment): string {
  return payment.service?.name ?? payment.packageName
}

function paymentMethodLabel(method: PaymentMethod, t: Translate): string {
  if (method === 'cash') return t('reports.revenue.paymentMethod.cash')
  if (method === 'bank_card') return t('reports.invoices.methodBankCard')
  if (method === 'ewallet') return t('reports.invoices.methodEwallet')
  return method
}

function staffCode(payment: Payment): string {
  return payment.staff?.staffCode ?? '—'
}

function DetailItem({ label, value }: Readonly<{ label: string; value: string }>) {
  return (
    <div className="flex flex-col gap-1 rounded-xl border border-border-subtle bg-surface-subtle p-3">
      <span className="text-xs font-medium text-content-muted">{label}</span>
      <span className="text-sm font-semibold text-content-primary">{value}</span>
    </div>
  )
}

export default function TransactionInvoicesPage() {
  const { t } = useTranslation('owner')
  const { t: tCommon } = useTranslation('common')
  const translate = t as Translate

  const PAYMENT_METHOD_OPTIONS: Array<{ value: '' | PaymentMethod; label: string }> = [
    { value: '', label: t('reports.revenue.paymentMethod.all') },
    { value: 'cash', label: t('reports.revenue.paymentMethod.cash') },
    { value: 'bank_card', label: t('reports.invoices.methodBankCard') },
    { value: 'ewallet', label: t('reports.invoices.methodEwallet') },
  ]

  const PAYMENT_STATUS_OPTIONS: Array<{ value: '' | PaymentStatus; label: string }> = [
    { value: '', label: t('reports.invoices.filterStatus.all') },
    { value: 'success', label: t('reports.invoices.filterStatus.success') },
    { value: 'failed', label: t('reports.invoices.filterStatus.failed') },
  ]

  const SORT_OPTIONS = [
    { value: 'paid_at:desc', label: t('reports.invoices.sort.newest') },
    { value: 'paid_at:asc', label: t('reports.invoices.sort.oldest') },
    { value: 'amount:desc', label: t('reports.invoices.sort.amountDesc') },
    { value: 'amount:asc', label: t('reports.invoices.sort.amountAsc') },
  ]

  function paymentStatusLabel(status: PaymentStatus): string {
    return status === 'success'
      ? t('reports.invoices.status.success')
      : t('reports.invoices.status.failed')
  }

  function staffName(payment: Payment): string {
    return payment.staff?.fullName ?? t('reports.invoices.unassigned')
  }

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

  async function handleExportList() {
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
            PAYMENT_METHOD_OPTIONS.find((option) => option.value === method)?.label ??
            t('reports.revenue.paymentMethod.all'),
          status:
            PAYMENT_STATUS_OPTIONS.find((option) => option.value === status)?.label ??
            t('reports.invoices.filterStatus.all'),
          sort: SORT_OPTIONS.find((option) => option.value === sort)?.label ?? sort,
        },
        staffName,
        paymentStatusLabel,
        transactionCode,
        translate
      )
    } catch (err) {
      setExportError(getApiError(err, t('reports.invoices.exportFailed')))
    } finally {
      setExporting(false)
    }
  }

  useEffect(() => {
    void load(page)
  }, [load, page])

  function resetToFirstPage() {
    setPage(1)
  }

  const pageTotal = useMemo(
    () => payments.reduce((sum, payment) => sum + Number(payment.amount), 0),
    [payments]
  )
  const refundableCount = payments.filter((payment) => payment.canRefund).length

  return (
    <OwnerPage>
      <OwnerPageHeader
        eyebrow={t('reports.invoices.eyebrow')}
        title={t('reports.invoices.title')}
        description={t('reports.invoices.subtitle')}
        actions={
          <Button
            variant="outline-white"
            onClick={handleExportList}
            disabled={totalItems === 0}
            loading={exporting}
            aria-label={t('reports.invoices.exportBtn')}
            title={t('reports.invoices.exportBtn')}
          >
            <FileDown size={16} />
            {t('reports.invoices.exportBtn')}
          </Button>
        }
      />

      <div className="grid gap-4 md:grid-cols-3">
        <OwnerStatCard
          icon={<ReceiptText size={18} />}
          label={t('reports.invoices.kpi.totalTransactions')}
          value={String(totalItems)}
          hint={t('reports.invoices.byCurrentFilter')}
          accent
        />
        <OwnerStatCard
          icon={<WalletCards size={18} />}
          label={t('reports.invoices.kpi.pageTotal')}
          value={formatVnd(pageTotal)}
          hint={t('reports.invoices.pageTransactionsHint', { count: payments.length })}
        />
        <OwnerStatCard
          icon={<RotateCcw size={18} />}
          label={t('reports.invoices.kpi.refundable')}
          value={String(refundableCount)}
          hint={t('reports.invoices.successInPage')}
        />
      </div>

      <div className="rounded-2xl border border-line-subtle bg-surface-card grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] items-end gap-4 p-5">
        <label className="block space-y-2">
          <span className="text-xs font-medium text-content-secondary">{t('reports.invoices.filter.from')}</span>
          <DatePickerInput
            value={from}
            max={to}
            onChange={(value) => {
              setFrom(value)
              resetToFirstPage()
            }}
            aria-label={t('reports.invoices.filter.from')}
          />
        </label>
        <label className="block space-y-2">
          <span className="text-xs font-medium text-content-secondary">{t('reports.invoices.filter.to')}</span>
          <DatePickerInput
            value={to}
            min={from}
            max={todayInput()}
            onChange={(value) => {
              setTo(value)
              resetToFirstPage()
            }}
            aria-label={t('reports.invoices.filter.to')}
          />
        </label>
        <label className="block space-y-2">
          <span className="text-xs font-medium text-content-secondary">{t('reports.invoices.filter.method')}</span>
          <OwnerSelect
            value={method}
            onValueChange={(value) => {
              setMethod(value as '' | PaymentMethod)
              resetToFirstPage()
            }}
            ariaLabel={t('reports.invoices.filter.method')}
          >
            {PAYMENT_METHOD_OPTIONS.map((option) => (
              <option key={option.value || 'all'} value={option.value}>
                {option.label}
              </option>
            ))}
          </OwnerSelect>
        </label>
        <label className="block space-y-2">
          <span className="text-xs font-medium text-content-secondary">{t('reports.invoices.filter.status')}</span>
          <OwnerSelect
            value={status}
            onValueChange={(value) => {
              setStatus(value as '' | PaymentStatus)
              resetToFirstPage()
            }}
            ariaLabel={t('reports.invoices.filter.status')}
          >
            {PAYMENT_STATUS_OPTIONS.map((option) => (
              <option key={option.value || 'all'} value={option.value}>
                {option.label}
              </option>
            ))}
          </OwnerSelect>
        </label>
        <label className="block space-y-2">
          <span className="text-xs font-medium text-content-secondary">{t('reports.invoices.filter.sort')}</span>
          <OwnerSelect
            value={sort}
            onValueChange={(value) => {
              setSort(value)
              resetToFirstPage()
            }}
            ariaLabel={t('reports.invoices.filter.sort')}
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </OwnerSelect>
        </label>
        <Button
          variant="primary"
          className="self-end"
          onClick={() => {
            void load(page)
          }}
          loading={loading}
        >
          {t('reports.invoices.filter.reload')}
        </Button>
      </div>

      {exportError && (
        <div className="rounded-xl border border-status-danger-border bg-status-danger-bg px-4 py-3 text-sm text-status-danger-fg" role="alert">
          {exportError}
        </div>
      )}

      {loading && payments.length === 0 ? (
        <OwnerSkeleton rows={6} />
      ) : error ? (
        <OwnerErrorState message={error} onRetry={() => load(page)} />
      ) : payments.length === 0 ? (
        <OwnerEmptyState
          title={t('reports.invoices.noTransactions')}
          description={t('reports.invoices.tryOtherFilter')}
        />
      ) : (
        <>
          <div className="overflow-x-auto rounded-2xl border border-line-subtle bg-surface-card">
            <table className="w-full min-w-[800px] lg:min-w-[1120px] border-collapse text-sm">
              <thead>
                <tr className="border-b border-line-subtle">
                  <th className="p-3.5 text-left text-xs font-semibold text-fg-dim whitespace-nowrap">{t('reports.invoices.table.date')}</th>
                  <th className="p-3.5 text-left text-xs font-semibold text-fg-dim whitespace-nowrap">{t('reports.invoices.table.id')}</th>
                  <th className="p-3.5 text-left text-xs font-semibold text-fg-dim whitespace-nowrap">{t('reports.invoices.table.member')}</th>
                  <th className="p-3.5 text-left text-xs font-semibold text-fg-dim whitespace-nowrap">{t('reports.invoices.table.package')}</th>
                  <th className="p-3.5 text-right text-xs font-semibold text-fg-dim whitespace-nowrap">{t('reports.invoices.table.amount')}</th>
                  <th className="p-3.5 text-left text-xs font-semibold text-fg-dim whitespace-nowrap">{t('reports.invoices.table.method')}</th>
                  <th className="p-3.5 text-left text-xs font-semibold text-fg-dim whitespace-nowrap">{t('reports.invoices.table.status')}</th>
                  <th className="p-3.5 text-left text-xs font-semibold text-fg-dim whitespace-nowrap">{t('reports.invoices.table.staff')}</th>
                  <th className="p-3.5 text-right text-xs font-semibold text-fg-dim whitespace-nowrap">{t('reports.invoices.table.detail')}</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((payment) => (
                  <tr key={payment.paymentId} className="border-b border-line-subtle hover:bg-surface-card-hover transition-colors last:border-b-0">
                    <td className="p-3.5 text-left align-top">
                      <span className="block text-fg-primary font-semibold">
                        {formatDateTime(payment.paidAt)}
                      </span>
                    </td>
                    <td className="p-3.5 text-left align-top">
                      <span className="block text-fg-muted font-mono text-xs">{transactionCode(payment)}</span>
                    </td>
                    <td className="p-3.5 text-left align-top">
                      <span className="block text-fg-primary font-semibold">
                        {memberName(payment, translate)}
                      </span>
                      <span className="block mt-1 text-fg-muted text-xs">{memberCode(payment)}</span>
                    </td>
                    <td className="p-3.5 text-left align-top">
                      <span className="block text-fg-primary font-semibold">{serviceName(payment)}</span>
                      <span className="block mt-1 text-fg-muted text-xs">
                        {t('reports.invoices.packageReference', {
                          code: payment.service?.packageCode ?? payment.subscriptionId,
                        })}
                      </span>
                    </td>
                    <td className="p-3.5 text-right align-top">
                      <span className="block text-fg-primary font-bold whitespace-nowrap">{formatVnd(payment.amount)}</span>
                    </td>
                    <td className="p-3.5 text-left align-top">
                      <span className="inline-flex items-center gap-1.5 text-xs text-content-secondary">
                        <PaymentMethodIcon method={payment.method} size={15} />
                        {paymentMethodLabel(payment.method, translate)}
                      </span>
                    </td>
                    <td className="p-3.5 text-left align-top">
                      <Badge tone={paymentStatusTone(payment.status)} size="xs">
                        {paymentStatusLabel(payment.status)}
                      </Badge>
                    </td>
                    <td className="p-3.5 text-left align-top">
                      <span className="block text-fg-primary font-semibold">{staffName(payment)}</span>
                      <span className="block mt-1 text-fg-muted text-xs">{staffCode(payment)}</span>
                    </td>
                    <td className="p-3.5 text-right align-top">
                      <div className="flex justify-end gap-2 whitespace-nowrap">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setSelectedPayment(payment)}
                          aria-label={t('reports.invoices.viewDetailAria', {
                            code: transactionCode(payment),
                          })}
                          title={t('reports.invoices.table.detail')}
                        >
                          <Eye size={16} />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <OwnerPagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </>
      )}

      <Modal
        open={selectedPayment !== null}
        title={t('reports.invoices.detailModal.title')}
        onClose={() => setSelectedPayment(null)}
        size="2xl"
        footer={
          <Button
            variant="secondary"
            onClick={() => setSelectedPayment(null)}
          >
            {tCommon('button.close')}
          </Button>
        }
      >
        {selectedPayment && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <DetailItem
              label={t('reports.invoices.table.date')}
              value={formatDateTime(selectedPayment.paidAt)}
            />
            <DetailItem
              label={t('reports.invoices.table.id')}
              value={transactionCode(selectedPayment)}
            />
            <DetailItem
              label={t('reports.invoices.table.member')}
              value={`${memberName(selectedPayment, translate)} (${memberCode(selectedPayment)})`}
            />
            <DetailItem
              label={t('reports.invoices.table.package')}
              value={serviceName(selectedPayment)}
            />
            <DetailItem
              label={t('reports.invoices.table.amount')}
              value={formatVnd(selectedPayment.amount)}
            />
            <DetailItem
              label={t('reports.invoices.table.method')}
              value={paymentMethodLabel(selectedPayment.method, translate)}
            />
            <DetailItem
              label={t('reports.invoices.table.status')}
              value={paymentStatusLabel(selectedPayment.status)}
            />
            <DetailItem
              label={t('reports.invoices.table.staff')}
              value={`${staffName(selectedPayment)} (${staffCode(selectedPayment)})`}
            />
            <DetailItem
              label={t('reports.invoices.subscriptionLabel')}
              value={`#${selectedPayment.service?.subscriptionId ?? selectedPayment.subscriptionId}`}
            />
          </div>
        )}
      </Modal>
    </OwnerPage>
  )
}
