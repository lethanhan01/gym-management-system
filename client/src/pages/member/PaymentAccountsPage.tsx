import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Trash2, Star } from 'lucide-react'
import {
  Alert,
  Badge,
  Button,
  Card,
  Checkbox,
  FormField,
  Input,
  Page,
  PageEmptyState,
  PageHeader,
  PageSkeleton,
} from '@/components/ui'
import paymentAccountService, { type PaymentAccount, type CreatePaymentAccountPayload } from '@/services/paymentAccount.service'
import { type PaymentMethod } from '@/services/payment.service'
import { useAuthStore } from '@/stores/authStore'
import {
  getPaymentMethodLabel,
  getSavablePaymentMethodOptions,
  maskPaymentAccountRef,
} from '@/components/payment/payment-method-data'
import { PaymentMethodIcon } from '@/components/payment/payment-methods'
import { cn } from '@/lib/utils'

export default function PaymentAccountsPage() {
  const { t } = useTranslation('member')
  const user = useAuthStore(state => state.user)

  const [accounts, setAccounts]   = useState<PaymentAccount[]>([])
  const [loading, setLoading]     = useState(true)
  const [saving, setSaving]       = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [formSuccess, setFormSuccess] = useState(false)

  const [type, setType]             = useState<PaymentMethod>('bank_card')
  const [provider, setProvider]     = useState('')
  const [accountRef, setAccountRef] = useState('')
  const [label, setLabel]           = useState('')
  const [isDefault, setIsDefault]   = useState(false)

  useEffect(() => {
    if (!user?.memberId) return
    paymentAccountService.list(user.memberId)
      .then(setAccounts)
      .catch(() => setAccounts([]))
      .finally(() => setLoading(false))
  }, [user?.memberId])

  function resetForm() {
    setType('bank_card')
    setProvider('')
    setAccountRef('')
    setLabel('')
    setIsDefault(false)
    setFormError(null)
  }

  async function handleSave() {
    if (!user?.memberId) return
    const payload: CreatePaymentAccountPayload = { type, isDefault }
    if (type === 'bank_card') { payload.provider = provider; payload.accountRef = accountRef }
    if (type === 'ewallet')   { payload.provider = provider; payload.accountRef = accountRef }
    if (label.trim()) payload.label = label.trim()

    setSaving(true)
    setFormError(null)
    setFormSuccess(false)
    try {
      const created = await paymentAccountService.create(user.memberId, payload)
      if (isDefault) {
        setAccounts(prev => [created, ...prev.map(a => ({ ...a, isDefault: false }))])
      } else {
        setAccounts(prev => [...prev, created])
      }
      resetForm()
      setFormSuccess(true)
      setTimeout(() => setFormSuccess(false), 3000)
    } catch {
      setFormError(t('paymentAccounts.submitError'))
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(accountId: number) {
    if (!user?.memberId) return
    await paymentAccountService.remove(user.memberId, accountId)
    setAccounts(prev => prev.filter(a => a.accountId !== accountId))
  }

  function handleSetDefault(accountId: number) {
    if (!user?.memberId) return
    setAccounts(prev => prev.map(a => ({ ...a, isDefault: a.accountId === accountId })))
    paymentAccountService.setDefault(user.memberId, accountId).catch(() => {})
  }

  function renderAccountsList() {
    if (loading) {
      return <PageSkeleton rows={3} />
    }
    if (accounts.length === 0) {
      return (
        <PageEmptyState
          title={t('paymentAccounts.emptyTitle')}
          description={t('paymentAccounts.emptyDescription')}
        />
      )
    }
    return (
      <div className="flex flex-col gap-3">
        {accounts.map(acc => (
          <Card
            as="article"
            key={acc.accountId}
            variant="compact"
            className={cn(
              'px-5 py-4 flex items-center gap-4 transition-colors',
              acc.isDefault && 'border-status-success-border'
            )}
          >
            <div className="text-action-accent shrink-0">
              <PaymentMethodIcon method={acc.type} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <p className="text-sm font-medium text-fg-primary">
                  {acc.label || acc.provider || getPaymentMethodLabel(acc.type)}
                </p>
                {acc.isDefault && (
                  <Badge
                    tone="success"
                    size="xs"
                    leftIcon={<Star size={9} fill="currentColor" />}
                  >
                    {t('paymentAccounts.defaultBadge')}
                  </Badge>
                )}
              </div>
              <p className="text-xs text-fg-secondary mt-0.5">
                {getPaymentMethodLabel(acc.type)}
                {acc.provider && acc.provider !== acc.label ? ` · ${acc.provider}` : ''}
                {acc.accountRef ? ` · ${maskPaymentAccountRef(acc.accountRef)}` : ''}
              </p>
            </div>

            {!acc.isDefault && (
              <Button
                variant="icon"
                onClick={() => handleSetDefault(acc.accountId)}
                title={t('paymentAccounts.buttonSetDefault')}
                className="text-fg-disabled hover:text-status-warning-fg"
              >
                <Star size={15} />
              </Button>
            )}

            <Button
              variant="icon"
              onClick={() => handleDelete(acc.accountId)}
              title={t('paymentAccounts.buttonDelete')}
              className="text-fg-disabled hover:text-status-danger-fg"
            >
              <Trash2 size={15} />
            </Button>
          </Card>
        ))}
      </div>
    )
  }

  return (
    <Page>
      <PageHeader
        eyebrow={t('paymentAccounts.eyebrow')}
        title={t('paymentAccounts.title')}
        description={t('paymentAccounts.description')}
      />

      <main className="grid gap-5 xl:grid-cols-2">
        {/* ── LEFT: accounts list ── */}
        <section aria-label={t('paymentAccounts.title')}>
          {renderAccountsList()}
        </section>

        {/* ── RIGHT: quick add card ── */}
        <aside aria-label={t('paymentAccounts.formTitle')} className="xl:self-start">
          <Card as="article" variant="compact" className="p-6 flex flex-col gap-4">
            <h3 className="text-base font-bold text-fg-primary">
              {t('paymentAccounts.formTitle')}
            </h3>

            {/* Type selector */}
            <div className="grid grid-cols-2 gap-3">
              {getSavablePaymentMethodOptions().map(opt => (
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
                  <span className="leading-tight">{opt.label}</span>
                </Button>
              ))}
            </div>

            {type === 'bank_card' && (
              <>
                <FormField label={t('paymentAccounts.fieldBankName')}>
                  <Input
                    placeholder="Vietcombank, BIDV, Techcombank..."
                    value={provider}
                    onChange={e => setProvider(e.target.value)}
                  />
                </FormField>
                <FormField label={t('paymentAccounts.fieldAccountNo')}>
                  <Input
                    placeholder="1234567890"
                    value={accountRef}
                    onChange={e => setAccountRef(e.target.value)}
                  />
                </FormField>
              </>
            )}
            {type === 'ewallet' && (
              <>
                <FormField label={t('paymentAccounts.fieldWallet')}>
                  <Input
                    placeholder="MoMo, ZaloPay, VNPay..."
                    value={provider}
                    onChange={e => setProvider(e.target.value)}
                  />
                </FormField>
                <FormField label={t('paymentAccounts.fieldPhone')}>
                  <Input
                    placeholder="0912 345 678"
                    value={accountRef}
                    onChange={e => setAccountRef(e.target.value)}
                  />
                </FormField>
              </>
            )}

            <FormField label={t('paymentAccounts.fieldDisplayName')}>
              <Input
                placeholder="VD: Thẻ chính, Ví cá nhân..."
                value={label}
                onChange={e => setLabel(e.target.value)}
              />
            </FormField>

            <Checkbox
              checked={isDefault}
              onChange={e => setIsDefault(e.target.checked)}
              label={t('paymentAccounts.checkboxDefault')}
            />

            {formError && <Alert tone="danger" description={formError} />}
            {formSuccess && <Alert tone="success" description={t('paymentAccounts.submitSuccess')} />}

            <Button
              variant="primary"
              onClick={handleSave}
              disabled={saving}
              loading={saving}
              className="w-full justify-center mt-1"
            >
              {t('paymentAccounts.buttonSave')}
            </Button>
          </Card>
        </aside>
      </main>
    </Page>
  )
}

