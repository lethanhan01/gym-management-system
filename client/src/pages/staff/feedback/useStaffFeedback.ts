import { type FormEvent, useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { getApiError } from '@/lib/api-error'
import { toast } from '@/lib/toast'
import { feedbackService } from '@/services/feedback.service'
import type { Feedback } from '@/types/feedback'
import { getFeedbackStatusOptions, getNextStatusOptions } from './feedback.helpers'

export function useStaffFeedback() {
  const { t } = useTranslation('staff')
  const { t: tCommon } = useTranslation('common')

  const [searchParams, setSearchParams] = useSearchParams()
  const status = searchParams.get('status') ?? ''
  const feedbackType = searchParams.get('type') ?? ''
  const rating = searchParams.get('rating') ?? ''
  const page = Number(searchParams.get('page') ?? 1)

  const [data, setData] = useState<Feedback[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [selected, setSelected] = useState<Feedback | null>(null)
  const [nextStatus, setNextStatus] = useState('')
  const [response, setResponse] = useState('')
  const [saving, setSaving] = useState(false)
  const [previewImage, setPreviewImage] = useState<string | null>(null)

  const statusOptions = getFeedbackStatusOptions(t)
  const nextStatusOptions = getNextStatusOptions(t)

  const load = useCallback(() => {
    setLoading(true)
    setError(null)
    feedbackService
      .list({
        status: status || undefined,
        feedbackType: feedbackType || undefined,
        rating: rating ? Number(rating) : undefined,
        page,
        pageSize: 15,
        sort: 'createdAt:desc',
      })
      .then((result) => {
        setData(result.data)
        setTotal(result.total)
      })
      .catch((err) => setError(getApiError(err, t('feedback.loadFailed'))))
      .finally(() => setLoading(false))
  }, [status, feedbackType, rating, page, t])

  useEffect(() => {
    load()
  }, [load])

  function updateParam(key: string, value: string) {
    const next = new URLSearchParams(searchParams)
    if (value) next.set(key, value)
    else next.delete(key)
    if (key !== 'page') next.set('page', '1')
    setSearchParams(next)
  }

  function openDetail(fb: Feedback) {
    setSelected(fb)
    setNextStatus(nextStatusOptions[fb.status]?.[0]?.value ?? '')
    setResponse(fb.response ?? '')
  }

  function closeDetail() {
    setSelected(null)
    setNextStatus('')
    setResponse('')
  }

  async function handleUpdate(event: FormEvent) {
    event.preventDefault()
    if (!selected || !nextStatus) return
    setSaving(true)
    try {
      await feedbackService.updateStatus(selected.feedbackId, {
        status: nextStatus,
        resolutionNote: response.trim() || undefined,
      })
      toast.success(t('feedback.updateSuccess', { defaultValue: 'Cập nhật thành công' }))
      closeDetail()
      load()
    } catch (err) {
      toast.error(getApiError(err, t('feedback.saveFailed')), {
        action: {
          label: tCommon('button.retry', { defaultValue: 'Thử lại' }),
          onClick: () => handleUpdate(event),
        },
      })
    } finally {
      setSaving(false)
    }
  }

  const totalPages = Math.max(1, Math.ceil(total / 15))
  const statusLabel = status
    ? statusOptions.find((o) => o.value === status)?.label ?? status
    : null

  return {
    status,
    feedbackType,
    rating,
    page,
    data,
    total,
    totalPages,
    loading,
    error,
    statusLabel,
    selected,
    nextStatus,
    setNextStatus,
    response,
    setResponse,
    saving,
    previewImage,
    setPreviewImage,
    nextStatusOptions,
    load,
    updateParam,
    openDetail,
    closeDetail,
    handleUpdate,
  }
}
