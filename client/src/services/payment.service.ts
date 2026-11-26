import api from './api'
import type {
  CreatePaymentPayload,
  Payment,
  ListPaymentsParams,
  PaymentsMeta,
  PaymentsListResult,
} from '@/types/payment'

const paymentService = {
  create: async (payload: CreatePaymentPayload) => {
    const res = await api.post<{ success: boolean; data: unknown }>('/payments', payload)
    return res.data
  },

  list: async ({
    signal,
    ...params
  }: ListPaymentsParams & { signal?: AbortSignal } = {}): Promise<PaymentsListResult> => {
    const res = await api.get<{ success: boolean; data: Payment[]; meta: PaymentsMeta }>(
      '/payments',
      { params, signal },
    )
    return { data: res.data.data, meta: res.data.meta }
  },

  listByMember: async ({
    memberId,
    signal,
  }: {
    memberId: string
    signal?: AbortSignal
  }): Promise<Payment[]> => {
    const res = await paymentService.list({ memberId, pageSize: 100, signal })
    return res.data
  },
}

export default paymentService
