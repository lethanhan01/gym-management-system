import { type FormEvent, useState } from 'react'
import { ChevronRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { todayInput } from '@/utils/date'
import { Button } from '@/components/ui/actions'
import { Card } from '@/components/ui/data-display'
import { DatePickerInput, Form, FormField, Input } from '@/components/ui/forms'
import { Flex, Grid, PageErrorState } from '@/components/ui/layout'
import { type MemberFormData, validateMemberForm } from './useMemberRegister'

export function RegisterInfoStep({
  data,
  onChange,
  onNext,
}: Readonly<{
  data: MemberFormData
  onChange: (d: MemberFormData) => void
  onNext: () => void
}>) {
  const { t } = useTranslation('staff')
  const { t: tCommon } = useTranslation('common')
  const [error, setError] = useState<string | null>(null)

  function set(field: keyof MemberFormData, value: string) {
    onChange({ ...data, [field]: value })
  }

  function handleNext(e: FormEvent) {
    e.preventDefault()
    const validationError = validateMemberForm(data, t)
    if (validationError) {
      setError(validationError)
      return
    }
    setError(null)
    onNext()
  }

  return (
    <Form onSubmit={handleNext} className="space-y-4">
      {error && <PageErrorState message={error} />}

      <Card variant="compact" className="space-y-4 p-6">
        <Grid cols={1} mdCols={2} gap={4}>
          <FormField label={t('members.register.fullName')} htmlFor="member-register-full-name" required>
            <Input
              id="member-register-full-name"
              value={data.fullName}
              onChange={(e) => set('fullName', e.target.value)}
              placeholder={t('members.register.fullNamePlaceholder')}
              required
            />
          </FormField>

          <FormField label={t('members.register.email')} htmlFor="member-register-email" required>
            <Input
              id="member-register-email"
              type="email"
              value={data.email}
              onChange={(e) => set('email', e.target.value)}
              placeholder="email@example.com"
              required
            />
          </FormField>

          <FormField label={t('members.register.phone')} htmlFor="member-register-phone" required>
            <Input
              id="member-register-phone"
              type="tel"
              value={data.phone}
              onChange={(e) => set('phone', e.target.value)}
              placeholder="0901 234 567"
              required
            />
          </FormField>

          <FormField label={t('members.register.dateOfBirth')} required>
            <DatePickerInput
              value={data.dateOfBirth}
              onChange={(v) => set('dateOfBirth', v)}
              max={todayInput()}
              required
              aria-label={t('members.register.dateOfBirth')}
            />
          </FormField>

          <FormField label={t('members.register.address')} htmlFor="member-register-address" className="col-span-full">
            <Input
              id="member-register-address"
              value={data.address}
              onChange={(e) => set('address', e.target.value)}
              placeholder={t('members.register.addressPlaceholder')}
            />
          </FormField>

          <FormField
            label={tCommon('promotions.checkout.referralCodeLabel')}
            hint={tCommon('promotions.checkout.referralCodeHint')}
            htmlFor="member-register-referral-code"
            className="col-span-full"
          >
            <Input
              id="member-register-referral-code"
              value={data.referralCode}
              onChange={(e) => set('referralCode', e.target.value.toUpperCase())}
              placeholder={tCommon('promotions.checkout.referralCodePlaceholder')}
              className="font-mono uppercase"
            />
          </FormField>

          <FormField label={t('members.register.password')} htmlFor="member-register-password" required>
            <Input
              id="member-register-password"
              type="password"
              showPasswordToggle
              value={data.password}
              onChange={(e) => set('password', e.target.value)}
              placeholder={t('members.register.passwordPlaceholder')}
              minLength={8}
              required
            />
          </FormField>

          <FormField label={t('members.register.confirmPassword')} htmlFor="member-register-confirm-password" required>
            <Input
              id="member-register-confirm-password"
              type="password"
              showPasswordToggle
              value={data.confirmPassword}
              onChange={(e) => set('confirmPassword', e.target.value)}
              placeholder={t('members.register.confirmPasswordPlaceholder')}
              required
            />
          </FormField>
        </Grid>
      </Card>

      <Flex justify="end">
        <Button type="submit" variant="primary" className="flex items-center gap-2">
          {t('members.register.next')} <ChevronRight size={16} />
        </Button>
      </Flex>
    </Form>
  )
}
