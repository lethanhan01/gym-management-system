import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/actions'
import { Card } from '@/components/ui/data-display'
import { Alert } from '@/components/ui/feedback'
import { Checkbox, Form, FormField, Input } from '@/components/ui/forms'
import { Grid } from '@/components/ui/layout'
import { Heading, Text } from '@/components/ui/typography'
import { type CreatePaymentAccountPayload } from '@/services/paymentAccount.service'
import { type PaymentMethod } from '@/services/payment.service'
import { getSavablePaymentMethodOptions } from '@/components/payment/payment-method-data'
import { cn } from '@/utils/cn'

interface PaymentAccountFormProps {
  onSave: (payload: CreatePaymentAccountPayload) => Promise<void>
  isSaving: boolean
}

export function PaymentAccountForm({ onSave, isSaving }: PaymentAccountFormProps) {
  const { t } = useTranslation('member')
  const [type, setType] = useState<PaymentMethod>('bank_card')
  const [provider, setProvider] = useState('')
  const [accountRef, setAccountRef] = useState('')
  const [label, setLabel] = useState('')
  const [isDefault, setIsDefault] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [formSuccess, setFormSuccess] = useState(false)

  function resetForm() {
    setType('bank_card')
    setProvider('')
    setAccountRef('')
    setLabel('')
    setIsDefault(false)
    setFormError(null)
  }

  async function handleSubmit(e?: React.FormEvent) {
    if (e) e.preventDefault()
    const payload: CreatePaymentAccountPayload = { type, isDefault }
    if (type === 'bank_card' || type === 'ewallet') {
      payload.provider = provider
      payload.accountRef = accountRef
    }
    if (label.trim()) payload.label = label.trim()

    setFormError(null)
    setFormSuccess(false)
    try {
      await onSave(payload)
      resetForm()
      setFormSuccess(true)
      setTimeout(() => setFormSuccess(false), 3000)
    } catch {
      setFormError(t('paymentAccounts.submitError'))
    }
  }

  return (
    <Card as="article" variant="compact" className="p-6 flex flex-col gap-4">
      <Heading as="h3" size="sm" className="text-base font-bold text-fg-primary">
        {t('paymentAccounts.formTitle')}
      </Heading>

      <Grid cols={2} gap={3}>
        {getSavablePaymentMethodOptions().map((opt) => (
          <Button
            variant="plain"
            size="compact"
            key={opt.value}
            type="button"
            onClick={() => setType(opt.value)}
            className={cn(
              'flex flex-col items-center justify-center gap-1.5 rounded-xl py-3 px-3 text-xs font-medium text-center transition-all cursor-pointer border',
              type === opt.value
                ? 'border-[1.5px] border-action-primary bg-status-success-bg text-action-primary shadow-[0_0_12px_var(--color-action-primary-soft-border)]'
                : 'border-line-subtle bg-surface-sunken text-fg-secondary hover:border-line-hover hover:bg-surface-card-hover hover:text-fg-primary'
            )}
          >
            <opt.Icon size={20} className="shrink-0" />
            <Text as="span" size="xs" className="leading-tight">
              {opt.label}
            </Text>
          </Button>
        ))}
      </Grid>

      <Form onSubmit={handleSubmit} aria-label={t('paymentAccounts.formTitle')} className="flex flex-col gap-4">
        {type === 'bank_card' && (
          <>
            <FormField label={t('paymentAccounts.fieldBankName')}>
              <Input
                aria-label={t('paymentAccounts.fieldBankName')}
                placeholder="Vietcombank, BIDV, Techcombank..."
                value={provider}
                onChange={(e) => setProvider(e.target.value)}
              />
            </FormField>
            <FormField label={t('paymentAccounts.fieldAccountNo')}>
              <Input
                aria-label={t('paymentAccounts.fieldAccountNo')}
                placeholder="1234567890"
                value={accountRef}
                onChange={(e) => setAccountRef(e.target.value)}
              />
            </FormField>
          </>
        )}
        {type === 'ewallet' && (
          <>
            <FormField label={t('paymentAccounts.fieldWallet')}>
              <Input
                aria-label={t('paymentAccounts.fieldWallet')}
                placeholder="MoMo, ZaloPay, VNPay..."
                value={provider}
                onChange={(e) => setProvider(e.target.value)}
              />
            </FormField>
            <FormField label={t('paymentAccounts.fieldPhone')}>
              <Input
                aria-label={t('paymentAccounts.fieldPhone')}
                placeholder="0912 345 678"
                value={accountRef}
                onChange={(e) => setAccountRef(e.target.value)}
              />
            </FormField>
          </>
        )}

        <FormField label={t('paymentAccounts.fieldDisplayName')}>
          <Input
            aria-label={t('paymentAccounts.fieldDisplayName')}
            placeholder="VD: Thẻ chính, Ví cá nhân..."
            value={label}
            onChange={(e) => setLabel(e.target.value)}
          />
        </FormField>

        <Checkbox
          checked={isDefault}
          onChange={(e) => setIsDefault(e.target.checked)}
          label={t('paymentAccounts.checkboxDefault')}
        />

        {formError ? <Alert tone="danger" description={formError} /> : null}
        {formSuccess ? <Alert tone="success" description={t('paymentAccounts.submitSuccess')} /> : null}

        <Button
          variant="primary"
          type="submit"
          disabled={isSaving}
          loading={isSaving}
          className="w-full justify-center mt-1"
        >
          {t('paymentAccounts.buttonSave')}
        </Button>
      </Form>
    </Card>
  )
}
