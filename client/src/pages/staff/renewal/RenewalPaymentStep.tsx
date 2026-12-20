import { useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { getApiError } from '@/lib/api-error'
import { formatVnd } from '@/utils/currency'
import type { TrainerStudentSummary } from '@/types/member'
import subscriptionService from '@/services/subscription.service'
import type { Subscription } from '@/types/subscription'
import paymentService from '@/services/payment.service'
import type { Package } from '@/types/package'
import type { Trainer } from '@/types/trainer'
import {
  PromotionCheckoutBox,
  type PromotionCheckoutState,
} from '@/components/payment/PromotionCheckoutBox'
import { Button } from '@/components/ui/actions'
import { Alert } from '@/components/ui/feedback'
import { FormField, Input } from '@/components/ui/forms'
import { Box, Flex, PageErrorState } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'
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
  const { t } = useTranslation(['staff', 'common'])

  const PAYMENT_METHODS: { value: PaymentMethod; label: string }[] = [
    { value: 'cash', label: t('renewal.cash') },
    { value: 'bank_card', label: t('renewal.bankCard') },
    { value: 'ewallet', label: t('renewal.ewallet') },
  ]

  const [method, setMethod] = useState<PaymentMethod>('cash')
  const [txRef, setTxRef] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [promoState, setPromoState] = useState<PromotionCheckoutState>({
    appliedPromoCode: null,
    preview: null,
    isFree: false,
  })
  const handlePromoChange = useCallback((next: PromotionCheckoutState) => {
    setPromoState(next)
  }, [])

  const renewPrice = subscription?.package ? Number(subscription.package.price) : 0
  const newPrice = selectedPackage ? Number(selectedPackage.price) : 0
  const basePrice = mode === 'renew' ? renewPrice : newPrice
  const price = promoState.preview ? promoState.preview.finalAmount : basePrice
  const targetPackageId =
    mode === 'renew' ? (subscription?.packageId ?? subscription?.package?.packageId) : selectedPackage?.packageId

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
          method: promoState.isFree ? 'cash' : method,
          ...(!promoState.isFree && txRef.trim() ? { transactionReference: txRef.trim() } : {}),
          ...(promoState.appliedPromoCode ? { promoCode: promoState.appliedPromoCode } : {}),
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
          method: promoState.isFree ? 'cash' : method,
          amount: price,
          ...(!promoState.isFree && txRef.trim() ? { transactionReference: txRef.trim() } : {}),
          ...(promoState.appliedPromoCode ? { promoCode: promoState.appliedPromoCode } : {}),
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
    <section className="space-y-4">
      <Alert
        tone="warning"
        title={t('common:paymentDemo.title')}
        description={t('common:paymentDemo.description')}
      />
      <section className="rogym-card rogym-card--compact p-5 space-y-3">
        <h3 className="text-sm font-bold text-fg-primary mb-1">
          {mode === 'renew' ? t('renewal.confirmRenew') : t('renewal.confirmNew')}
        </h3>
        <dl className="grid grid-cols-2 gap-3 text-sm">
          <Box className="rounded-xl border border-line-subtle bg-surface-sunken p-3">
            <dt className="text-xs text-fg-dim mb-1">{t('renewal.summaryMember')}</dt>
            <dd className="font-medium text-fg-primary">{member.fullName}</dd>
            <dd className="text-xs text-fg-dim">{member.memberCode}</dd>
          </Box>
          <Box className="rounded-xl border border-line-subtle bg-surface-sunken p-3">
            <dt className="text-xs text-fg-dim mb-1">
              {mode === 'renew' ? t('renewal.summaryPackageRenew') : t('renewal.summaryPackageNew')}
            </dt>
            <dd className="font-medium text-fg-primary">{displayName}</dd>
            <dd className="text-xs text-fg-dim">
              {t('renewal.addDays', { days: durationDays })}
            </dd>
          </Box>
          {selectedTrainer && (
            <Box className="rounded-xl border border-line-subtle bg-surface-sunken p-3 col-span-2">
              <dt className="text-xs text-fg-dim mb-1">{t('renewal.summaryTrainer')}</dt>
              <dd className="font-medium text-fg-primary">{selectedTrainer.fullName}</dd>
              <dd className="text-xs text-fg-dim capitalize">{selectedTrainer.position}</dd>
            </Box>
          )}
        </dl>
        <Flex align="center" justify="between" className="rounded-xl border border-primary/25 bg-primary/10 px-4 py-3">
          <Text as="span" className="text-fg-secondary font-medium">{t('renewal.totalPayment')}</Text>
          <Text as="span" className="text-lg font-bold text-action-accent">{formatVnd(price)}</Text>
        </Flex>
      </section>

      <PromotionCheckoutBox
        packageId={targetPackageId}
        basePrice={basePrice}
        context={mode === 'renew' ? 'renew' : 'buy'}
        memberId={member.memberId}
        onPreviewChange={handlePromoChange}
      />

      {!promoState.isFree ? (
        <section className="rogym-card rogym-card--compact p-5 space-y-4">
          <h3 className="text-sm font-bold text-fg-primary">{t('renewal.paymentMethod')}</h3>

          <Flex gap={3} wrap="wrap">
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
          </Flex>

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
        </section>
      ) : null}

      {error && <PageErrorState message={error} />}

      <footer className="flex justify-between">
        <Button type="button" variant="outline" onClick={onBack} disabled={submitting}>
          {t('renewal.back')}
        </Button>
        <Button type="button" variant="primary" onClick={handleConfirm} disabled={submitting}>
          {confirmBtnText}
        </Button>
      </footer>
    </section>
  )
}
