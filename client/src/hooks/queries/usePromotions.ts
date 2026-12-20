import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { queryKeys } from '@/lib/query-keys'
import promotionService from '@/services/promotion.service'
import type {
  CreatePromotionPayload,
  ListPromotionsParams,
  PromotionStatus,
  UpdatePromotionPayload,
} from '@/types/promotion'

export function usePromotionsListQuery(params: ListPromotionsParams = {}) {
  return useQuery({
    queryKey: queryKeys.promotions.list(params as Record<string, unknown>),
    queryFn: ({ signal }) => promotionService.list({ ...params, signal }),
  })
}

export function useMyPromotionsQuery(enabled = true) {
  return useQuery({
    queryKey: queryKeys.promotions.my(),
    queryFn: ({ signal }) => promotionService.getMyPromotions({ signal }),
    enabled,
  })
}

export function usePreviewPromotionMutation() {
  return useMutation({
    mutationFn: promotionService.preview,
  })
}

export function useCreatePromotionMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: CreatePromotionPayload) => promotionService.create(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.promotions.all })
    },
  })
}

export function useUpdatePromotionMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdatePromotionPayload }) =>
      promotionService.update(id, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.promotions.all })
    },
  })
}

export function useTogglePromotionStatusMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: PromotionStatus }) =>
      promotionService.updateStatus(id, status),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.promotions.all })
    },
  })
}

export function useDeletePromotionMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => promotionService.remove(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.promotions.all })
    },
  })
}
