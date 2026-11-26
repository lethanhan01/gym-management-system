import { useTranslation } from 'react-i18next'
import { Page, PageHeader } from '@/components/ui/layout'
import { RegisterConfirmStep } from './RegisterConfirmStep'
import { RegisterInfoStep } from './RegisterInfoStep'
import { RegisterPackageStep } from './RegisterPackageStep'
import { RegisterStepIndicator } from './RegisterStepIndicator'
import { useMemberRegister } from './useMemberRegister'

export default function MemberRegisterPage() {
  const { t } = useTranslation('staff')
  const {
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
  } = useMemberRegister()

  return (
    <Page>
      <PageHeader
        eyebrow={t('members.register.eyebrow')}
        title={t('members.register.title')}
        description={t('members.register.description')}
      />

      <RegisterStepIndicator current={step} />

      {step === 1 && (
        <RegisterInfoStep
          data={memberData}
          onChange={setMemberData}
          onNext={() => setStep(2)}
        />
      )}

      {step === 2 && (
        <RegisterPackageStep
          selected={selectedPackage}
          onSelect={setSelectedPackage}
          onBack={() => setStep(1)}
          onNext={() => setStep(3)}
        />
      )}

      {step === 3 && (
        <RegisterConfirmStep
          member={memberData}
          pkg={selectedPackage!}
          data={paymentData}
          onChange={setPaymentData}
          onBack={() => setStep(2)}
          onSubmit={handleSubmit}
          submitting={submitting}
        />
      )}
    </Page>
  )
}
