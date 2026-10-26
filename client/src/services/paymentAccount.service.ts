import api from './api'
import type { PaymentAccount, CreatePaymentAccountPayload } from '@/types/payment-account'

const paymentAccountService = {
  list: async (memberId: string | number): Promise<PaymentAccount[]> => {
    const res = await api.get<{ accounts: PaymentAccount[] }>(
      `/members/${memberId}/payment-accounts`,
    )
    return res.data.accounts
  },

  create: async (memberId: string | number, payload: CreatePaymentAccountPayload): Promise<PaymentAccount> => {
    const res = await api.post<{ account: PaymentAccount }>(
      `/members/${memberId}/payment-accounts`,
      payload,
    )
    return res.data.account
  },

  remove: async (memberId: string | number, accountId: number): Promise<void> => {
    await api.delete(`/members/${memberId}/payment-accounts/${accountId}`)
  },

  setDefault: async (memberId: string | number, accountId: number): Promise<PaymentAccount> => {
    const res = await api.patch<{ account: PaymentAccount }>(
      `/members/${memberId}/payment-accounts/${accountId}`,
      { isDefault: true },
    )
    return res.data.account
  },
}

export default paymentAccountService
