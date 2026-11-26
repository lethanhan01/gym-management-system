import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { getApiError } from '@/lib/api-error'
import packageService from '@/services/package.service'
import type { CreatePackageDto, Package, UpdatePackageDto } from '@/types/package'
import { Button } from '@/components/ui/actions'
import { Form, FormField, Input, Select, Textarea } from '@/components/ui/forms'
import { Box, Flex, Grid } from '@/components/ui/layout'
import { Modal } from '@/components/ui/overlay'

interface PackageFormModalProps {
  readonly pkg?: Package
  readonly onClose: () => void
  readonly onSaved: (pkg: Package) => void
}

export function PackageFormModal({ pkg, onClose, onSaved }: PackageFormModalProps) {
  const { t } = useTranslation('owner')
  const { t: tCommon } = useTranslation('common')
  const isEdit = !!pkg
  const [form, setForm] = useState<CreatePackageDto>({
    name: pkg?.name ?? '',
    durationDays: pkg?.durationDays ?? 30,
    price: pkg ? Number(pkg.price) : 500000,
    benefits: pkg?.benefits ?? '',
    status: pkg?.status ?? 'active',
    includesPt: pkg?.includesPt ?? false,
  })

  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!form.name || form.durationDays <= 0 || form.price <= 0) {
      setError(t('packages.form.fillRequired'))
      return
    }
    setSaving(true)
    setError(null)
    try {
      let saved: Package
      if (isEdit) {
        const payload: UpdatePackageDto = {
          ...(form.name ? { name: form.name } : {}),
          ...(form.durationDays ? { durationDays: form.durationDays } : {}),
          ...(form.price ? { price: form.price } : {}),
          ...(form.benefits !== undefined ? { benefits: form.benefits } : {}),
          ...(form.includesPt !== undefined ? { includesPt: form.includesPt } : {}),
        }
        saved = await packageService.update(pkg.packageId, payload)
        if (form.status && form.status !== pkg.status) {
          saved = await packageService.updateStatus(pkg.packageId, form.status)
        }
      } else {
        saved = await packageService.create(form)
      }
      onSaved(saved)
      onClose()
    } catch (err) {
      setError(getApiError(err, t('packages.form.saveFailed')))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      open
      title={isEdit ? t('packages.modal.editTitle') : t('packages.modal.createTitle')}
      onClose={onClose}
      size="lg"
      footer={
        <>
          <Button variant="outline-white" onClick={onClose}>
            {tCommon('button.cancel')}
          </Button>
          <Button type="submit" form="pkg-form" variant="primary" loading={saving}>
            {isEdit ? t('packages.modal.saveChanges') : t('packages.modal.createBtn')}
          </Button>
        </>
      }
    >
      <Form id="pkg-form" onSubmit={handleSubmit} className="space-y-5">
        {error && (
          <p
            role="alert"
            className="rounded-xl border border-status-danger-border bg-status-danger-bg px-4 py-3 text-sm text-status-danger-fg"
          >
            {error}
          </p>
        )}

        <Box>
          <p
            id="pkg-includes-pt-label"
            className="mb-2 block text-xs font-semibold uppercase tracking-wider text-content-secondary"
          >
            {t('packages.form.includesPt')}
          </p>
          <Flex gap={3} role="group" aria-labelledby="pkg-includes-pt-label">
            <Button
              type="button"
              variant={form.includesPt ? 'primary' : 'outline-white'}
              onClick={() => setForm((f) => ({ ...f, includesPt: true }))}
            >
              {t('packages.form.withPt')}
            </Button>
            <Button
              type="button"
              variant={!form.includesPt ? 'primary' : 'outline-white'}
              onClick={() => setForm((f) => ({ ...f, includesPt: false }))}
            >
              {t('packages.form.withoutPt')}
            </Button>
          </Flex>
        </Box>

        <FormField htmlFor="pkg-name" label={t('packages.form.name')} required>
          <Input
            id="pkg-name"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            placeholder={t('packages.form.namePlaceholder')}
            required
          />
        </FormField>

        <Grid cols={1} smCols={2} gap={4}>
          <FormField htmlFor="pkg-duration" label={t('packages.form.duration')} required>
            <Input
              id="pkg-duration"
              type="number"
              value={form.durationDays}
              onChange={(e) => setForm((f) => ({ ...f, durationDays: Number(e.target.value) }))}
              min={1}
              max={3650}
              required
            />
          </FormField>
          <FormField htmlFor="pkg-price" label={t('packages.form.price')} required>
            <Input
              id="pkg-price"
              type="number"
              value={form.price}
              onChange={(e) => setForm((f) => ({ ...f, price: Number(e.target.value) }))}
              min={0}
              required
            />
          </FormField>
        </Grid>

        <FormField htmlFor="pkg-benefits" label={t('packages.form.benefits')}>
          <Textarea
            id="pkg-benefits"
            rows={3}
            value={form.benefits ?? ''}
            onChange={(e) => setForm((f) => ({ ...f, benefits: e.target.value }))}
            placeholder={t('packages.form.benefitsPlaceholder')}
          />
        </FormField>

        {isEdit && (
          <FormField htmlFor="pkg-status" label={t('packages.form.status')} required>
            <Select
              id="pkg-status"
              value={form.status ?? 'active'}
              onValueChange={(v) => setForm((f) => ({ ...f, status: v as 'active' | 'inactive' }))}
              required
              options={[
                { value: 'active', label: t('packages.status.active') },
                { value: 'inactive', label: t('packages.status.inactive') },
              ]}
            />
          </FormField>
        )}
      </Form>
    </Modal>
  )
}
