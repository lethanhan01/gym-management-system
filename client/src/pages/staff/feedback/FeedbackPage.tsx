import { FormEvent, useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ChevronLeft, ChevronRight, MessageSquare, Star, EyeOff, User, Building2, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { getApiError } from '@/lib/api-error'
import { formatDate } from '@/lib/date'
import { feedbackService, type Feedback } from '@/services/feedback.service'
import {
  StaffEmptyState,
  StaffErrorState,
  StaffModal,
  StaffPage,
  StaffPageHeader,
  StaffSelect,
  StaffSkeleton,
  StaffStatusBadge,
  SubmitButton,
} from '@/components/StaffUI'
import { Button, Card, Form } from '@/components/ui'
import { toast } from '@/lib/toast'

export default function StaffFeedbackPage() {
  const { t } = useTranslation('staff')
  const { t: tCommon } = useTranslation('common')

  const FEEDBACK_STATUS_OPTIONS = [
    { value: '', label: t('feedback.statusAll') },
    { value: 'open', label: t('feedback.statusOpen') },
    { value: 'in_progress', label: t('feedback.statusInProgress') },
    { value: 'resolved', label: t('feedback.statusResolved') },
    { value: 'rejected', label: t('feedback.statusRejected') },
  ]

  const RATING_FILTER_OPTIONS = [
    { value: '', label: 'Tất cả mức sao' },
    { value: '5', label: '⭐⭐⭐⭐⭐ 5 sao' },
    { value: '4', label: '⭐⭐⭐⭐ 4 sao' },
    { value: '3', label: '⭐⭐⭐ 3 sao' },
    { value: '2', label: '⭐⭐ 2 sao' },
    { value: '1', label: '⭐ 1 sao' },
  ]

  const NEXT_STATUS_OPTIONS: Record<string, Array<{ value: string; label: string }>> = {
    open: [
      { value: 'in_progress', label: t('feedback.actionInProgress') },
      { value: 'rejected', label: t('feedback.actionReject') },
    ],
    in_progress: [
      { value: 'resolved', label: t('feedback.actionResolved') },
      { value: 'rejected', label: t('feedback.actionReject') },
    ],
    resolved: [
      { value: 'resolved', label: 'Gửi phản hồi / Lời cảm ơn' },
    ],
  }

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
    value ? next.set(key, value) : next.delete(key)
    if (key !== 'page') next.set('page', '1')
    setSearchParams(next)
  }

  function openDetail(fb: Feedback) {
    setSelected(fb)
    setNextStatus(NEXT_STATUS_OPTIONS[fb.status]?.[0]?.value ?? '')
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
        action: { label: tCommon('button.retry', { defaultValue: 'Thử lại' }), onClick: () => handleUpdate(event) },
      })
    } finally {
      setSaving(false)
    }
  }

  function feedbackTypeLabel(type: string) {
    if (type === 'staff') return t('feedback.staff', { defaultValue: 'Huấn luyện viên' })
    if (type === 'facility') return t('feedback.facility', { defaultValue: 'Cơ sở vật chất' })
    if (type === 'equipment') return t('feedback.equipment', { defaultValue: 'Thiết bị' })
    return t('feedback.service', { defaultValue: 'Dịch vụ' })
  }

  function severityLabel(severity: string) {
    if (severity === 'high') return t('feedback.severityHigh')
    if (severity === 'medium') return t('feedback.severityMedium')
    return t('feedback.severityLow')
  }

  const totalPages = Math.max(1, Math.ceil(total / 15))

  const statusLabel = status
    ? FEEDBACK_STATUS_OPTIONS.find((o) => o.value === status)?.label ?? status
    : null

  let feedbackContent: React.ReactNode
  if (loading) {
    feedbackContent = <StaffSkeleton rows={6} />
  } else if (error) {
    feedbackContent = <StaffErrorState message={error} onRetry={load} />
  } else if (data.length === 0) {
    feedbackContent = (
      <StaffEmptyState
        title={t('feedback.noFeedback')}
        description={t('feedback.noFeedbackDesc')}
      />
    )
  } else {
    feedbackContent = (
      <div className="grid gap-3">
        {data.map((fb) => {
          const score = fb.rating ?? 5
          return (
            <Card
              key={fb.feedbackId}
              variant="interactive"
              className="w-full p-5 text-left transition-all"
              onClick={() => openDetail(fb)}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex min-w-0 gap-3">
                  <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <MessageSquare size={17} />
                  </div>
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      {/* Rating pill */}
                      <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-400/10 border border-amber-400/20 text-amber-400 font-bold text-xs">
                        <Star size={12} className="fill-amber-400 text-amber-400" />
                        <span>{score}/5</span>
                      </div>

                      {fb.isAnonymous && (
                        <span className="flex items-center gap-1 text-[11px] text-slate-400 font-medium px-2 py-0.5 rounded-sm bg-white/5">
                          <EyeOff size={11} />
                          Ẩn danh
                        </span>
                      )}

                      <span className="text-xs text-slate-400 font-medium">
                        {fb.member?.fullName || 'Hội viên'}
                      </span>
                    </div>

                    <p className="line-clamp-2 text-sm font-medium text-white">{fb.content}</p>

                    {/* Quick Tags preview */}
                    {fb.tags && fb.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 pt-0.5">
                        {fb.tags.map((tag) => (
                          <span key={tag} className="text-[11px] px-2 py-0.5 rounded-sm bg-white/5 text-slate-300">
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs rogym-text-dim">
                      <span>{feedbackTypeLabel(fb.feedbackType)}</span>
                      <span>·</span>
                      <span>{formatDate(fb.createdAt)}</span>

                      {fb.subjectStaffName && (
                        <>
                          <span>·</span>
                          <span className="text-emerald-300 font-medium flex items-center gap-1">
                            <User size={12} />
                            HLV: {fb.subjectStaffName}
                          </span>
                        </>
                      )}

                      {fb.subjectRoomName && (
                        <>
                          <span>·</span>
                          <span className="text-slate-300 flex items-center gap-1">
                            <Building2 size={12} />
                            {fb.subjectRoomName}
                          </span>
                        </>
                      )}

                      {fb.imageUrls && fb.imageUrls.length > 0 && (
                        <>
                          <span>·</span>
                          <span className="text-sky-300 font-medium">📷 {fb.imageUrls.length} ảnh</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 flex-col items-end gap-2">
                  <StaffStatusBadge status={fb.status} />
                  <span
                    className="rogym-tone-badge is-compact"
                    data-tone={severityTone(fb.severity)}
                  >
                    {severityLabel(fb.severity)}
                  </span>
                </div>
              </div>

              {fb.response && (
                <div className="mt-3 rounded-lg bg-white/[0.03] px-3 py-2 text-xs rogym-text-secondary line-clamp-2">
                  {t('feedback.responseLabel', { text: fb.response })}
                </div>
              )}
            </Card>
          )
        })}
      </div>
    )
  }

  return (
    <StaffPage>
      <StaffPageHeader
        eyebrow={t('feedback.eyebrow')}
        title={t('feedback.title')}
        description={
          statusLabel
            ? t('feedback.descriptionFiltered', { total, status: statusLabel })
            : t('feedback.descriptionAll', { total })
        }
      />

      <div className="rogym-card rogym-card--compact flex flex-wrap gap-3 p-4">
        <StaffSelect
          value={status}
          onValueChange={(value) => updateParam('status', value)}
          ariaLabel={t('feedback.filterByStatus')}
        >
          {FEEDBACK_STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </StaffSelect>

        <StaffSelect
          value={feedbackType}
          onValueChange={(value) => updateParam('type', value)}
          ariaLabel={t('feedback.filterByType')}
        >
          <option value="">{t('feedback.typeAll')}</option>
          <option value="staff">{t('feedback.staff')}</option>
          <option value="facility">{t('feedback.facility', { defaultValue: 'Cơ sở vật chất' })}</option>
          <option value="equipment">{t('feedback.equipment')}</option>
        </StaffSelect>

        <StaffSelect
          value={rating}
          onValueChange={(value) => updateParam('rating', value)}
          ariaLabel="Lọc theo mức sao"
        >
          {RATING_FILTER_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </StaffSelect>
      </div>

      {feedbackContent}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 mt-4">
          <Button
            type="button"
            variant="icon"
            disabled={page <= 1}
            onClick={() => updateParam('page', String(page - 1))}
            aria-label={tCommon('pagination.prev')}
          >
            <ChevronLeft size={17} />
          </Button>
          <span className="text-sm rogym-text-secondary">
            {t('feedback.page', { page, total: totalPages })}
          </span>
          <Button
            type="button"
            variant="icon"
            disabled={page >= totalPages}
            onClick={() => updateParam('page', String(page + 1))}
            aria-label={tCommon('pagination.next')}
          >
            <ChevronRight size={17} />
          </Button>
        </div>
      )}

      <StaffModal
        open={!!selected}
        title={t('feedback.detailTitle')}
        onClose={closeDetail}
        footer={
          selected && NEXT_STATUS_OPTIONS[selected.status] ? (
            <>
              <Button
                type="button"
                variant="outline-white"
                onClick={closeDetail}
              >
                {t('feedback.close')}
              </Button>
              <SubmitButton form="feedback-handle-form" loading={saving} disabled={!nextStatus}>
                {t('feedback.update')}
              </SubmitButton>
            </>
          ) : (
            <Button
              type="button"
              variant="outline-white"
              onClick={closeDetail}
            >
              {t('feedback.close')}
            </Button>
          )
        }
      >
        {selected && (
          <div className="space-y-5">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <StaffStatusBadge status={selected.status} />

                <div className="flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-400/10 border border-amber-400/20 text-amber-400 font-bold text-xs">
                  <Star size={13} className="fill-amber-400 text-amber-400" />
                  <span>{selected.rating ?? 5}/5 sao</span>
                </div>

                <span
                  className="rogym-tone-badge"
                  data-tone={severityTone(selected.severity)}
                >
                  {severityLabel(selected.severity)}
                </span>
                <span className="rogym-tone-badge" data-tone="info">
                  {feedbackTypeLabel(selected.feedbackType)}
                </span>

                {selected.isAnonymous && (
                  <span className="flex items-center gap-1 text-xs px-2 py-0.5 rounded-md bg-white/10 text-slate-300">
                    <EyeOff size={13} />
                    Ẩn danh với HLV
                  </span>
                )}
              </div>

              {/* Subject details in modal */}
              <div className="flex flex-wrap gap-3 text-xs text-slate-300 bg-white/[0.02] p-3 rounded-lg border border-white/5">
                <div>
                  <span className="text-slate-400">Người gửi: </span>
                  <span className="font-semibold text-white">
                    {selected.member?.fullName || 'Hội viên'} ({selected.member?.memberCode || 'N/A'})
                  </span>
                </div>

                {selected.subjectStaffName && (
                  <div>
                    <span className="text-slate-400">HLV liên quan: </span>
                    <span className="font-semibold text-emerald-400">{selected.subjectStaffName}</span>
                  </div>
                )}

                {selected.subjectRoomName && (
                  <div>
                    <span className="text-slate-400">Phòng tập: </span>
                    <span className="font-semibold text-white">{selected.subjectRoomName}</span>
                  </div>
                )}

                {selected.subjectEquipmentName && (
                  <div>
                    <span className="text-slate-400">Thiết bị: </span>
                    <span className="font-semibold text-white">{selected.subjectEquipmentName}</span>
                  </div>
                )}
              </div>

              {/* Tags in modal */}
              {selected.tags && selected.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {selected.tags.map((tag) => (
                    <span key={tag} className="px-2.5 py-1 rounded-md text-xs font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/20">
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              {/* Content */}
              <p className="rounded-xl bg-white/[0.04] p-4 text-sm leading-6 text-white whitespace-pre-wrap">
                {selected.content}
              </p>

              {/* Images in modal */}
              {selected.imageUrls && selected.imageUrls.length > 0 && (
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 block mb-2">
                    Hình ảnh minh chứng ({selected.imageUrls.length})
                  </span>
                  <div className="flex flex-wrap gap-2.5">
                    {selected.imageUrls.map((img) => (
                      <Button
                        key={img}
                        type="button"
                        variant="plain"
                        onClick={() => setPreviewImage(img)}
                        className="relative h-20 w-32 rounded-lg overflow-hidden border border-white/10 hover:border-emerald-400 transition-all group p-0"
                      >
                        <img src={img} alt="attachment" className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/30 group-hover:bg-transparent transition-colors" />
                      </Button>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex justify-between text-xs rogym-text-dim pt-2">
                <span>{t('feedback.sentAt', { date: formatDate(selected.createdAt) })}</span>
                {selected.handledAt && (
                  <span>{t('feedback.handledAt', { date: formatDate(selected.handledAt) })}</span>
                )}
              </div>
            </div>

            {selected.response && (
              <div className="rounded-xl border border-white/5 bg-white/[0.03] p-4">
                <div className="mb-1 text-xs font-semibold uppercase tracking-wider rogym-text-dim">
                  {t('feedback.previousResponse')}
                </div>
                <p className="text-sm rogym-text-secondary">{selected.response}</p>
              </div>
            )}

            {NEXT_STATUS_OPTIONS[selected.status] && (
              <Form id="feedback-handle-form" className="space-y-4" onSubmit={handleUpdate}>
                <label className="block space-y-2">
                  <span className="rogym-field-label">{t('feedback.action')}</span>
                  <StaffSelect value={nextStatus} onValueChange={setNextStatus} required>
                    {NEXT_STATUS_OPTIONS[selected.status].map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </StaffSelect>
                </label>
                <label className="block space-y-2">
                  <span className="rogym-field-label">{t('feedback.responseContent')}</span>
                  <textarea
                    className="rogym-input min-h-24"
                    value={response}
                    onChange={(event) => setResponse(event.target.value)}
                    placeholder={t('feedback.responsePlaceholder')}
                  />
                </label>
                <Button type="submit" variant="plain" className="hidden" aria-hidden="true" tabIndex={-1} />
              </Form>
            )}
          </div>
        )}
      </StaffModal>

      {/* Lightbox for staff */}
      {previewImage && (
        <dialog
          open
          aria-modal="true"
          aria-label="Xem ảnh đính kèm"
          tabIndex={-1}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm border-none m-0 max-w-none max-h-none w-full h-full"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPreviewImage(null)
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') setPreviewImage(null)
          }}
        >
          <div
            className="relative max-w-3xl max-h-[85vh] rounded-2xl overflow-hidden bg-card border border-white/15 p-2 shadow-2xl"
          >
            <Button
              type="button"
              variant="plain"
              onClick={() => setPreviewImage(null)}
              className="absolute top-4 right-4 p-1.5 rounded-full bg-black/60 text-white hover:bg-rose-600 transition-colors z-10"
              aria-label="Đóng ảnh"
            >
              <X size={18} />
            </Button>
            <img
              src={previewImage}
              alt="full preview"
              className="max-h-[75vh] w-auto rounded-xl object-contain"
            />
          </div>
        </dialog>
      )}
    </StaffPage>
  )
}

function severityTone(severity: string) {
  if (severity === 'high') return 'danger'
  if (severity === 'medium') return 'warning'
  return 'low'
}
