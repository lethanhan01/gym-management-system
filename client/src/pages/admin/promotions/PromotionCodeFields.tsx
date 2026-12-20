import { useTranslation } from 'react-i18next'
import { Shuffle } from 'lucide-react'
import type { TrainerStudentSummary } from '@/types/member'
import { Button } from '@/components/ui/actions'
import { Alert } from '@/components/ui/feedback'
import { FormField, Input, Select } from '@/components/ui/forms'
import { Box, Flex, Grid } from '@/components/ui/layout'
import { generateClientPromoCode6, type PromotionFormValues } from './promotion-form.schema'

interface PromotionCodeFieldsProps {
  readonly form: PromotionFormValues
  readonly fieldErrors: Record<string, string>
  readonly locked: boolean
  readonly members: TrainerStudentSummary[]
  readonly onChange: <K extends keyof PromotionFormValues>(
    field: K,
    value: PromotionFormValues[K]
  ) => void
}

export function PromotionCodeFields({
  form,
  fieldErrors,
  locked,
  members,
  onChange,
}: PromotionCodeFieldsProps) {
  const { t } = useTranslation('common')

  const memberOptions = [
    { value: '__all__', label: t('promotions.anyone') },
    ...members.map((m) => ({
      value: m.memberId,
      label: `${m.memberCode} — ${m.fullName}`,
    })),
  ]

  return (
    <Box className="space-y-4">
      <Alert tone="info" description={t('promotions.form.codeFixedDiscountNote')} />

      <FormField
        htmlFor="promo-code-input"
        label={t('promotions.form.code')}
        error={fieldErrors.code}
        required
      >
        <Flex gap={2}>
          <Input
            id="promo-code-input"
            value={form.code}
            disabled={locked}
            maxLength={6}
            placeholder={t('promotions.form.codePlaceholder')}
            onChange={(e) => onChange('code', e.target.value.toUpperCase())}
            className="font-mono uppercase tracking-widest"
          />
          {!locked && (
            <Button
              type="button"
              variant="outline-white"
              size="sm"
              leftIcon={<Shuffle size={14} />}
              onClick={() => onChange('code', generateClientPromoCode6())}
            >
              {t('promotions.generateRandom')}
            </Button>
          )}
        </Flex>
      </FormField>

      <Grid cols={1} smCols={2} gap={4}>
        <FormField
          htmlFor="promo-max-uses"
          label={t('promotions.form.maxUses')}
          error={fieldErrors.maxUses}
        >
          <Input
            id="promo-max-uses"
            type="number"
            min={1}
            value={form.maxUses}
            onChange={(e) => onChange('maxUses', e.target.value)}
            placeholder="1"
          />
        </FormField>

        <FormField
          htmlFor="promo-assigned-member"
          label={t('promotions.form.assignedMember')}
          error={fieldErrors.assignedMemberId}
        >
          <Select
            id="promo-assigned-member"
            value={form.assignedMemberId || '__all__'}
            onValueChange={(v) => onChange('assignedMemberId', v === '__all__' ? '' : v)}
            options={memberOptions}
          />
        </FormField>
      </Grid>

      <Grid cols={1} smCols={2} gap={4}>
        <FormField
          htmlFor="promo-code-starts-at"
          label={t('promotions.form.startsAt')}
          error={fieldErrors.startsAt}
        >
          <Input
            id="promo-code-starts-at"
            type="datetime-local"
            value={form.startsAt}
            onChange={(e) => onChange('startsAt', e.target.value)}
          />
        </FormField>

        <FormField
          htmlFor="promo-code-ends-at"
          label={t('promotions.form.endsAt')}
          error={fieldErrors.endsAt}
        >
          <Input
            id="promo-code-ends-at"
            type="datetime-local"
            value={form.endsAt}
            onChange={(e) => onChange('endsAt', e.target.value)}
          />
        </FormField>
      </Grid>
    </Box>
  )
}
