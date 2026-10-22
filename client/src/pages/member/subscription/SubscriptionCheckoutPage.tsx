import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate, useLocation } from 'react-router-dom'
import {
  CreditCard,
  ArrowLeft,
  Landmark,
  Phone,
  WalletCards,
  Trash2,
  Hash,
} from 'lucide-react'
import paymentService, { type PaymentMethod } from '@/services/payment.service'
import paymentAccountService, { type PaymentAccount } from '@/services/paymentAccount.service'
import subscriptionService from '@/services/subscription.service'
import { useAuthStore } from '@/stores/authStore'
import { useSubscriptionStore } from '@/stores/subscriptionStore'
import { formatVnd } from '@/utils/currency'
import {
  getPaymentMethodLabel,
  getPaymentMethodOptions,
  maskPaymentAccountRef,
  type PaymentMethodOption,
} from '@/components/payment/payment-method-data'
import { PaymentMethodIcon } from '@/components/payment/payment-methods'
import { Button } from '@/components/ui/actions'
import { Badge, Card } from '@/components/ui/data-display'
import { Checkbox, FormField, Input } from '@/components/ui/forms'
import { Page, PageEmptyState, PageHeader, PageSkeleton } from '@/components/ui/layout'
import { toast } from '@/lib/toast'

interface PayState {
  packageId: string
  packageName: string
  price: number
  durationDays: number
  trainerId?: string | null
  subscriptionId?: string
}

function MethodBtn({
  opt,
  selected,
  onClick,
}: Readonly<{
  opt: PaymentMethodOption
  selected: boolean
  onClick: () => void
}>) {
  return (
    <Button
      variant="plain"
      size="compact"
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onClick}
      className={`flex w-full items-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-medium transition-all ${
        selected
          ? 'border-action-primary bg-action-primary/10 text-action-primary ring-1 ring-action-primary'
          : 'border-border-default bg-transparent text-fg-secondary hover:text-fg-primary hover:border-border-hover'
      }`}
    >
      <opt.Icon size={18} />
      {opt.label}
    </Button>
  )
}

export default function SubscriptionCheckoutPage({ mode }: Readonly<{ mode: 'buy' | 'renew' }>) {
  const { t } = useTranslation('member')
  const navigate = useNavigate()
  const location = useLocation()
  const state = location.state as PayState | null

  const user = useAuthStore(state => state.user)
  const setResolvedStatus = useSubscriptionStore((state) => state.setResolvedStatus)

  const [method, setMethod] = useState<PaymentMethod>('cash')
  const [bankName, setBankName] = useState('')
  const [accountNo, setAccountNo] = useState('')
  const [provider, setProvider] = useState('')
  const [phoneNo, setPhoneNo] = useState('')
  const [txRef, setTxRef] = useState('')
  const [saveAccount, setSaveAccount] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const [accounts, setAccounts] = useState<PaymentAccount[]>([])
  const [accountsLoading, setAccountsLoading] = useState(true)

  useEffect(() => {
    const invalidRenewal = mode === 'renew' && !state?.subscriptionId
    if (!state?.packageId || invalidRenewal) {
      navigate(mode === 'renew' ? '/member/subscription/renew' : '/member/subscription/setup', {
        replace: true,
      })
    }
  }, [mode, navigate, state])

  useEffect(() => {
    if (!user?.memberId) return
    paymentAccountService
      .list(user.memberId)
      .then((accts) => {
        setAccounts(accts)
        const def = accts.find((a) => a.isDefault)
        if (def) {
          setMethod(def.type)
          if (def.type === 'bank_card') {
            setBankName(def.provider ?? '')
            setAccountNo(def.accountRef ?? '')
          } else if (def.type === 'ewallet') {
            setProvider(def.provider ?? '')
            setPhoneNo(def.accountRef ?? '')
          }
        }
      })
      .catch(() => setAccounts([]))
      .finally(() => setAccountsLoading(false))
  }, [user?.memberId])

  if (!state) return null

  const startDate = new Date()
  const endDate = new Date(startDate.getTime() + (Number(state.durationDays) - 1) * 86400000)
  const fmtDate = (d: Date) =>
    d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })

  function fillFromAccount(acc: PaymentAccount) {
    setMethod(acc.type)
    if (acc.type === 'bank_card') {
      setBankName(acc.provider ?? '')
      setAccountNo(acc.accountRef ?? '')
    } else if (acc.type === 'ewallet') {
      setProvider(acc.provider ?? '')
      setPhoneNo(acc.accountRef ?? '')
    }
  }

  async function handleDeleteAccount(accountId: number) {
    if (!user?.memberId) return
    try {
      await paymentAccountService.remove(user.memberId, accountId)
      setAccounts((prev) => prev.filter((a) => a.accountId !== accountId))
      toast.success(t('subscription.checkout.success.deletedAccount', { defaultValue: 'Đã xóa tài khoản thanh toán' }))
    } catch {
      toast.error(t('subscription.checkout.error.deleteAccount', { defaultValue: 'Xóa tài khoản thất bại' }))
    }
  }

  async function handleConfirm() {
    if (!user?.memberId) return
    const memberId = user.memberId
    setSubmitting(true)
    try {
      const saveAccountIfNeeded = async () => {
        if (saveAccount && method !== 'cash') {
          await paymentAccountService
            .create(memberId, {
              type: method,
              provider: method === 'bank_card' ? bankName : provider,
              accountRef: method === 'bank_card' ? accountNo : phoneNo,
            })
            .catch(() => {})
        }
      }

      // Gia hạn: 1 endpoint atomic
      if (mode === 'renew') {
        if (!state?.subscriptionId) {
          toast.error(t('subscription.checkout.errorRenewNotFound'))
          return
        }
        await subscriptionService.renew(state.subscriptionId, {
          method,
          ...(txRef.trim() ? { transactionReference: txRef.trim() } : {}),
        })
        await saveAccountIfNeeded()
        navigate('/member/subscription/current', { state: { justActivated: true }, replace: true })
        return
      }

      // Mua mới
      let subId: number
      if (state!.subscriptionId) {
        subId = Number(state!.subscriptionId)
      } else {
        try {
          const sub = await subscriptionService.create(
            user.memberId,
            state!.packageId,
            state!.trainerId ?? undefined
          )
          subId = Number(sub.subscriptionId)
        } catch (subErr) {
          const e = subErr as { response?: { status?: number; data?: { code?: string } } }
          if (
            e?.response?.status === 409 &&
            e?.response?.data?.code === 'SUBSCRIPTION_ALREADY_EXISTS'
          ) {
            const subs = await subscriptionService.getByMember(user.memberId)
            const pending = subs.find((s) => s.status === 'pending')
            if (!pending) throw subErr
            subId = Number(pending.subscriptionId)
          } else {
            throw subErr
          }
        }
      }
      await paymentService.create({
        memberId: Number(user.memberId),
        subscriptionId: subId,
        method,
        amount: state!.price,
        ...(txRef.trim() ? { transactionReference: txRef.trim() } : {}),
      })
      await saveAccountIfNeeded()
      setResolvedStatus(true, user.memberId)
      navigate('/member', { replace: true })
    } catch (err) {
      const e = err as { response?: { status?: number; data?: { message?: string } } }
      if (mode === 'renew' && e?.response?.status === 401) {
        navigate('/login')
      } else {
        toast.error(e?.response?.data?.message || t('subscription.checkout.errorGeneric'))
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Page>
      <PageHeader
        eyebrow="Thanh toán"
        title={mode === 'renew' ? t('subscription.checkout.titleRenew') : t('subscription.checkout.title')}
        actions={
          <Button
            variant="outline-white"
            size="sm"
            onClick={() => navigate(-1)}
            leftIcon={<ArrowLeft size={14} />}
          >
            {t('subscription.checkout.backLink')}
          </Button>
        }
      />

      {/* Order summary bar */}
      <Card as="section" variant="compact" className="px-5 py-4 mb-6 flex items-center justify-between">
        <div>
          <p className="text-xs text-fg-secondary mb-0.5">{mode === 'renew' ? t('subscription.checkout.orderRenew') : t('subscription.checkout.orderBuy')}</p>
          <p className="font-heading text-lg text-fg-primary">{state.packageName}</p>
          <p className="text-xs text-fg-secondary mt-0.5">
            {t('subscription.checkout.orderDays', { count: state.durationDays })} &nbsp;·&nbsp; {t('subscription.checkout.orderDateRange', { startDate: fmtDate(startDate), endDate: fmtDate(endDate) })}
          </p>
        </div>
        <p className="font-heading text-2xl text-action-primary">{formatVnd(state.price)}</p>
      </Card>

      <main className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Card left: payment info */}
        <Card as="article" variant="compact" className="p-6 flex flex-col gap-4">
          <h3 className="text-base font-bold text-fg-primary">{t('subscription.checkout.paymentInfoTitle')}</h3>

          <div className="flex flex-col gap-2">
            {getPaymentMethodOptions().map((opt) => (
              <MethodBtn
                key={opt.value}
                opt={opt}
                selected={method === opt.value}
                onClick={() => setMethod(opt.value)}
              />
            ))}
          </div>

          {method === 'bank_card' && (
            <div className="flex flex-col gap-3">
              <FormField label={t('subscription.checkout.fieldBankName')}>
                <Input
                  placeholder="Vietcombank, BIDV..."
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  leftIcon={<Landmark size={15} />}
                />
              </FormField>
              <FormField label={t('subscription.checkout.fieldAccountNo')}>
                <Input
                  placeholder="1234567890"
                  value={accountNo}
                  onChange={(e) => setAccountNo(e.target.value)}
                  leftIcon={<CreditCard size={15} />}
                />
              </FormField>
              <FormField label={t('subscription.checkout.fieldTxRef')}>
                <Input
                  placeholder="REF-..."
                  value={txRef}
                  onChange={(e) => setTxRef(e.target.value)}
                  leftIcon={<Hash size={15} />}
                />
              </FormField>
            </div>
          )}

          {method === 'ewallet' && (
            <div className="flex flex-col gap-3">
              <FormField label={t('subscription.checkout.fieldWallet')}>
                <Input
                  placeholder="MoMo, ZaloPay, VNPay..."
                  value={provider}
                  onChange={(e) => setProvider(e.target.value)}
                  leftIcon={<WalletCards size={15} />}
                />
              </FormField>
              <FormField label={t('subscription.checkout.fieldPhone')}>
                <Input
                  placeholder="0912 345 678"
                  value={phoneNo}
                  onChange={(e) => setPhoneNo(e.target.value)}
                  leftIcon={<Phone size={15} />}
                />
              </FormField>
              <FormField label={t('subscription.checkout.fieldTxRef')}>
                <Input
                  placeholder="REF-..."
                  value={txRef}
                  onChange={(e) => setTxRef(e.target.value)}
                  leftIcon={<Hash size={15} />}
                />
              </FormField>
            </div>
          )}

          {method !== 'cash' && (
            <Checkbox
              checked={saveAccount}
              onChange={(e) => setSaveAccount(e.target.checked)}
              label={t('subscription.checkout.checkboxSave')}
            />
          )}

          <Button
            variant="primary"
            fullWidth
            onClick={handleConfirm}
            disabled={submitting}
            loading={submitting}
            className="mt-auto"
          >
            {mode === 'renew'
              ? t('subscription.checkout.buttonConfirmRenew')
              : t('subscription.checkout.buttonConfirmPay')}
          </Button>
        </Card>

        {/* Card right: saved accounts */}
        <Card as="aside" variant="compact" className="p-6 flex flex-col gap-3">
          <h3 className="text-base font-bold text-fg-primary">{t('subscription.checkout.savedAccountsTitle')}</h3>
          <p className="text-xs text-fg-secondary mb-1">{t('subscription.checkout.savedAccountsHint')}</p>

          {accountsLoading ? (
            <PageSkeleton rows={2} />
          ) : accounts.length === 0 ? (
            <PageEmptyState
              title={t('subscription.checkout.noSavedAccounts')}
              description={t('subscription.checkout.noSavedAccountsHint')}
            />
          ) : (
            <div className="flex flex-col gap-2">
              {accounts.map((acc) => (
                <div key={acc.accountId} className="flex items-center gap-2.5 rounded-xl border border-border-default bg-surface-card px-3.5 py-3">
                  <Button
                    variant="plain"
                    size="compact"
                    type="button"
                    onClick={() => fillFromAccount(acc)}
                    aria-label={`Điền thông tin từ tài khoản ${acc.label || acc.provider || getPaymentMethodLabel(acc.type)}`}
                    className="flex flex-1 items-center gap-2.5 text-left"
                  >
                    <div className="text-action-accent shrink-0">
                      <PaymentMethodIcon method={acc.type} size={15} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="font-sans text-[13px] text-fg-primary">
                          {acc.label || acc.provider || getPaymentMethodLabel(acc.type)}
                        </p>
                        {acc.isDefault && (
                          <Badge tone="success" size="xs">
                            {t('subscription.checkout.defaultBadge')}
                          </Badge>
                        )}
                      </div>
                      {acc.accountRef && (
                        <p className="text-[11px] text-fg-secondary mt-px">{maskPaymentAccountRef(acc.accountRef)}</p>
                      )}
                    </div>
                  </Button>
                  <Button
                    variant="icon"
                    size="sm"
                    onClick={() => handleDeleteAccount(acc.accountId)}
                    className="text-fg-muted hover:text-status-danger-fg shrink-0 p-1"
                    title={t('subscription.checkout.buttonDeleteAccount')}
                  >
                    <Trash2 size={14} />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </Card>
      </main>
    </Page>
  )
}

