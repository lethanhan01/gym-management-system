import api from './api'
import { parseSubscriptionListResponse } from '@/utils/subscriptionResponse'

export { InvalidSubscriptionResponseError } from '@/utils/subscriptionResponse'

import type { SubscriptionRequestOptions, Subscription } from '@/types/subscription'

const subscriptionService = {
  getByMember: async (
    memberId: string,
    options: SubscriptionRequestOptions = {}
  ): Promise<Subscription[]> => {
    const config = {
      ...(options.timeout !== undefined ? { timeout: options.timeout } : {}),
      ...(options.suppressAuthRedirect !== undefined
        ? { suppressAuthRedirect: options.suppressAuthRedirect }
        : {}),
      ...(options.accessToken
        ? { headers: { Authorization: `Bearer ${options.accessToken}` } }
        : {}),
      ...(options.signal ? { signal: options.signal } : {}),
    }

    const res = await api.get<{ success: boolean; data: Subscription[] }>(
      `/subscriptions/member/${memberId}`,
      config
    )
    return parseSubscriptionListResponse(res.data)
  },

  create: async (
    memberId: string,
    packageId: string,
    trainerId?: string
  ): Promise<Subscription> => {
    const res = await api.post<{ success: boolean; data: Subscription }>('/subscriptions', {
      memberId: Number(memberId),
      packageId: Number(packageId),
      ...(trainerId ? { trainerId: Number(trainerId) } : {}),
    })
    return res.data.data
  },

  cancel: async (
    subscriptionId: string
  ): Promise<{ subscriptionId: string; status: string; cancelledAt: string; endDate: string }> => {
    const res = await api.patch<{
      success: boolean
      data: { subscriptionId: string; status: string; cancelledAt: string; endDate: string }
    }>(`/subscriptions/${subscriptionId}/cancel`)
    return res.data.data
  },

  renew: async (
    subscriptionId: string,
    payment: { method: string; transactionReference?: string; promoCode?: string }
  ): Promise<Subscription> => {
    const res = await api.post<{ success: boolean; data: Subscription }>(
      `/subscriptions/${subscriptionId}/renew`,
      payment
    )
    return res.data.data
  },

  get: async ({
    subscriptionId,
    signal,
  }: {
    subscriptionId: string
    signal?: AbortSignal
  }): Promise<Subscription> => {
    const res = await api.get<{ success: boolean; data: Subscription }>(
      `/subscriptions/${subscriptionId}`,
      { signal }
    )
    return res.data.data
  },
}

export default subscriptionService
