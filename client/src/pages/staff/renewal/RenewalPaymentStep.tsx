import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { getApiError } from '@/lib/api-error'
import { formatVnd } from '@/utils/currency'
import type { TrainerStudentSummary } from '@/types/member'
import subscriptionService from '@/services/subscription.service'
import type { Subscription } from '@/types/subscription'
import paymentService from '@/services/payment.service'
import type { Package } from '@/types/package'
import type { Trainer } from '@/types/trainer'
import { Button } from '@/components/ui/actions'
import { FormField, Input } from '@/components/ui/forms'
import { PageErrorState } from '@/components/ui/layout'
import type { PaymentMethod, WizardMode } from './renewal.types'

export function RenewalPaymentStep({
  mode,
  member,
  subscription,
  selectedPackage,
  selectedTrainer,
  onBack,
  onSuccess,
}: Readonly<{
  mode: WizardMode
  member: TrainerStudentSummary
  subscription: Subscription | null
  selectedPackage: Package | null
  selectedTrainer: Trainer | null
  onBack: () => void
  onSuccess: (newEndDate: string, packageName: string) => void
}>) {
  const { t } = useTranslation('staff')

  const PAYMENT_METHODS: { value: PaymentMethod; label: string }[] = [
    { value: 'cash', label: t('renewal.cash') },
    { value: 'bank_card', label: t('renewal.bankCard') },
    { value: 'ewallet', label: t('renewal.ewallet') },
  ]

  const [method, setMethod] = useState<PaymentMethod>('cash')
  const [txRef, setTxRef] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const renewPrice = subscription?.package ? Number(subscription.package.price) : 0
  const newPrice = selectedPackage ? Number(selectedPackage.price) : 0
  const price = mode === 'renew' ? renewPrice : newPrice

  const durationDays =
    mode === 'renew'
      ? (subscription?.package?.durationDays ?? 0)
      : (selectedPackage?.durationDays ?? 0)

  const displayName =
    mode === 'renew' ? (subscription?.packageName ?? '—') : (selectedPackage?.name ?? '—')

  async function handleConfirm() {
    setSubmitting(true)
    setError(null)
    try {
      if (mode === 'renew' && subscription) {
        const result = await subscriptionService.renew(subscription.subscriptionId, {
          method,
          ...(txRef.trim() ? { transactionReference: txRef.trim() } : {}),
        })
        onSuccess(result.endDate, result.packageName ?? displayName)
      } else if (mode === 'new' && selectedPackage) {
        const sub = await subscriptionService.create(
          member.memberId,
          selectedPackage.packageId,
          selectedTrainer?.staffId
        )
        await paymentService.create({
          memberId: Number(member.memberId),
          subscriptionId: Number(sub.subscriptionId),
          method,
          amount: Number(selectedPackage.price),
          ...(txRef.trim() ? { transactionReference: txRef.trim() } : {}),
        })
        onSuccess(sub.endDate, selectedPackage.name)
      }
    } catch (err) {
      setError(getApiError(err, t('renewal.paymentFailed')))
    } finally {
      setSubmitting(false)
    }
  }

  let confirmBtnText =
    mode === 'renew'
      ? t('renewal.confirmRenewBtn', { amount: formatVnd(price) })
      : t('renewal.confirmNewBtn', { amount: formatVnd(price) })
  if (submitting) {
    confirmBtnText = t('renewal.processingPayment')
  }

  return (
    <div className="space-y-4">
      <div className="rogym-card rogym-card--compact p-5 space-y-3">
        <h3 className="text-sm font-bold text-fg-primary mb-1">
          {mode === 'renew' ? t('renewal.confirmRenew') : t('renewal.confirmNew')}
        </h3>
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="rounded-xl border border-line-subtle bg-surface-sunken p-3">
            <div className="text-xs text-fg-dim mb-1">{t('renewal.summaryMember')}</div>
            <div className="font-medium text-fg-primary">{member.fullName}</div>
            <div className="text-xs text-fg-dim">{member.memberCode}</div>
          </div>
          <div className="rounded-xl border border-line-subtle bg-surface-sunken p-3">
            <div className="text-xs text-fg-dim mb-1">
              {mode === 'renew' ? t('renewal.summaryPackageRenew') : t('renewal.summaryPackageNew')}
            </div>
            <div className="font-medium text-fg-primary">{displayName}</div>
            <div className="text-xs text-fg-dim">
              {t('renewal.addDays', { days: durationDays })}
            </div>
          </div>
          {selectedTrainer && (
            <div className="rounded-xl border border-line-subtle bg-surface-sunken p-3 col-span-2">
              <div className="text-xs text-fg-dim mb-1">{t('renewal.summaryTrainer')}</div>
              <div className="font-medium text-fg-primary">{selectedTrainer.fullName}</div>
              <div className="text-xs text-fg-dim capitalize">{selectedTrainer.position}</div>
            </div>
          )}
        </div>
        <div className="flex items-center justify-between rounded-xl border border-primary/25 bg-primary/10 px-4 py-3">
          <span className="text-fg-secondary font-medium">{t('renewal.totalPayment')}</span>
          <span className="text-lg font-bold text-action-accent">{formatVnd(price)}</span>
        </div>
      </div>

      <div className="rogym-card rogym-card--compact p-5 space-y-4">
        <h3 className="text-sm font-bold text-fg-primary">{t('renewal.paymentMethod')}</h3>

        <div className="flex gap-3 flex-wrap">
          {PAYMENT_METHODS.map((m) => (
            <Button
              key={m.value}
              type="button"
              variant={method === m.value ? 'primary' : 'outline'}
              size="compact"
              onClick={() => setMethod(m.value)}
            >
              {m.label}
            </Button>
          ))}
        </div>

        {method !== 'cash' && (
          <FormField label={t('renewal.transactionRef')} htmlFor="renewal-transaction-ref">
            <Input
              id="renewal-transaction-ref"
              value={txRef}
              onChange={(e) => setTxRef(e.target.value)}
              placeholder={t('renewal.transactionRefPlaceholder')}
            />
          </FormField>
        )}
      </div>

      {error && <PageErrorState message={error} />}

      <div className="flex justify-between">
        <Button type="button" variant="outline" onClick={onBack} disabled={submitting}>
          {t('renewal.back')}
        </Button>
        <Button type="button" variant="primary" onClick={handleConfirm} disabled={submitting}>
          {confirmBtnText}
        </Button>
      </div>
    </div>
  )
}
