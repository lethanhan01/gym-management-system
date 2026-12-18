import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import type { TFunction } from 'i18next'
import { getApiError } from '@/lib/api-error'
import { toast } from '@/lib/toast'
import { memberService } from '@/services/member.service'
import type { Package } from '@/types/package'

export type PaymentMethod = 'cash' | 'bank_card' | 'ewallet'

export interface MemberFormData {
  fullName: string
  email: string
  phone: string
  dateOfBirth: string
  address: string
  referralCode: string
  password: string
  confirmPassword: string
}

export interface PaymentFormData {
  paymentMethod: PaymentMethod
  transactionReference: string
  promoCode?: string | null
  isFree?: boolean
}

export function validateMemberForm(data: MemberFormData, t: TFunction<'staff'>): string | null {
  if (data.password.length < 8) {
    return t('members.register.passwordMinLength')
  }
  if (data.password !== data.confirmPassword) {
    return t('members.register.passwordMismatch')
  }
  const phone = data.phone.replace(/[.\s()-]/g, '')
  if (!/^(?:0\d{9}|\+84\d{9})$/.test(phone)) {
    return t('members.register.invalidPhone')
  }
  const birth = new Date(`${data.dateOfBirth}T00:00:00`)
  const today = new Date()
  let age = today.getFullYear() - birth.getFullYear()
  if (
    today.getMonth() < birth.getMonth() ||
    (today.getMonth() === birth.getMonth() && today.getDate() < birth.getDate())
  ) {
    age--
  }
  if (!data.dateOfBirth || Number.isNaN(birth.getTime()) || age < 14 || age > 120) {
    return t('members.register.invalidAge')
  }
  return null
}

export function useMemberRegister() {
  const { t } = useTranslation('staff')
  const navigate = useNavigate()
  const [step, setStep] = useState<1 | 2 | 3>(1)

  const [memberData, setMemberData] = useState<MemberFormData>({
    fullName: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    address: '',
    referralCode: '',
    password: '',
    confirmPassword: '',
  })

  const [selectedPackage, setSelectedPackage] = useState<Package | null>(null)

  const [paymentData, setPaymentData] = useState<PaymentFormData>({
    paymentMethod: 'cash',
    transactionReference: '',
  })

  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit() {
    if (!selectedPackage) return
    setSubmitting(true)
    try {
      await memberService.createMember({
        fullName: memberData.fullName,
        email: memberData.email,
        phone: memberData.phone || undefined,
        dateOfBirth: memberData.dateOfBirth,
        address: memberData.address || undefined,
        password: memberData.password,
        packageId: Number(selectedPackage.packageId),
        paymentMethod: paymentData.isFree ? 'cash' : paymentData.paymentMethod,
        transactionReference: paymentData.isFree
          ? undefined
          : paymentData.transactionReference || undefined,
        referralCode: memberData.referralCode.trim().toUpperCase() || undefined,
        promoCode: paymentData.promoCode || undefined,
      })
      toast.success(t('members.register.success', { defaultValue: 'Đăng ký hội viên thành công' }))
      navigate('/staff/members', { state: { registeredMember: memberData.fullName } })
    } catch (err) {
      toast.error(getApiError(err, t('members.register.submitFailed')), {
        action: {
          label: t('members.register.retry', { defaultValue: 'Thử lại' }),
          onClick: handleSubmit,
        },
      })
      setSubmitting(false)
    }
  }

  return {
    step,
    setStep,
    memberData,
    setMemberData,
    selectedPackage,
    setSelectedPackage,
    paymentData,
    setPaymentData,
    submitting,
    handleSubmit,
  }
}
