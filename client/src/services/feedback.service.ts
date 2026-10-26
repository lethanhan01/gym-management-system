import api from './api'

import type {
  Feedback,
  CreateFeedbackDto,
  FeedbackOptions,
} from '@/types/feedback'

export const feedbackService = {
  list: async (params: {
    memberId?: string
    feedbackType?: string
    rating?: number
    status?: string
    sort?: string
    page?: number
    pageSize?: number
  }): Promise<{ data: Feedback[]; total: number }> => {
    const res = await api.get<{ success: boolean; data: Feedback[]; meta?: { totalItems: number } }>(
      '/feedback',
      { params },
    )
    return {
      data: res.data.data,
      total: res.data.meta?.totalItems ?? res.data.data.length,
    }
  },

  getOptions: async (): Promise<FeedbackOptions> => {
    const res = await api.get<{ success: boolean; data: FeedbackOptions }>('/feedback/options')
    return res.data.data
  },

  getById: async (feedbackId: string): Promise<Feedback> => {
    const res = await api.get<{ success: boolean; data: Feedback }>(`/feedback/${feedbackId}`)
    return res.data.data
  },

  create: async (data: CreateFeedbackDto): Promise<Feedback> => {
    const res = await api.post<{ success: boolean; data: Feedback }>('/feedback', data)
    return res.data.data
  },

  updateStatus: async (
    feedbackId: string,
    data: { status: string; resolutionNote?: string; severity?: string }
  ): Promise<Feedback> => {
    const res = await api.patch<{ success: boolean; data: Feedback }>(`/feedback/${feedbackId}/status`, data)
    return res.data.data
  },

  delete: async (feedbackId: string): Promise<void> => {
    await api.delete(`/feedback/${feedbackId}`)
  },
}
