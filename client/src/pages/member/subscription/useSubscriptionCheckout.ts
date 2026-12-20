import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate, useLocation } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import paymentService from '@/services/payment.service'
import type { PaymentMethod } from '@/types/payment'
import paymentAccountService from '@/services/paymentAccount.service'
import type { PaymentAccount } from '@/types/payment-account'
import subscriptionService from '@/services/subscription.service'
import { useAuthStore } from '@/stores/authStore'
import { queryKeys } from '@/lib/query-keys'
import { toast } from '@/lib/toast'
import type { PromotionCheckoutState } from '@/components/payment/PromotionCheckoutBox'

export interface PayState {
  packageId: string
  packageName: string
  price: number
  durationDays: number
  trainerId?: string | null
  subscriptionId?: string
}

export function useSubscriptionCheckout(mode: 'buy' | 'renew') {
  const { t } = useTranslation(['member', 'common'])
  const navigate = useNavigate()
  const location = useLocation()
  const queryClient = useQueryClient()
  const state = location.state as PayState | null

  const user = useAuthStore((s) => s.user)

  const [method, setMethod] = useState<PaymentMethod>('cash')
  const [bankName, setBankName] = useState('')
  const [accountNo, setAccountNo] = useState('')
  const [provider, setProvider] = useState('')
  const [phoneNo, setPhoneNo] = useState('')
  const [txRef, setTxRef] = useState('')
  const [saveAccount, setSaveAccount] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [promoState, setPromoState] = useState<PromotionCheckoutState>({
    appliedPromoCode: null,
    preview: null,
    isFree: false,
  })
  const handlePromoChange = useCallback((next: PromotionCheckoutState) => {
    setPromoState(next)
  }, [])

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
      .list({ memberId: user.memberId })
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
          method: promoState.isFree ? 'cash' : method,
          ...(!promoState.isFree && txRef.trim() ? { transactionReference: txRef.trim() } : {}),
          ...(promoState.appliedPromoCode ? { promoCode: promoState.appliedPromoCode } : {}),
        })
        if (!promoState.isFree) await saveAccountIfNeeded()
        await queryClient.invalidateQueries({
          queryKey: queryKeys.subscription.member(user.memberId),
        })
        await queryClient.invalidateQueries({ queryKey: queryKeys.promotions.my() })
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
        method: promoState.isFree ? 'cash' : method,
        amount: promoState.preview ? promoState.preview.finalAmount : state!.price,
        ...(!promoState.isFree && txRef.trim() ? { transactionReference: txRef.trim() } : {}),
        ...(promoState.appliedPromoCode ? { promoCode: promoState.appliedPromoCode } : {}),
      })
      if (!promoState.isFree) await saveAccountIfNeeded()
      await queryClient.invalidateQueries({
        queryKey: queryKeys.subscription.member(user.memberId),
      })
      await queryClient.invalidateQueries({ queryKey: queryKeys.promotions.my() })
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

  return {
    t,
    state,
    navigate,
    method,
    setMethod,
    bankName,
    setBankName,
    accountNo,
    setAccountNo,
    provider,
    setProvider,
    phoneNo,
    setPhoneNo,
    txRef,
    setTxRef,
    saveAccount,
    setSaveAccount,
    submitting,
    accounts,
    accountsLoading,
    memberId: user?.memberId ? String(user.memberId) : undefined,
    promoState,
    handlePromoChange,
    fillFromAccount,
    handleDeleteAccount,
    handleConfirm,
  }
}
