import { useTranslation } from 'react-i18next'
import { formatVnd } from '@/utils/currency'
import type { Package } from '@/types/package'
import { Button } from '@/components/ui/actions'
import { Card } from '@/components/ui/data-display'
import { FormField, Input } from '@/components/ui/forms'
import { Box, Flex, Grid } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'
import type { MemberFormData, PaymentFormData, PaymentMethod } from './useMemberRegister'

export function RegisterConfirmStep({
  member,
  pkg,
  data,
  onChange,
  onBack,
  onSubmit,
  submitting,
}: Readonly<{
  member: MemberFormData
  pkg: Package
  data: PaymentFormData
  onChange: (d: PaymentFormData) => void
  onBack: () => void
  onSubmit: () => void
  submitting: boolean
}>) {
  const { t } = useTranslation('staff')

  const PAYMENT_METHODS: { value: PaymentMethod; label: string }[] = [
    { value: 'cash', label: t('members.register.cash') },
    { value: 'bank_card', label: t('members.register.bankCard') },
    { value: 'ewallet', label: t('members.register.ewallet') },
  ]

  const needsRef = data.paymentMethod !== 'cash'

  return (
    <Box as="section" className="space-y-4">
      <Card variant="compact" className="space-y-3 p-5">
        <h3 className="mb-4 text-sm font-bold text-fg-primary">
          {t('members.register.summarySectionTitle')}
        </h3>
        <Grid cols={2} gap={2} className="text-sm">
          <Box className="rounded-xl border border-line-subtle bg-surface-sunken p-3">
            <p className="mb-1 text-xs text-fg-dim">{t('members.register.summaryMember')}</p>
            <p className="font-medium text-fg-primary">{member.fullName}</p>
            <p className="text-xs text-fg-dim">{member.email}</p>
          </Box>
          <Box className="rounded-xl border border-line-subtle bg-surface-sunken p-3">
            <p className="mb-1 text-xs text-fg-dim">{t('members.register.summaryPackage')}</p>
            <p className="font-medium text-fg-primary">{pkg.name}</p>
            <p className="text-xs text-fg-dim">
              {t('members.register.durationDays', { days: pkg.durationDays })}
            </p>
          </Box>
        </Grid>
        <Flex
          align="center"
          justify="between"
          className="rounded-xl border border-primary/25 bg-primary/10 px-4 py-3"
        >
          <Text weight="medium" tone="muted">
            {t('members.register.totalPayment')}
          </Text>
          <Text size="lg" weight="bold" tone="accent">
            {formatVnd(pkg.price)}
          </Text>
        </Flex>
      </Card>

      <Card variant="compact" className="space-y-4 p-5">
        <h3 className="text-sm font-bold text-fg-primary">
          {t('members.register.paymentMethod')}
        </h3>

        <Flex wrap="wrap" gap={3}>
          {PAYMENT_METHODS.map((m) => (
            <Button
              key={m.value}
              type="button"
              variant={data.paymentMethod === m.value ? 'primary' : 'outline-white'}
              size="compact"
              onClick={() => onChange({ ...data, paymentMethod: m.value })}
            >
              {m.label}
            </Button>
          ))}
        </Flex>

        {needsRef && (
          <FormField
            label={t('members.register.transactionRef')}
            htmlFor="member-register-transaction-ref"
          >
            <Input
              id="member-register-transaction-ref"
              value={data.transactionReference}
              onChange={(e) => onChange({ ...data, transactionReference: e.target.value })}
              placeholder={t('members.register.transactionRefPlaceholder')}
            />
          </FormField>
        )}
      </Card>

      <Flex justify="between">
        <Button variant="outline-white" onClick={onBack} disabled={submitting}>
          {t('members.register.back')}
        </Button>
        <Button
          variant="primary"
          className="flex items-center gap-2"
          onClick={onSubmit}
          loading={submitting}
        >
          {submitting ? t('members.register.processing') : t('members.register.complete')}
        </Button>
      </Flex>
    </Box>
  )
}
