import { useTranslation } from 'react-i18next'
import { Page, PageHeader } from '@/components/ui/layout'
import { RenewalMemberLookup } from './RenewalMemberLookup'
import { RenewalPackageStep } from './RenewalPackageStep'
import { RenewalPaymentStep } from './RenewalPaymentStep'
import { RenewalReviewStep } from './RenewalReviewStep'
import { RenewalStepper } from './RenewalStepper'
import { RenewalSuccessView } from './RenewalSuccessView'
import { RenewalTrainerStep } from './RenewalTrainerStep'
import { useRenewalPage } from './useRenewalPage'

export default function RenewalPage() {
  const { t } = useTranslation('staff')
  const {
    step,
    setStep,
    mode,
    selectedMember,
    subscription,
    selectedPackage,
    selectedTrainer,
    successData,
    handleSelectMember,
    handleProceedToPayment,
    handleProceedNew,
    handleSelectPackage,
    handleSelectTrainer,
    handleSuccess,
    handlePaymentBack,
    reset,
  } = useRenewalPage()

  return (
    <Page>
      <PageHeader
        eyebrow={t('renewal.eyebrow')}
        title={t('renewal.title')}
        description={t('renewal.description')}
      />

      {step !== 'success' && <RenewalStepper step={step} mode={mode} />}

      {step === 'select-member' && <RenewalMemberLookup onSelect={handleSelectMember} />}

      {step === 'review-sub' && selectedMember && (
        <RenewalReviewStep
          key={selectedMember.memberId}
          member={selectedMember}
          onBack={() => setStep('select-member')}
          onProceed={handleProceedToPayment}
          onProceedNew={handleProceedNew}
        />
      )}

      {step === 'select-package' && selectedMember && (
        <RenewalPackageStep
          member={selectedMember}
          onBack={() => setStep('review-sub')}
          onSelect={handleSelectPackage}
        />
      )}

      {step === 'select-trainer' && selectedMember && selectedPackage && (
        <RenewalTrainerStep
          member={selectedMember}
          selectedPackage={selectedPackage}
          onBack={() => setStep('select-package')}
          onSelect={handleSelectTrainer}
        />
      )}

      {step === 'payment' && selectedMember && mode && (
        <RenewalPaymentStep
          mode={mode}
          member={selectedMember}
          subscription={subscription}
          selectedPackage={selectedPackage}
          selectedTrainer={selectedTrainer}
          onBack={handlePaymentBack}
          onSuccess={handleSuccess}
        />
      )}

      {step === 'success' && selectedMember && successData && mode && (
        <RenewalSuccessView
          mode={mode}
          memberName={selectedMember.fullName}
          packageName={successData.packageName}
          newEndDate={successData.endDate}
          onReset={reset}
        />
      )}
    </Page>
  )
}
