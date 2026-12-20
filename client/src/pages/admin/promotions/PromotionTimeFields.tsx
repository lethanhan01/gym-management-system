import { useTranslation } from 'react-i18next'
import type { Package } from '@/types/package'
import { Button } from '@/components/ui/actions'
import { FormField, Input, Select } from '@/components/ui/forms'
import { Box, Flex, Grid } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'
import type { PromotionFormValues } from './promotion-form.schema'

interface PromotionTimeFieldsProps {
  readonly form: PromotionFormValues
  readonly fieldErrors: Record<string, string>
  readonly locked: boolean
  readonly packages: Package[]
  readonly onChange: <K extends keyof PromotionFormValues>(
    field: K,
    value: PromotionFormValues[K]
  ) => void
}

export function PromotionTimeFields({
  form,
  fieldErrors,
  locked,
  packages,
  onChange,
}: PromotionTimeFieldsProps) {
  const { t } = useTranslation('common')

  function togglePackage(packageId: string) {
    const exists = form.packageIds.includes(packageId)
    onChange(
      'packageIds',
      exists ? form.packageIds.filter((id) => id !== packageId) : [...form.packageIds, packageId]
    )
  }

  return (
    <Box className="space-y-4">
      <Grid cols={1} smCols={2} gap={4}>
        <FormField
          htmlFor="promo-discount-type"
          label={t('promotions.form.discountType')}
          error={fieldErrors.discountType}
          required
        >
          <Select
            id="promo-discount-type"
            value={form.discountType}
            disabled={locked}
            onValueChange={(v) => onChange('discountType', v as 'percent' | 'fixed')}
            options={[
              { value: 'percent', label: t('promotions.discountPercent') },
              { value: 'fixed', label: t('promotions.discountFixed') },
            ]}
          />
        </FormField>

        <FormField
          htmlFor="promo-discount-value"
          label={t('promotions.form.discountValue')}
          error={fieldErrors.discountValue}
          required
        >
          <Input
            id="promo-discount-value"
            type="number"
            min={1}
            max={form.discountType === 'percent' ? 100 : undefined}
            disabled={locked}
            value={form.discountValue}
            onChange={(e) => onChange('discountValue', e.target.value)}
          />
        </FormField>
      </Grid>

      <Grid cols={1} smCols={2} gap={4}>
        <FormField
          htmlFor="promo-starts-at"
          label={t('promotions.form.startsAt')}
          error={fieldErrors.startsAt}
          required
        >
          <Input
            id="promo-starts-at"
            type="datetime-local"
            value={form.startsAt}
            onChange={(e) => onChange('startsAt', e.target.value)}
          />
        </FormField>

        <FormField
          htmlFor="promo-ends-at"
          label={t('promotions.form.endsAt')}
          error={fieldErrors.endsAt}
          required
        >
          <Input
            id="promo-ends-at"
            type="datetime-local"
            value={form.endsAt}
            onChange={(e) => onChange('endsAt', e.target.value)}
          />
        </FormField>
      </Grid>

      <Box className="space-y-2">
        <Flex gap={3} wrap="wrap">
          <Button
            type="button"
            size="sm"
            variant={form.applyToAllPackages ? 'primary' : 'outline-white'}
            onClick={() => onChange('applyToAllPackages', true)}
          >
            {t('promotions.form.applyToAllPackages')}
          </Button>
          <Button
            type="button"
            size="sm"
            variant={!form.applyToAllPackages ? 'primary' : 'outline-white'}
            onClick={() => onChange('applyToAllPackages', false)}
          >
            {t('promotions.form.selectPackages')}
          </Button>
        </Flex>

        {!form.applyToAllPackages && (
          <Box className="rounded-xl border border-line-default bg-surface-sunken p-3 space-y-2">
            <Flex gap={2} wrap="wrap">
              {packages.map((pkg) => {
                const selected = form.packageIds.includes(pkg.packageId)
                return (
                  <Button
                    key={pkg.packageId}
                    type="button"
                    size="xs"
                    variant={selected ? 'primary' : 'outline-white'}
                    onClick={() => togglePackage(pkg.packageId)}
                  >
                    {pkg.name}
                  </Button>
                )
              })}
            </Flex>
            {fieldErrors.packageIds ? (
              <Text size="xs" className="text-status-danger-fg">
                {fieldErrors.packageIds}
              </Text>
            ) : null}
          </Box>
        )}
      </Box>
    </Box>
  )
}
