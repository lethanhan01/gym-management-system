export type NewsCategory =
  | 'promotion'
  | 'gym_announcement'
  | 'fitness_news'
  | 'training_nutrition'
  | 'event'

export type NewsStatus = 'draft' | 'published' | 'archived'

export interface NewsArticle {
  newsId: string
  slug: string
  title: string
  summary: string
  content: string
  category: NewsCategory
  status: NewsStatus
  isPinned: boolean
  coverImageUrl: string | null
  coverFileId: string | null
  publishedAt: string | null
  lineNotifiedAt: string | null
  createdAt: string
  updatedAt: string
}

export interface NewsPaginationMeta {
  page: number
  pageSize: number
  totalItems: number
  totalPages: number
}

export interface NewsListResult {
  data: NewsArticle[]
  meta: NewsPaginationMeta
}

export interface ListNewsFeedParams {
  category?: NewsCategory
  search?: string
  page?: number
  pageSize?: number
}

export interface ListNewsAdminParams extends ListNewsFeedParams {
  status?: NewsStatus
}

export interface CreateNewsPayload {
  title: string
  summary: string
  content: string
  category: NewsCategory
  status?: NewsStatus
  isPinned?: boolean
  coverImageUrl?: string | null
  coverFileId?: string | null
}

export type UpdateNewsPayload = Partial<CreateNewsPayload>

export interface NewsCoverUploadResult {
  fileId: string
  url: string
}

export interface NewsLineDispatchResult {
  eligibleRecipients: number
  sentBatches: number
  failedBatches: number
  skippedReason?: 'disabled' | 'no_recipients'
  lineNotifiedAt: string
}
