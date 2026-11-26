import type { TFunction } from 'i18next'
import type { Payment, PaymentMethod, PaymentStatus } from '@/types/payment'

export const PAGE_SIZE = 12
export const EXPORT_PAGE_SIZE = 100
export type Translate = TFunction<'owner'>

export function paymentStatusTone(status: PaymentStatus): 'success' | 'danger' {
  return status === 'success' ? 'success' : 'danger'
}

export function transactionCode(payment: Payment): string {
  return payment.transactionReference || `PAY-${payment.paymentId.padStart(6, '0')}`
}

export function memberName(payment: Payment, t: Translate): string {
  return payment.member?.fullName ?? t('reports.invoices.memberFallback', { id: payment.memberId })
}

export function memberCode(payment: Payment): string {
  return payment.member?.memberCode ?? `ID ${payment.memberId}`
}

export function serviceName(payment: Payment): string {
  return payment.service?.name ?? payment.packageName
}

export function paymentMethodLabel(method: PaymentMethod, t: Translate): string {
  if (method === 'cash') return t('reports.revenue.paymentMethod.cash')
  if (method === 'bank_card') return t('reports.invoices.methodBankCard')
  if (method === 'ewallet') return t('reports.invoices.methodEwallet')
  return method
}

export function staffCode(payment: Payment): string {
  return payment.staff?.staffCode ?? '—'
}

export function paymentStatusLabel(status: PaymentStatus, t: Translate): string {
  return status === 'success'
    ? t('reports.invoices.status.success')
    : t('reports.invoices.status.failed')
}

export function staffName(payment: Payment, t: Translate): string {
  return payment.staff?.fullName ?? t('reports.invoices.unassigned')
}

export function getPaymentMethodOptions(
  t: Translate
): Array<{ value: '' | PaymentMethod; label: string }> {
  return [
    { value: '', label: t('reports.revenue.paymentMethod.all') },
    { value: 'cash', label: t('reports.revenue.paymentMethod.cash') },
    { value: 'bank_card', label: t('reports.invoices.methodBankCard') },
    { value: 'ewallet', label: t('reports.invoices.methodEwallet') },
  ]
}

export function getPaymentStatusOptions(
  t: Translate
): Array<{ value: '' | PaymentStatus; label: string }> {
  return [
    { value: '', label: t('reports.invoices.filterStatus.all') },
    { value: 'success', label: t('reports.invoices.filterStatus.success') },
    { value: 'failed', label: t('reports.invoices.filterStatus.failed') },
  ]
}

export function getSortOptions(t: Translate) {
  return [
    { value: 'paid_at:desc', label: t('reports.invoices.sort.newest') },
    { value: 'paid_at:asc', label: t('reports.invoices.sort.oldest') },
    { value: 'amount:desc', label: t('reports.invoices.sort.amountDesc') },
    { value: 'amount:asc', label: t('reports.invoices.sort.amountAsc') },
  ]
}
