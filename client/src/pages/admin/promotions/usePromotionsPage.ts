import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  useDeletePromotionMutation,
  usePromotionsListQuery,
  useTogglePromotionStatusMutation,
} from '@/hooks/queries/usePromotions'
import { getApiError } from '@/lib/api-error'
import { toast } from '@/lib/toast'
import type {
  Promotion,
  PromotionSource,
  PromotionStatus,
  PromotionType,
} from '@/types/promotion'

export const PROMOTIONS_PAGE_SIZE = 15

export function usePromotionsPage() {
  const { t } = useTranslation('common')
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState<'all' | PromotionType>('all')
  const [sourceFilter, setSourceFilter] = useState<'all' | PromotionSource>('all')
  const [statusFilter, setStatusFilter] = useState<'all' | PromotionStatus>('all')
  const [showCreate, setShowCreate] = useState(false)
  const [editingPromo, setEditingPromo] = useState<Promotion | undefined>(undefined)
  const [deletingPromo, setDeletingPromo] = useState<Promotion | undefined>(undefined)

  const listQuery = usePromotionsListQuery({
    page,
    pageSize: PROMOTIONS_PAGE_SIZE,
    ...(typeFilter !== 'all' ? { type: typeFilter } : {}),
    ...(sourceFilter !== 'all' ? { source: sourceFilter } : {}),
    ...(statusFilter !== 'all' ? { status: statusFilter } : {}),
    ...(search.trim() ? { search: search.trim() } : {}),
  })

  const toggleStatusMutation = useTogglePromotionStatusMutation()
  const deleteMutation = useDeletePromotionMutation()

  async function handleToggleStatus(promo: Promotion) {
    const nextStatus: PromotionStatus = promo.status === 'active' ? 'inactive' : 'active'
    try {
      await toggleStatusMutation.mutateAsync({ id: promo.promotionId, status: nextStatus })
      toast.success(t('promotions.toastStatusUpdated'))
    } catch (err) {
      toast.error(getApiError(err, t('error.unknown')))
    }
  }

  async function handleDeleteConfirm() {
    if (!deletingPromo) return
    try {
      await deleteMutation.mutateAsync(deletingPromo.promotionId)
      toast.success(t('promotions.toastDeleted'))
      setDeletingPromo(undefined)
    } catch (err) {
      toast.error(getApiError(err, t('error.unknown')))
    }
  }

  async function handleCopyCode(code: string) {
    try {
      await navigator.clipboard.writeText(code)
      toast.success(t('promotions.copiedCode', { code }))
    } catch {
      toast.info(code)
    }
  }

  return {
    promotions: listQuery.data?.data ?? [],
    total: listQuery.data?.meta.totalItems ?? 0,
    totalPages: listQuery.data?.meta.totalPages ?? 1,
    loading: listQuery.isLoading,
    error: listQuery.isError ? getApiError(listQuery.error, t('error.loadFailed')) : null,
    refetch: listQuery.refetch,
    page,
    setPage,
    search,
    handleSearchChange: (val: string) => {
      setSearch(val)
      setPage(1)
    },
    typeFilter,
    handleTypeFilterChange: (val: string) => {
      setTypeFilter(val as 'all' | PromotionType)
      setPage(1)
    },
    sourceFilter,
    handleSourceFilterChange: (val: string) => {
      setSourceFilter(val as 'all' | PromotionSource)
      setPage(1)
    },
    statusFilter,
    handleStatusFilterChange: (val: string) => {
      setStatusFilter(val as 'all' | PromotionStatus)
      setPage(1)
    },
    showCreate,
    setShowCreate,
    editingPromo,
    setEditingPromo,
    deletingPromo,
    setDeletingPromo,
    deleting: deleteMutation.isPending,
    togglingId: toggleStatusMutation.isPending ? toggleStatusMutation.variables?.id ?? null : null,
    handleToggleStatus,
    handleDeleteConfirm,
    handleCopyCode,
  }
}
