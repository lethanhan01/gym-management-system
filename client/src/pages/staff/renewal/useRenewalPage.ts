import { useState } from 'react'
import type { TrainerStudentSummary } from '@/types/member'
import type { Package } from '@/types/package'
import type { Subscription } from '@/types/subscription'
import type { Trainer } from '@/types/trainer'
import type { RenewalSuccessData, WizardMode, WizardStep } from './renewal.types'

export function useRenewalPage() {
  const [step, setStep] = useState<WizardStep>('select-member')
  const [mode, setMode] = useState<WizardMode | null>(null)
  const [selectedMember, setSelectedMember] = useState<TrainerStudentSummary | null>(null)
  const [subscription, setSubscription] = useState<Subscription | null>(null)
  const [selectedPackage, setSelectedPackage] = useState<Package | null>(null)
  const [selectedTrainer, setSelectedTrainer] = useState<Trainer | null>(null)
  const [successData, setSuccessData] = useState<RenewalSuccessData | null>(null)

  function handleSelectMember(m: TrainerStudentSummary) {
    setSelectedMember(m)
    setStep('review-sub')
  }

  function handleProceedToPayment(sub: Subscription) {
    setMode('renew')
    setSubscription(sub)
    setStep('payment')
  }

  function handleProceedNew() {
    setMode('new')
    setStep('select-package')
  }

  function handleSelectPackage(pkg: Package) {
    setSelectedPackage(pkg)
    if (pkg.includesPt) {
      setStep('select-trainer')
    } else {
      setStep('payment')
    }
  }

  function handleSelectTrainer(trainer: Trainer) {
    setSelectedTrainer(trainer)
    setStep('payment')
  }

  function handleSuccess(endDate: string, packageName: string) {
    setSuccessData({ endDate, packageName })
    setStep('success')
  }

  function handlePaymentBack() {
    if (mode === 'renew') setStep('review-sub')
    else if (selectedPackage?.includesPt) setStep('select-trainer')
    else setStep('select-package')
  }

  function reset() {
    setStep('select-member')
    setMode(null)
    setSelectedMember(null)
    setSubscription(null)
    setSelectedPackage(null)
    setSelectedTrainer(null)
    setSuccessData(null)
  }

  return {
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
  }
}
