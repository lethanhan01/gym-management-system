import { z } from 'zod'
import type {
  CreateNewsPayload,
  NewsArticle,
  NewsCategory,
  NewsStatus,
  UpdateNewsPayload,
} from '@/types/news'

const LOCAL_UPLOAD_PATTERN = /^\/uploads\/news\/[a-zA-Z0-9._-]+$/

export function isValidCoverImageInput(raw: string): boolean {
  const trimmed = raw.trim()
  if (!trimmed) return true
  if (LOCAL_UPLOAD_PATTERN.test(trimmed)) return true
  try {
    const parsed = new URL(trimmed)
    return parsed.protocol === 'https:' || parsed.protocol === 'http:'
  } catch {
    return false
  }
}

export const newsFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, 'Tiêu đề cần ít nhất 3 ký tự.')
    .max(180, 'Tiêu đề tối đa 180 ký tự.'),
  summary: z
    .string()
    .trim()
    .min(10, 'Tóm tắt cần ít nhất 10 ký tự.')
    .max(400, 'Tóm tắt tối đa 400 ký tự.'),
  content: z
    .string()
    .trim()
    .min(20, 'Nội dung cần ít nhất 20 ký tự.')
    .max(20000, 'Nội dung tối đa 20.000 ký tự.'),
  category: z.enum([
    'promotion',
    'gym_announcement',
    'fitness_news',
    'training_nutrition',
    'event',
  ]),
  status: z.enum(['draft', 'published', 'archived']),
  isPinned: z.boolean(),
  coverImageUrl: z
    .string()
    .trim()
    .max(1000, 'Đường dẫn ảnh tối đa 1000 ký tự.')
    .refine(isValidCoverImageInput, 'URL ảnh không hợp lệ (chỉ hỗ trợ HTTPS hoặc ảnh tải lên).'),
  coverFileId: z.string().nullable(),
})

export type NewsFormValues = {
  title: string
  summary: string
  content: string
  category: NewsCategory
  status: NewsStatus
  isPinned: boolean
  coverImageUrl: string
  coverFileId: string | null
}

export function buildInitialNewsForm(article?: NewsArticle): NewsFormValues {
  return {
    title: article?.title ?? '',
    summary: article?.summary ?? '',
    content: article?.content ?? '',
    category: article?.category ?? 'gym_announcement',
    status: article?.status ?? 'draft',
    isPinned: article?.isPinned ?? false,
    coverImageUrl: article?.coverImageUrl ?? '',
    coverFileId: article?.coverFileId ?? null,
  }
}

export function toCreateNewsPayload(values: NewsFormValues): CreateNewsPayload {
  const coverUrl = values.coverImageUrl.trim()
  return {
    title: values.title.trim(),
    summary: values.summary.trim(),
    content: values.content.trim(),
    category: values.category,
    status: values.status,
    isPinned: values.isPinned,
    coverImageUrl: coverUrl || null,
    coverFileId: coverUrl ? values.coverFileId : null,
  }
}

export function toUpdateNewsPayload(values: NewsFormValues): UpdateNewsPayload {
  return toCreateNewsPayload(values)
}
