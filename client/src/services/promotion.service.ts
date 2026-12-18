import api from './api'
import type {
  CreatePromotionPayload,
  ListPromotionsParams,
  MyPromotionsData,
  Promotion,
  PromotionPreviewRequest,
  PromotionPreviewResult,
  PromotionsListResult,
  PromotionStatus,
  UpdatePromotionPayload,
} from '@/types/promotion'

export const promotionService = {
  list: async ({
    signal,
    ...params
  }: ListPromotionsParams & { signal?: AbortSignal } = {}): Promise<PromotionsListResult> => {
    const res = await api.get<{
      success: boolean
      data: Promotion[]
      meta: PromotionsListResult['meta']
    }>('/promotions', { params, signal })
    return { data: res.data.data, meta: res.data.meta }
  },

  getById: async (promotionId: string, signal?: AbortSignal): Promise<Promotion> => {
    const res = await api.get<{ success: boolean; data: Promotion }>(`/promotions/${promotionId}`, {
      signal,
    })
    return res.data.data
  },

  create: async (payload: CreatePromotionPayload): Promise<Promotion> => {
    const res = await api.post<{ success: boolean; data: Promotion }>('/promotions', payload)
    return res.data.data
  },

  update: async (promotionId: string, payload: UpdatePromotionPayload): Promise<Promotion> => {
    const res = await api.patch<{ success: boolean; data: Promotion }>(
      `/promotions/${promotionId}`,
      payload
    )
    return res.data.data
  },

  updateStatus: async (promotionId: string, status: PromotionStatus): Promise<Promotion> => {
    const res = await api.patch<{ success: boolean; data: Promotion }>(
      `/promotions/${promotionId}/status`,
      { status }
    )
    return res.data.data
  },

  remove: async (promotionId: string): Promise<void> => {
    await api.delete(`/promotions/${promotionId}`)
  },

  preview: async (payload: PromotionPreviewRequest): Promise<PromotionPreviewResult> => {
    const res = await api.post<{ success: boolean; data: PromotionPreviewResult }>(
      '/promotions/preview',
      payload
    )
    return res.data.data
  },

  getMyPromotions: async ({ signal }: { signal?: AbortSignal } = {}): Promise<MyPromotionsData> => {
    const res = await api.get<{ success: boolean; data: MyPromotionsData }>('/promotions/my', {
      signal,
    })
    return res.data.data
  },
}

export default promotionService
