import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  useAdminNewsListQuery,
  useDeleteNewsMutation,
  useResendNewsLineMutation,
  useUpdateNewsPinMutation,
  useUpdateNewsStatusMutation,
} from '@/hooks/queries/useNews'
import { getApiError } from '@/lib/api-error'
import { toast } from '@/lib/toast'
import type { NewsArticle, NewsCategory, NewsStatus } from '@/types/news'

export function useNewsManagementPage() {
  const { t } = useTranslation('common')
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<'all' | NewsCategory>('all')
  const [statusFilter, setStatusFilter] = useState<'all' | NewsStatus>('all')

  const [showCreate, setShowCreate] = useState(false)
  const [editingArticle, setEditingArticle] = useState<NewsArticle | undefined>(undefined)
  const [deletingArticle, setDeletingArticle] = useState<NewsArticle | undefined>(undefined)
  const [publishingArticle, setPublishingArticle] = useState<NewsArticle | undefined>(undefined)
  const [resendingArticle, setResendingArticle] = useState<NewsArticle | undefined>(undefined)
  const [busyId, setBusyId] = useState<string | null>(null)

  const { data, isLoading, isError, error, refetch } = useAdminNewsListQuery({
    page,
    pageSize: 10,
    search: search.trim() || undefined,
    category: categoryFilter === 'all' ? undefined : categoryFilter,
    status: statusFilter === 'all' ? undefined : statusFilter,
  })

  const statusMutation = useUpdateNewsStatusMutation()
  const pinMutation = useUpdateNewsPinMutation()
  const resendMutation = useResendNewsLineMutation()
  const deleteMutation = useDeleteNewsMutation()

  const handleSearchChange = (val: string) => {
    setSearch(val)
    setPage(1)
  }

  const handleCategoryChange = (val: string) => {
    setCategoryFilter(val as 'all' | NewsCategory)
    setPage(1)
  }

  const handleStatusChange = (val: string) => {
    setStatusFilter(val as 'all' | NewsStatus)
    setPage(1)
  }

  const executeStatusUpdate = async (article: NewsArticle, nextStatus: NewsStatus) => {
    setBusyId(article.newsId)
    try {
      await statusMutation.mutateAsync({ newsId: article.newsId, status: nextStatus })
      if (nextStatus === 'published') {
        toast.success(
          article.lineNotifiedAt ? t('news.toast.published') : t('news.toast.createdAndPublished')
        )
      } else {
        toast.success(t('news.toast.archived'))
      }
    } catch (err) {
      toast.error(getApiError(err, t('error.unknown')))
    } finally {
      setBusyId(null)
    }
  }

  const handleRequestToggleStatus = (article: NewsArticle) => {
    if (article.status === 'published') {
      void executeStatusUpdate(article, 'archived')
      return
    }
    if (!article.lineNotifiedAt) {
      setPublishingArticle(article)
      return
    }
    void executeStatusUpdate(article, 'published')
  }

  const handleConfirmPublish = async () => {
    if (!publishingArticle) return
    const target = publishingArticle
    setPublishingArticle(undefined)
    await executeStatusUpdate(target, 'published')
  }

  const handleTogglePin = async (article: NewsArticle) => {
    setBusyId(article.newsId)
    try {
      await pinMutation.mutateAsync({ newsId: article.newsId, isPinned: !article.isPinned })
      toast.success(article.isPinned ? t('news.toast.unpinned') : t('news.toast.pinned'))
    } catch (err) {
      toast.error(getApiError(err, t('error.unknown')))
    } finally {
      setBusyId(null)
    }
  }

  const handleConfirmResendLine = async () => {
    if (!resendingArticle) return
    const target = resendingArticle
    setBusyId(target.newsId)
    try {
      const res = await resendMutation.mutateAsync(target.newsId)
      if (res.eligibleRecipients > 0) {
        toast.success(t('news.toast.lineResent', { count: res.eligibleRecipients }))
      } else {
        toast.info(t('news.toast.lineResentNoRecipients'))
      }
      setResendingArticle(undefined)
    } catch (err) {
      toast.error(getApiError(err, t('error.unknown')))
    } finally {
      setBusyId(null)
    }
  }

  const handleConfirmDelete = async () => {
    if (!deletingArticle) return
    try {
      await deleteMutation.mutateAsync(deletingArticle.newsId)
      toast.success(t('news.toast.deleted'))
      setDeletingArticle(undefined)
    } catch (err) {
      toast.error(getApiError(err, t('error.unknown')))
    }
  }

  return {
    articles: data?.data ?? [],
    totalPages: data?.meta.totalPages ?? 1,
    loading: isLoading,
    error: isError ? getApiError(error, t('news.loadFailed')) : null,
    refetch,
    page,
    setPage,
    search,
    handleSearchChange,
    categoryFilter,
    handleCategoryChange,
    statusFilter,
    handleStatusChange,
    showCreate,
    setShowCreate,
    editingArticle,
    setEditingArticle,
    deletingArticle,
    setDeletingArticle,
    publishingArticle,
    setPublishingArticle,
    resendingArticle,
    setResendingArticle,
    busyId,
    deleting: deleteMutation.isPending,
    publishing: statusMutation.isPending,
    resending: resendMutation.isPending,
    handleRequestToggleStatus,
    handleConfirmPublish,
    handleTogglePin,
    handleConfirmResendLine,
    handleConfirmDelete,
  }
}
