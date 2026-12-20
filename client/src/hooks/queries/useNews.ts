import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { queryKeys } from '@/lib/query-keys'
import { newsService } from '@/services/news.service'
import type {
  CreateNewsPayload,
  ListNewsAdminParams,
  ListNewsFeedParams,
  NewsStatus,
  UpdateNewsPayload,
} from '@/types/news'

export function useNewsFeedQuery(params: ListNewsFeedParams = {}, enabled = true) {
  return useQuery({
    queryKey: queryKeys.news.feed(params as Record<string, unknown>),
    queryFn: ({ signal }) => newsService.listFeed({ ...params, signal }),
    enabled,
    staleTime: 60_000,
  })
}

export function useNewsFeedDetailQuery(newsId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.news.feedDetail(newsId ?? ''),
    queryFn: ({ signal }) => newsService.getFeedById(newsId!, signal),
    enabled: Boolean(newsId),
    staleTime: 60_000,
  })
}

export function useAdminNewsListQuery(params: ListNewsAdminParams = {}) {
  return useQuery({
    queryKey: queryKeys.news.adminList(params as Record<string, unknown>),
    queryFn: ({ signal }) => newsService.listAdmin({ ...params, signal }),
    staleTime: 30_000,
  })
}

export function useCreateNewsMutation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (payload: CreateNewsPayload) => newsService.create(payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.news.all })
    },
  })
}

export function useUpdateNewsMutation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ newsId, payload }: { newsId: string; payload: UpdateNewsPayload }) =>
      newsService.update(newsId, payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.news.all })
    },
  })
}

export function useUpdateNewsStatusMutation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ newsId, status }: { newsId: string; status: NewsStatus }) =>
      newsService.updateStatus(newsId, status),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.news.all })
    },
  })
}

export function useUpdateNewsPinMutation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ newsId, isPinned }: { newsId: string; isPinned: boolean }) =>
      newsService.updatePin(newsId, isPinned),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.news.all })
    },
  })
}

export function useResendNewsLineMutation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (newsId: string) => newsService.resendLineNotification(newsId),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.news.all })
    },
  })
}

export function useDeleteNewsMutation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (newsId: string) => newsService.remove(newsId),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.news.all })
    },
  })
}

export function useUploadNewsCoverMutation() {
  return useMutation({
    mutationFn: (file: File) => newsService.uploadCover(file),
  })
}
