import type { FormEvent } from 'react'
import { EyeOff, Star } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { formatDate } from '@/utils/date'
import type { Feedback } from '@/types/feedback'
import { Button, SubmitButton } from '@/components/ui/actions'
import { Badge, Image, StatusBadge } from '@/components/ui/data-display'
import { Form, FormField, Select, Textarea } from '@/components/ui/forms'
import { Box, Flex } from '@/components/ui/layout'
import { Modal } from '@/components/ui/overlay'
import { Text } from '@/components/ui/typography'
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
        <Box className="space-y-5">
          <section className="space-y-3">
            <Flex wrap="wrap" align="center" gap={2}>
              <StatusBadge status={selected.status} />

              <Flex align="center" gap={1} className="px-2.5 py-0.5 rounded-full bg-status-warning-bg border border-status-warning-border text-status-warning-fg font-bold text-xs">
                <Star size={13} className="fill-status-warning-solid text-status-warning-fg" />
                <Text as="span">{t('feedback.ratingOutOfFive', { rating: selected.rating ?? 5 })}</Text>
              </Flex>

              <Badge tone={severityTone(selected.severity)} size="sm">
                {severityLabel(selected.severity, t)}
              </Badge>
              <Badge tone="info" size="sm">
                {feedbackTypeLabel(selected.feedbackType, t)}
              </Badge>

              {selected.isAnonymous && (
                <Flex align="center" gap={1} className="text-xs px-2 py-0.5 rounded-md bg-surface-sunken text-fg-secondary">
                  <EyeOff size={13} />
                  {t('feedback.anonymousToTrainer')}
                </Flex>
              )}
            </Flex>

            <dl className="flex flex-wrap gap-3 text-xs text-fg-secondary bg-surface-sunken p-3 rounded-lg border border-line-subtle">
              <Flex gap={1}>
                <dt className="text-fg-muted">{t('feedback.senderLabel')}</dt>
                <dd className="font-semibold text-fg-primary">
                  {selected.member?.fullName || t('feedback.memberFallback')} ({selected.member?.memberCode || 'N/A'})
                </dd>
              </Flex>

              {selected.subjectStaffName && (
                <Flex gap={1}>
                  <dt className="text-fg-muted">{t('feedback.relatedTrainerLabel')}</dt>
                  <dd className="font-semibold text-status-success-fg">{selected.subjectStaffName}</dd>
                </Flex>
              )}

              {selected.subjectRoomName && (
                <Flex gap={1}>
                  <dt className="text-fg-muted">{t('feedback.roomLabel')}</dt>
                  <dd className="font-semibold text-fg-primary">{selected.subjectRoomName}</dd>
                </Flex>
              )}

              {selected.subjectEquipmentName && (
                <Flex gap={1}>
                  <dt className="text-fg-muted">{t('feedback.equipmentLabel')}</dt>
                  <dd className="font-semibold text-fg-primary">{selected.subjectEquipmentName}</dd>
                </Flex>
              )}
            </dl>

            {selected.tags && selected.tags.length > 0 && (
              <ul className="flex flex-wrap gap-1.5">
                {selected.tags.map((tag) => (
                  <li key={tag} className="px-2.5 py-1 rounded-md text-xs font-semibold bg-status-success-bg text-status-success-fg border border-status-success-border">
                    {tag}
                  </li>
                ))}
              </ul>
            )}

            <p className="rounded-xl bg-surface-sunken p-4 text-sm leading-6 text-fg-primary whitespace-pre-wrap">
              {selected.content}
            </p>

            {selected.imageUrls && selected.imageUrls.length > 0 && (
              <section>
                <p className="text-xs font-semibold uppercase tracking-wider text-fg-muted block mb-2">
                  {t('feedback.evidenceImages', { count: selected.imageUrls.length })}
                </p>
                <Flex wrap="wrap" className="gap-2.5">
                  {selected.imageUrls.map((img) => (
                    <Button
                      key={img}
                      type="button"
                      variant="plain"
                      onClick={() => onPreviewImage(img)}
                      className="relative h-20 w-32 rounded-lg overflow-hidden border border-line-subtle hover:border-action-accent transition-all group p-0"
                    >
                      <Image src={img} alt="attachment" fit="cover" className="w-full h-full" containerClassName="w-full h-full" />
                      <Text as="span" aria-hidden="true" className="absolute inset-0 bg-surface-overlay/30 group-hover:bg-transparent transition-colors" />
                    </Button>
                  ))}
                </Flex>
              </section>
            )}

            <Flex justify="between" className="text-xs text-fg-dim pt-2">
              <time dateTime={selected.createdAt}>{t('feedback.sentAt', { date: formatDate(selected.createdAt) })}</time>
              {selected.handledAt && (
                <time dateTime={selected.handledAt}>{t('feedback.handledAt', { date: formatDate(selected.handledAt) })}</time>
              )}
            </Flex>
          </section>

          {selected.response && (
            <section className="rounded-xl border border-line-subtle bg-surface-sunken p-4">
              <h4 className="mb-1 text-xs font-semibold uppercase tracking-wider text-fg-dim">
                {t('feedback.previousResponse')}
              </h4>
              <p className="text-sm text-fg-secondary">{selected.response}</p>
            </section>
          )}

          {nextStatusOptions[selected.status] && (
            <Form id="feedback-handle-form" className="space-y-4" onSubmit={onSubmit}>
              <label htmlFor="staff-feedback-next-status" className="block space-y-2">
                <Text as="span" className="rogym-field-label">{t('feedback.action')}</Text>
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
        </Box>
      )}
    </Modal>
  )
}
