import { Eye } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/actions'
import {
  Badge,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/data-display'
import { PaymentMethodIcon } from '@/components/payment/payment-methods'
import { formatVnd } from '@/utils/currency'
import { formatDateTime } from '@/utils/date'
import type { Payment } from '@/types/payment'
import {
  memberCode,
  memberName,
  paymentMethodLabel,
  paymentStatusLabel,
  paymentStatusTone,
  serviceName,
  staffCode,
  staffName,
  transactionCode,
  type Translate,
} from './invoice-helpers'

interface InvoiceTableProps {
  payments: Payment[]
  onSelectPayment: (payment: Payment) => void
}

export function InvoiceTable({ payments, onSelectPayment }: Readonly<InvoiceTableProps>) {
  const { t } = useTranslation('owner')
  const translate = t as Translate

  return (
    <TableContainer
      className="overflow-x-auto rounded-2xl border border-line-subtle bg-surface-card"
      bordered={false}
    >
      <Table className="w-full min-w-200 lg:min-w-280 border-collapse text-sm">
        <TableHeader>
          <TableRow className="border-b border-line-subtle">
            <TableHead className="p-3.5 text-left text-xs font-semibold text-fg-dim whitespace-nowrap">
              {t('reports.invoices.table.date')}
            </TableHead>
            <TableHead className="p-3.5 text-left text-xs font-semibold text-fg-dim whitespace-nowrap">
              {t('reports.invoices.table.id')}
            </TableHead>
            <TableHead className="p-3.5 text-left text-xs font-semibold text-fg-dim whitespace-nowrap">
              {t('reports.invoices.table.member')}
            </TableHead>
            <TableHead className="p-3.5 text-left text-xs font-semibold text-fg-dim whitespace-nowrap">
              {t('reports.invoices.table.package')}
            </TableHead>
            <TableHead className="p-3.5 text-right text-xs font-semibold text-fg-dim whitespace-nowrap">
              {t('reports.invoices.table.amount')}
            </TableHead>
            <TableHead className="p-3.5 text-left text-xs font-semibold text-fg-dim whitespace-nowrap">
              {t('reports.invoices.table.method')}
            </TableHead>
            <TableHead className="p-3.5 text-left text-xs font-semibold text-fg-dim whitespace-nowrap">
              {t('reports.invoices.table.status')}
            </TableHead>
            <TableHead className="p-3.5 text-left text-xs font-semibold text-fg-dim whitespace-nowrap">
              {t('reports.invoices.table.staff')}
            </TableHead>
            <TableHead className="p-3.5 text-right text-xs font-semibold text-fg-dim whitespace-nowrap">
              {t('reports.invoices.table.detail')}
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {payments.map((payment) => (
            <TableRow
              key={payment.paymentId}
              className="border-b border-line-subtle hover:bg-surface-card-hover transition-colors last:border-b-0"
            >
              <TableCell className="p-3.5 text-left align-top">
                <span className="block text-fg-primary font-semibold">
                  {formatDateTime(payment.paidAt)}
                </span>
              </TableCell>
              <TableCell className="p-3.5 text-left align-top">
                <span className="block text-fg-muted font-mono text-xs">
                  {transactionCode(payment)}
                </span>
              </TableCell>
              <TableCell className="p-3.5 text-left align-top">
                <span className="block text-fg-primary font-semibold">
                  {memberName(payment, translate)}
                </span>
                <span className="block mt-1 text-fg-muted text-xs">{memberCode(payment)}</span>
              </TableCell>
              <TableCell className="p-3.5 text-left align-top">
                <span className="block text-fg-primary font-semibold">{serviceName(payment)}</span>
                <span className="block mt-1 text-fg-muted text-xs">
                  {t('reports.invoices.packageReference', {
                    code: payment.service?.packageCode ?? payment.subscriptionId,
                  })}
                </span>
              </TableCell>
              <TableCell className="p-3.5 text-right align-top">
                <span className="block text-fg-primary font-bold whitespace-nowrap">
                  {formatVnd(payment.amount)}
                </span>
              </TableCell>
              <TableCell className="p-3.5 text-left align-top">
                <span className="inline-flex items-center gap-1.5 text-xs text-content-secondary">
                  <PaymentMethodIcon method={payment.method} size={15} />
                  {paymentMethodLabel(payment.method, translate)}
                </span>
              </TableCell>
              <TableCell className="p-3.5 text-left align-top">
                <Badge tone={paymentStatusTone(payment.status)} size="xs">
                  {paymentStatusLabel(payment.status, translate)}
                </Badge>
              </TableCell>
              <TableCell className="p-3.5 text-left align-top">
                <span className="block text-fg-primary font-semibold">
                  {staffName(payment, translate)}
                </span>
                <span className="block mt-1 text-fg-muted text-xs">{staffCode(payment)}</span>
              </TableCell>
              <TableCell className="p-3.5 text-right align-top">
                <div className="flex justify-end gap-2 whitespace-nowrap">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => onSelectPayment(payment)}
                    aria-label={t('reports.invoices.viewDetailAria', {
                      code: transactionCode(payment),
                    })}
                    title={t('reports.invoices.table.detail')}
                  >
                    <Eye size={16} />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  )
}
