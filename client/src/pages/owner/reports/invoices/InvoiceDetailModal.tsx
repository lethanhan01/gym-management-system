import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/actions'
import { Box } from '@/components/ui/layout'
import { Modal } from '@/components/ui/overlay'
import { formatVnd } from '@/utils/currency'
import { formatDateTime } from '@/utils/date'
import type { Payment } from '@/types/payment'
import {
  memberCode,
  memberName,
  paymentMethodLabel,
  paymentStatusLabel,
  serviceName,
  staffCode,
  staffName,
  transactionCode,
  type Translate,
} from './invoice-helpers'

function DetailItem({ label, value }: Readonly<{ label: string; value: string }>) {
  return (
    <Box className="flex flex-col gap-1 rounded-xl border border-border-subtle bg-surface-subtle p-3">
      <dt className="text-xs font-medium text-content-muted">{label}</dt>
      <dd className="text-sm font-semibold text-content-primary">{value}</dd>
    </Box>
  )
}

interface InvoiceDetailModalProps {
  payment: Payment | null
  onClose: () => void
}

export function InvoiceDetailModal({ payment, onClose }: Readonly<InvoiceDetailModalProps>) {
  const { t } = useTranslation('owner')
  const { t: tCommon } = useTranslation('common')
  const translate = t as Translate

  return (
    <Modal
      open={payment !== null}
      title={t('reports.invoices.detailModal.title')}
      onClose={onClose}
      size="2xl"
      footer={
        <Button variant="secondary" onClick={onClose}>
          {tCommon('button.close')}
        </Button>
      }
    >
      {payment && (
        <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <DetailItem
            label={t('reports.invoices.table.date')}
            value={formatDateTime(payment.paidAt)}
          />
          <DetailItem label={t('reports.invoices.table.id')} value={transactionCode(payment)} />
          <DetailItem
            label={t('reports.invoices.table.member')}
            value={`${memberName(payment, translate)} (${memberCode(payment)})`}
          />
          <DetailItem label={t('reports.invoices.table.package')} value={serviceName(payment)} />
          <DetailItem
            label={t('reports.invoices.table.amount')}
            value={formatVnd(payment.amount)}
          />
          {Number(payment.discountAmount ?? 0) > 0 ? (
            <>
              <DetailItem
                label={tCommon('promotions.invoice.originalAmount')}
                value={formatVnd(payment.originalAmount ?? payment.amount)}
              />
              <DetailItem
                label={tCommon('promotions.invoice.discountAmount')}
                value={`-${formatVnd(payment.discountAmount ?? 0)}`}
              />
              <DetailItem
                label={tCommon('promotions.invoice.appliedPromo')}
                value={
                  payment.appliedPromoCode
                    ? tCommon('promotions.checkout.promoCodeApplied', {
                        code: payment.appliedPromoCode,
                      })
                    : payment.appliedDiscountType === 'referral_50'
                      ? tCommon('promotions.checkout.referralApplied')
                      : (payment.promotionName ?? tCommon('promotions.invoice.none'))
                }
              />
            </>
          ) : null}
          <DetailItem
            label={t('reports.invoices.table.method')}
            value={paymentMethodLabel(payment.method, translate)}
          />
          <DetailItem
            label={t('reports.invoices.table.status')}
            value={paymentStatusLabel(payment.status, translate)}
          />
          <DetailItem
            label={t('reports.invoices.table.staff')}
            value={`${staffName(payment, translate)} (${staffCode(payment)})`}
          />
          <DetailItem
            label={t('reports.invoices.subscriptionLabel')}
            value={`#${payment.service?.subscriptionId ?? payment.subscriptionId}`}
          />
        </dl>
      )}
    </Modal>
  )
}
