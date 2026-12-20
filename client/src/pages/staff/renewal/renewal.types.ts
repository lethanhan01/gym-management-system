export type PaymentMethod = 'cash' | 'bank_card' | 'ewallet'

export type WizardStep =
  | 'select-member'
  | 'review-sub'
  | 'select-package'
  | 'select-trainer'
  | 'payment'
  | 'success'

export type WizardMode = 'renew' | 'new'

export interface RenewalSuccessData {
  endDate: string
  packageName: string
}

export function stepToNumber(step: WizardStep): number {
  if (step === 'select-member') return 1
  if (step === 'review-sub' || step === 'select-package' || step === 'select-trainer') return 2
  return 3
}
