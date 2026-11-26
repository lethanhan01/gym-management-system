import type { FormEvent } from 'react'
import { EyeOff, Star } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { formatDate } from '@/utils/date'
import type { Feedback } from '@/types/feedback'
import { Button, SubmitButton } from '@/components/ui/actions'
import { Badge, Image, StatusBadge } from '@/components/ui/data-display'
import { Form, FormField, Select, Textarea } from '@/components/ui/forms'
import { Modal } from '@/components/ui/overlay'
import {
  feedbackTypeLabel,
  type SelectOption,
  severityLabel,
  severityTone,
} from './feedback.helpers'

interface FeedbackDetailModalProps {
  selected: Feedback | null
  nextStatus: string
  onNextStatusChange: (value: string) => void
  response: string
  onResponseChange: (value: string) => void
  saving: boolean
  nextStatusOptions: Record<string, SelectOption[]>
  onClose: () => void
  onSubmit: (event: FormEvent) => void
  onPreviewImage: (url: string) => void
}

export function FeedbackDetailModal({
  selected,
  nextStatus,
  onNextStatusChange,
  response,
  onResponseChange,
  saving,
  nextStatusOptions,
  onClose,
  onSubmit,
  onPreviewImage,
}: Readonly<FeedbackDetailModalProps>) {
  const { t } = useTranslation('staff')

  return (
    <Modal
      open={!!selected}
      title={t('feedback.detailTitle')}
      onClose={onClose}
      footer={
        selected && nextStatusOptions[selected.status] ? (
          <>
            <Button type="button" variant="outline-white" onClick={onClose}>
              {t('feedback.close')}
            </Button>
            <SubmitButton form="feedback-handle-form" loading={saving} disabled={!nextStatus}>
              {t('feedback.update')}
            </SubmitButton>
          </>
        ) : (
          <Button type="button" variant="outline-white" onClick={onClose}>
            {t('feedback.close')}
          </Button>
        )
      }
    >
      {selected && (
        <div className="space-y-5">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={selected.status} />

              <div className="flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-status-warning-bg border border-status-warning-border text-status-warning-fg font-bold text-xs">
                <Star size={13} className="fill-status-warning-solid text-status-warning-fg" />
                <span>{t('feedback.ratingOutOfFive', { rating: selected.rating ?? 5 })}</span>
              </div>

              <Badge tone={severityTone(selected.severity)} size="sm">
                {severityLabel(selected.severity, t)}
              </Badge>
              <Badge tone="info" size="sm">
                {feedbackTypeLabel(selected.feedbackType, t)}
              </Badge>

              {selected.isAnonymous && (
                <span className="flex items-center gap-1 text-xs px-2 py-0.5 rounded-md bg-surface-sunken text-fg-secondary">
                  <EyeOff size={13} />
                  {t('feedback.anonymousToTrainer')}
                </span>
              )}
            </div>

            <div className="flex flex-wrap gap-3 text-xs text-fg-secondary bg-surface-sunken p-3 rounded-lg border border-line-subtle">
              <div>
                <span className="text-fg-muted">{t('feedback.senderLabel')} </span>
                <span className="font-semibold text-fg-primary">
                  {selected.member?.fullName || t('feedback.memberFallback')} ({selected.member?.memberCode || 'N/A'})
                </span>
              </div>

              {selected.subjectStaffName && (
                <div>
                  <span className="text-fg-muted">{t('feedback.relatedTrainerLabel')} </span>
                  <span className="font-semibold text-status-success-fg">{selected.subjectStaffName}</span>
                </div>
              )}

              {selected.subjectRoomName && (
                <div>
                  <span className="text-fg-muted">{t('feedback.roomLabel')} </span>
                  <span className="font-semibold text-fg-primary">{selected.subjectRoomName}</span>
                </div>
              )}

              {selected.subjectEquipmentName && (
                <div>
                  <span className="text-fg-muted">{t('feedback.equipmentLabel')} </span>
                  <span className="font-semibold text-fg-primary">{selected.subjectEquipmentName}</span>
                </div>
              )}
            </div>

            {selected.tags && selected.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {selected.tags.map((tag) => (
                  <span key={tag} className="px-2.5 py-1 rounded-md text-xs font-semibold bg-status-success-bg text-status-success-fg border border-status-success-border">
                    {tag}
                  </span>
                ))}
              </div>
            )}

            <p className="rounded-xl bg-surface-sunken p-4 text-sm leading-6 text-fg-primary whitespace-pre-wrap">
              {selected.content}
            </p>

            {selected.imageUrls && selected.imageUrls.length > 0 && (
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-fg-muted block mb-2">
                  {t('feedback.evidenceImages', { count: selected.imageUrls.length })}
                </span>
                <div className="flex flex-wrap gap-2.5">
                  {selected.imageUrls.map((img) => (
                    <Button
                      key={img}
                      type="button"
                      variant="plain"
                      onClick={() => onPreviewImage(img)}
                      className="relative h-20 w-32 rounded-lg overflow-hidden border border-line-subtle hover:border-action-accent transition-all group p-0"
                    >
                      <Image src={img} alt="attachment" fit="cover" className="w-full h-full" containerClassName="w-full h-full" />
                      <div className="absolute inset-0 bg-surface-overlay/30 group-hover:bg-transparent transition-colors" />
                    </Button>
                  ))}
                </div>
              </div>
            )}

            <div className="flex justify-between text-xs text-fg-dim pt-2">
              <span>{t('feedback.sentAt', { date: formatDate(selected.createdAt) })}</span>
              {selected.handledAt && (
                <span>{t('feedback.handledAt', { date: formatDate(selected.handledAt) })}</span>
              )}
            </div>
          </div>

          {selected.response && (
            <div className="rounded-xl border border-line-subtle bg-surface-sunken p-4">
              <div className="mb-1 text-xs font-semibold uppercase tracking-wider text-fg-dim">
                {t('feedback.previousResponse')}
              </div>
              <p className="text-sm text-fg-secondary">{selected.response}</p>
            </div>
          )}

          {nextStatusOptions[selected.status] && (
            <Form id="feedback-handle-form" className="space-y-4" onSubmit={onSubmit}>
              <label htmlFor="staff-feedback-next-status" className="block space-y-2">
                <span className="rogym-field-label">{t('feedback.action')}</span>
                <Select
                  id="staff-feedback-next-status"
                  value={nextStatus}
                  onValueChange={onNextStatusChange}
                  required
                  options={nextStatusOptions[selected.status]}
                />
              </label>
              <FormField label={t('feedback.responseContent')} htmlFor="staff-feedback-response" fullWidth>
                <Textarea
                  id="staff-feedback-response"
                  className="min-h-24"
                  value={response}
                  onChange={(event) => onResponseChange(event.target.value)}
                  placeholder={t('feedback.responsePlaceholder')}
                />
              </FormField>
              <Button type="submit" variant="plain" className="hidden" aria-hidden="true" tabIndex={-1} />
            </Form>
          )}
        </div>
      )}
    </Modal>
  )
}
