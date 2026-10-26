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

  list: async (params: ListPaymentsParams = {}): Promise<PaymentsListResult> => {
    const res = await api.get<{ success: boolean; data: Payment[]; meta: PaymentsMeta }>(
      '/payments',
      { params },
    )
    return { data: res.data.data, meta: res.data.meta }
  },

  listByMember: async (memberId: string): Promise<Payment[]> => {
    const res = await paymentService.list({ memberId, pageSize: 100 })
    return res.data
  },
}

export default paymentService
