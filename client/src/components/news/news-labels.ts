import type { Tone } from '@/lib/variants'
import type { NewsCategory, NewsStatus } from '@/types/news'

export const NEWS_CATEGORIES: readonly NewsCategory[] = [
  'promotion',
  'gym_announcement',
  'fitness_news',
  'training_nutrition',
  'event',
] as const

export const NEWS_CATEGORY_TONE: Record<NewsCategory, Tone> = {
  promotion: 'warning',
  gym_announcement: 'info',
  fitness_news: 'success',
  training_nutrition: 'accent',
  event: 'neutral',
}

export const NEWS_STATUS_TONE: Record<NewsStatus, Tone> = {
  draft: 'neutral',
  published: 'success',
  archived: 'warning',
}

export type NewsCategoryLabelKey = `news.categories.${NewsCategory}`
export type NewsStatusLabelKey = `news.statuses.${NewsStatus}`

export function getNewsCategoryLabelKey(category: NewsCategory): NewsCategoryLabelKey {
  return `news.categories.${category}`
}

export function getNewsStatusLabelKey(status: NewsStatus): NewsStatusLabelKey {
  return `news.statuses.${status}`
}
