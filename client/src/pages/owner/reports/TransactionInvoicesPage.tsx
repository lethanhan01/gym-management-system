import { FileDown, ReceiptText, RotateCcw, WalletCards } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/actions'
import { StatCard } from '@/components/ui/data-display'
import { Page, PageEmptyState, PageErrorState, PageHeader, PageSkeleton } from '@/components/ui/layout'
import { Pagination } from '@/components/ui/navigation'
import { formatVnd } from '@/utils/currency'
import { InvoiceDetailModal } from './invoices/InvoiceDetailModal'
import { InvoiceFiltersBar } from './invoices/InvoiceFiltersBar'
import { InvoiceTable } from './invoices/InvoiceTable'
import { useTransactionInvoices } from './invoices/useTransactionInvoices'

export default function TransactionInvoicesPage() {
  const { t } = useTranslation('owner')
  const invoices = useTransactionInvoices()

  return (
    <Page>
      <PageHeader
        eyebrow={t('reports.invoices.eyebrow')}
        title={t('reports.invoices.title')}
        description={t('reports.invoices.subtitle')}
        actions={
          <Button
            variant="outline-white"
            onClick={() => {
              void invoices.handleExportList()
            }}
            disabled={invoices.totalItems === 0}
            loading={invoices.exporting}
            aria-label={t('reports.invoices.exportBtn')}
            title={t('reports.invoices.exportBtn')}
          >
            <FileDown size={16} />
            {t('reports.invoices.exportBtn')}
          </Button>
        }
      />

      <section className="grid gap-4 md:grid-cols-3">
        <StatCard
          icon={<ReceiptText size={18} />}
          label={t('reports.invoices.kpi.totalTransactions')}
          value={String(invoices.totalItems)}
          hint={t('reports.invoices.byCurrentFilter')}
          tone="accent"
        />
        <StatCard
          icon={<WalletCards size={18} />}
          label={t('reports.invoices.kpi.pageTotal')}
          value={formatVnd(invoices.pageTotal)}
          hint={t('reports.invoices.pageTransactionsHint', { count: invoices.payments.length })}
        />
        <StatCard
          icon={<RotateCcw size={18} />}
          label={t('reports.invoices.kpi.refundable')}
          value={String(invoices.refundableCount)}
          hint={t('reports.invoices.successInPage')}
        />
      </section>

      <InvoiceFiltersBar
        from={invoices.from}
        to={invoices.to}
        method={invoices.method}
        status={invoices.status}
        sort={invoices.sort}
        loading={invoices.loading}
        paymentMethodOptions={invoices.paymentMethodOptions}
        paymentStatusOptions={invoices.paymentStatusOptions}
        sortOptions={invoices.sortOptions}
        onFromChange={invoices.handleFromChange}
        onToChange={invoices.handleToChange}
        onMethodChange={invoices.handleMethodChange}
        onStatusChange={invoices.handleStatusChange}
        onSortChange={invoices.handleSortChange}
        onReload={() => {
          void invoices.load(invoices.page)
        }}
      />

      {invoices.exportError && (
        <p
          className="rounded-xl border border-status-danger-border bg-status-danger-bg px-4 py-3 text-sm text-status-danger-fg"
          role="alert"
        >
          {invoices.exportError}
        </p>
      )}

      {invoices.loading && invoices.payments.length === 0 ? (
        <PageSkeleton rows={6} />
      ) : invoices.error ? (
        <PageErrorState message={invoices.error} onRetry={() => invoices.load(invoices.page)} />
      ) : invoices.payments.length === 0 ? (
        <PageEmptyState
          title={t('reports.invoices.noTransactions')}
          description={t('reports.invoices.tryOtherFilter')}
        />
      ) : (
        <>
          <InvoiceTable
            payments={invoices.payments}
            onSelectPayment={invoices.setSelectedPayment}
          />
          <Pagination
            page={invoices.page}
            totalPages={invoices.totalPages}
            onPageChange={invoices.setPage}
          />
        </>
      )}

      <InvoiceDetailModal
        payment={invoices.selectedPayment}
        onClose={() => invoices.setSelectedPayment(null)}
      />
    </Page>
  )
}
