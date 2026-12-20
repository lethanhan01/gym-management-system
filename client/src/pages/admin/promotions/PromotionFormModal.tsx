import { useState, type FormEvent } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useActivePackagesQuery } from '@/hooks/queries/useActivePackagesQuery'
import {
  useCreatePromotionMutation,
  useUpdatePromotionMutation,
} from '@/hooks/queries/usePromotions'
import { getApiError } from '@/lib/api-error'
import { queryKeys } from '@/lib/query-keys'
import { toast } from '@/lib/toast'
import { memberService } from '@/services/member.service'
import type { Promotion } from '@/types/promotion'
import { Button } from '@/components/ui/actions'
import { Alert } from '@/components/ui/feedback'
import { Form, FormField, Input, Select, Textarea } from '@/components/ui/forms'
import { Modal } from '@/components/ui/overlay'
import { PromotionCodeFields } from './PromotionCodeFields'
import { PromotionTimeFields } from './PromotionTimeFields'
import {
  buildInitialPromotionForm,
  promotionFormSchema,
  toCreatePromotionPayload,
  toUpdatePromotionPayload,
  type PromotionFormValues,
} from './promotion-form.schema'

interface PromotionFormModalProps {
  readonly promotion?: Promotion
  readonly onClose: () => void
}

export function PromotionFormModal({ promotion, onClose }: PromotionFormModalProps) {
  const { t } = useTranslation('common')
  const isEdit = Boolean(promotion)
  const locked = Boolean(promotion && promotion.usedCount > 0)

  const [form, setForm] = useState<PromotionFormValues>(() =>
    buildInitialPromotionForm(promotion)
  )
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [submitError, setSubmitError] = useState<string | null>(null)

  const { data: packages = [] } = useActivePackagesQuery()
  const { data: membersResult } = useQuery({
    queryKey: queryKeys.members.list({ pageSize: 100, status: 'active' }),
    queryFn: ({ signal }) => memberService.list({ pageSize: 100, status: 'active', signal }),
    enabled: form.type === 'promo_code',
  })

  const createMutation = useCreatePromotionMutation()
  const updateMutation = useUpdatePromotionMutation()
  const saving = createMutation.isPending || updateMutation.isPending

  function handleFieldChange<K extends keyof PromotionFormValues>(
    field: K,
    value: PromotionFormValues[K]
  ) {
    setForm((prev) => ({ ...prev, [field]: value }))
    setFieldErrors((prev) => {
      if (!(field in prev)) return prev
      const next = { ...prev }
      delete next[field]
      return next
    })
    setSubmitError(null)
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const parsed = promotionFormSchema.safeParse(form)
    if (!parsed.success) {
      const nextErrors: Record<string, string> = {}
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? 'form')
        if (!nextErrors[key]) nextErrors[key] = issue.message
      }
      setFieldErrors(nextErrors)
      return
    }

    setSubmitError(null)
    try {
      if (isEdit && promotion) {
        await updateMutation.mutateAsync({
          id: promotion.promotionId,
          payload: toUpdatePromotionPayload(form, promotion),
        })
        toast.success(t('promotions.toastUpdated'))
      } else {
        await createMutation.mutateAsync(toCreatePromotionPayload(form))
        toast.success(t('promotions.toastCreated'))
      }
      onClose()
    } catch (err) {
      setSubmitError(getApiError(err, t('error.unknown')))
    }
  }

  return (
    <Modal
      open
      title={isEdit ? t('promotions.editTitle') : t('promotions.createTitle')}
      onClose={onClose}
      size="lg"
      footer={
        <>
          <Button variant="outline-white" onClick={onClose} disabled={saving}>
            {t('button.cancel')}
          </Button>
          <Button type="submit" form="promotion-form" variant="primary" loading={saving}>
            {isEdit ? t('button.save') : t('promotions.createBtn')}
          </Button>
        </>
      }
    >
      <Form id="promotion-form" onSubmit={handleSubmit} noValidate className="space-y-4">
        {submitError ? <Alert tone="danger" description={submitError} /> : null}
        {locked ? <Alert tone="warning" description={t('promotions.form.immutableNotice')} /> : null}

        <FormField
          htmlFor="promo-type"
          label={t('promotions.form.type')}
          error={fieldErrors.type}
          required
        >
          <Select
            id="promo-type"
            value={form.type}
            disabled={isEdit}
            onValueChange={(v) => handleFieldChange('type', v as 'time_based' | 'promo_code')}
            options={[
              { value: 'time_based', label: t('promotions.typeTimeBased') },
              { value: 'promo_code', label: t('promotions.typePromoCode') },
            ]}
          />
        </FormField>

        <FormField
          htmlFor="promo-name"
          label={t('promotions.form.name')}
          error={fieldErrors.name}
          required
        >
          <Input
            id="promo-name"
            value={form.name}
            placeholder={t('promotions.form.namePlaceholder')}
            onChange={(e) => handleFieldChange('name', e.target.value)}
          />
        </FormField>

        <FormField htmlFor="promo-description" label={t('promotions.form.description')}>
          <Textarea
            id="promo-description"
            rows={2}
            value={form.description}
            placeholder={t('promotions.form.descriptionPlaceholder')}
            onChange={(e) => handleFieldChange('description', e.target.value)}
          />
        </FormField>

        {form.type === 'time_based' ? (
          <PromotionTimeFields
            form={form}
            fieldErrors={fieldErrors}
            locked={locked}
            packages={packages}
            onChange={handleFieldChange}
          />
        ) : (
          <PromotionCodeFields
            form={form}
            fieldErrors={fieldErrors}
            locked={locked}
            members={membersResult?.data ?? []}
            onChange={handleFieldChange}
          />
        )}

        {isEdit ? (
          <FormField htmlFor="promo-status" label={t('promotions.table.status')}>
            <Select
              id="promo-status"
              value={form.status}
              onValueChange={(v) => handleFieldChange('status', v as 'active' | 'inactive')}
              options={[
                { value: 'active', label: t('status.active') },
                { value: 'inactive', label: t('status.inactive') },
              ]}
            />
          </FormField>
        ) : null}
      </Form>
    </Modal>
  )
}
