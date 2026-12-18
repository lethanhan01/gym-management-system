import api from './api'
import type {
  CreateNewsPayload,
  ListNewsAdminParams,
  ListNewsFeedParams,
  NewsArticle,
  NewsCoverUploadResult,
  NewsLineDispatchResult,
  NewsListResult,
  NewsStatus,
  UpdateNewsPayload,
} from '@/types/news'

export const newsService = {
  listFeed: async ({
    signal,
    ...params
  }: ListNewsFeedParams & { signal?: AbortSignal } = {}): Promise<NewsListResult> => {
    const res = await api.get<{
      success: boolean
      data: NewsArticle[]
      meta: NewsListResult['meta']
    }>('/news/feed', { params, signal })
    return {
      data: Array.isArray(res.data.data) ? res.data.data : [],
      meta: res.data.meta ?? { page: 1, pageSize: 12, totalItems: 0, totalPages: 1 },
    }
  },

  getFeedById: async (newsId: string, signal?: AbortSignal): Promise<NewsArticle> => {
    const res = await api.get<{ success: boolean; data: NewsArticle }>(`/news/feed/${newsId}`, {
      signal,
    })
    return res.data.data
  },

  listAdmin: async ({
    signal,
    ...params
  }: ListNewsAdminParams & { signal?: AbortSignal } = {}): Promise<NewsListResult> => {
    const res = await api.get<{
      success: boolean
      data: NewsArticle[]
      meta: NewsListResult['meta']
    }>('/news', { params, signal })
    return {
      data: Array.isArray(res.data.data) ? res.data.data : [],
      meta: res.data.meta ?? { page: 1, pageSize: 12, totalItems: 0, totalPages: 1 },
    }
  },

  getAdminById: async (newsId: string, signal?: AbortSignal): Promise<NewsArticle> => {
    const res = await api.get<{ success: boolean; data: NewsArticle }>(`/news/${newsId}`, {
      signal,
    })
    return res.data.data
  },

  create: async (payload: CreateNewsPayload): Promise<NewsArticle> => {
    const res = await api.post<{ success: boolean; data: NewsArticle }>('/news', payload)
    return res.data.data
  },

  update: async (newsId: string, payload: UpdateNewsPayload): Promise<NewsArticle> => {
    const res = await api.patch<{ success: boolean; data: NewsArticle }>(
      `/news/${newsId}`,
      payload
    )
    return res.data.data
  },

  updateStatus: async (newsId: string, status: NewsStatus): Promise<NewsArticle> => {
    const res = await api.patch<{ success: boolean; data: NewsArticle }>(
      `/news/${newsId}/status`,
      { status }
    )
    return res.data.data
  },

  updatePin: async (newsId: string, isPinned: boolean): Promise<NewsArticle> => {
    const res = await api.patch<{ success: boolean; data: NewsArticle }>(`/news/${newsId}/pin`, {
      isPinned,
    })
    return res.data.data
  },

  resendLineNotification: async (newsId: string): Promise<NewsLineDispatchResult> => {
    const res = await api.post<{ success: boolean; data: NewsLineDispatchResult }>(
      `/news/${newsId}/notify-line`
    )
    return res.data.data
  },

  remove: async (newsId: string): Promise<void> => {
    await api.delete(`/news/${newsId}`)
  },

  uploadCover: async (file: File): Promise<NewsCoverUploadResult> => {
    const formData = new FormData()
    formData.append('file', file)
    const res = await api.post<{ success: boolean; data: NewsCoverUploadResult }>(
      '/news/upload-cover',
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    )
    return res.data.data
  },
}

export default newsService
