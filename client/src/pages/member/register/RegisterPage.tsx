import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { User, Phone, Mail, Lock, MapPin, Gift } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { DatePickerInput, Form, Label } from '@/components/ui/forms'
import { Box, VStack } from '@/components/ui/layout'
import { Heading, Text } from '@/components/ui/typography'
import { authService } from '@/services/auth.service'
import { toDateInput } from '@/utils/date'
import {
  AuthShell,
  BtnPrimary,
  BtnOutlineWhite,
  TextLink,
  Field,
  PasswordField,
  ErrorMsg,
  Divider,
} from '@/pages/auth/_authui'

export default function RegisterPage() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [dob, setDob] = useState('')
  const [address, setAddress] = useState('')
  const [referralCode, setReferralCode] = useState('')
  const [pass, setPass] = useState('')
  const [confirm, setConfirm] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const { t } = useTranslation('auth')
  const { t: tVal } = useTranslation('validation')
  const { t: tCommon } = useTranslation('common')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (pass !== confirm) {
      setError(tVal('password.mismatch'))
      return
    }
    if (pass.length < 8) {
      setError(tVal('password.minLength'))
      return
    }
    if (!dob) {
      setError(tVal('dob.required'))
      return
    }
    const normalizedPhone = phone.replace(/[.\s()-]/g, '')
    if (!/^(?:0\d{9}|\+84\d{9})$/.test(normalizedPhone)) {
      setError(tVal('phone.invalid'))
      return
    }
    const birth = new Date(`${dob}T00:00:00`)
    const today = new Date()
    let age = today.getFullYear() - birth.getFullYear()
    if (today.getMonth() < birth.getMonth() || (today.getMonth() === birth.getMonth() && today.getDate() < birth.getDate())) age--
    if (Number.isNaN(birth.getTime()) || age < 14 || age > 120) {
      setError(tVal('dob.required'))
      return
    }
    setError('')
    setLoading(true)
    try {
      const normalizedReferral = referralCode.trim().toUpperCase()
      if (normalizedReferral) {
        await authService.register(
          name.trim(),
          phone,
          email.trim(),
          pass,
          dob,
          address.trim() || undefined,
          normalizedReferral
        )
      } else {
        await authService.register(
          name.trim(),
          phone,
          email.trim(),
          pass,
          dob,
          address.trim() || undefined
        )
      }
      navigate('/member/verify-email', { state: { email: email.trim().toLowerCase() } })
    } catch (err) {
      const e = err as { response?: { status?: number; data?: { message?: string } } }
      const status = e?.response?.status
      if (status === 409) {
        setError(tVal('email.alreadyRegistered'))
      } else if (status === 429) {
        setError(tVal('email.rateLimit'))
      } else if (!e?.response) {
        setError(tCommon('error.network'))
      } else {
        setError(e?.response?.data?.message || tVal('registration.failed'))
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell maxWidth={480}>
      <Form onSubmit={handleSubmit} noValidate aria-label={t('register.title', 'Đăng ký tài khoản hội viên')} className="flex flex-col gap-4">
        <Box className="text-center mb-1">
          <Heading as="h1" size="lg" className="text-xl md:text-2xl leading-tight mb-1.5">
            {t('register.title')}
          </Heading>
          <Text size="sm" tone="muted" className="leading-relaxed">
            {t('register.subtitle')}
          </Text>
        </Box>

        <Field
          label={t('register.fullName')}
          name="name"
          autoComplete="name"
          placeholder={t('register.fullNamePlaceholder')}
          value={name}
          onChange={setName}
          icon={User}
        />
        <Field
          label={t('register.email')}
          type="email"
          name="email"
          autoComplete="email"
          placeholder={t('register.emailPlaceholder')}
          value={email}
          onChange={setEmail}
          icon={Mail}
        />
        <Field
          label={t('register.phone')}
          type="tel"
          name="tel"
          autoComplete="tel"
          placeholder={t('register.phonePlaceholder')}
          value={phone}
          onChange={setPhone}
          icon={Phone}
        />
        <VStack gap={1} className="gap-1.5">
          <Label className="text-xs md:text-sm font-medium text-fg-secondary">
            {t('register.dob')}
          </Label>
          <DatePickerInput
            value={dob}
            onChange={setDob}
            aria-label={t('register.dob')}
            max={toDateInput(new Date())}
            fromYear={1920}
            toYear={new Date().getFullYear()}
            defaultMonth={new Date(2000, 0, 1)}
          />
        </VStack>
        <Field
          label={t('register.address')}
          name="street-address"
          autoComplete="street-address"
          placeholder={t('register.addressPlaceholder')}
          value={address}
          onChange={setAddress}
          icon={MapPin}
        />
        <VStack gap={1}>
          <Field
            label={t('register.referralCode')}
            name="referral-code"
            placeholder={t('register.referralCodePlaceholder')}
            value={referralCode}
            onChange={(val) => setReferralCode(val.toUpperCase())}
            icon={Gift}
          />
          <Text size="xs" tone="dim">
            {t('register.referralCodeHint')}
          </Text>
        </VStack>
        <PasswordField
          label={t('register.password')}
          placeholder={t('register.passwordHint')}
          value={pass}
          onChange={setPass}
          icon={Lock}
          name="new-password"
          autoComplete="new-password"
        />
        <PasswordField
          label={t('register.confirmPassword')}
          value={confirm}
          onChange={setConfirm}
          icon={Lock}
          name="confirm-password"
          autoComplete="new-password"
        />

        {error && <ErrorMsg message={error} />}

        <BtnPrimary type="submit" disabled={loading}>
          {loading ? t('register.submitting') : t('register.submit')}
        </BtnPrimary>

        <Text size="xs" tone="dim" className="text-center leading-relaxed">
          {t('register.terms')} <TextLink>{t('register.termsLink')}</TextLink> {t('register.and')}{' '}
          <TextLink>{t('register.privacyLink')}</TextLink>.
        </Text>

        <Divider label={t('register.hasAccount')} />

        <BtnOutlineWhite onClick={() => navigate('/login')}>{t('register.loginBtn')}</BtnOutlineWhite>
      </Form>
    </AuthShell>
  )
}
