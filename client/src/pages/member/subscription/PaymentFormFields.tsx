import { useTranslation } from 'react-i18next'
import {
  CreditCard,
  Landmark,
  Phone,
  WalletCards,
  Hash,
} from 'lucide-react'
import type { PaymentMethod } from '@/services/payment.service'
import { Checkbox, FormField, Input } from '@/components/ui/forms'
import { VStack } from '@/components/ui/layout'

export interface PaymentFormFieldsProps {
  method: PaymentMethod
  bankName: string
  setBankName: (val: string) => void
  accountNo: string
  setAccountNo: (val: string) => void
  provider: string
  setProvider: (val: string) => void
  phoneNo: string
  setPhoneNo: (val: string) => void
  txRef: string
  setTxRef: (val: string) => void
  saveAccount: boolean
  setSaveAccount: (val: boolean) => void
}

export function PaymentFormFields({
  method,
  bankName,
  setBankName,
  accountNo,
  setAccountNo,
  provider,
  setProvider,
  phoneNo,
  setPhoneNo,
  txRef,
  setTxRef,
  saveAccount,
  setSaveAccount,
}: Readonly<PaymentFormFieldsProps>) {
  const { t } = useTranslation('member')

  return (
    <>
      {method === 'bank_card' && (
        <VStack gap={3}>
          <FormField label={t('subscription.checkout.fieldBankName')}>
            <Input
              aria-label={t('subscription.checkout.fieldBankName')}
              placeholder="Vietcombank, BIDV..."
              value={bankName}
              onChange={(e) => setBankName(e.target.value)}
              leftIcon={<Landmark size={15} />}
            />
          </FormField>
          <FormField label={t('subscription.checkout.fieldAccountNo')}>
            <Input
              aria-label={t('subscription.checkout.fieldAccountNo')}
              placeholder="1234567890"
              value={accountNo}
              onChange={(e) => setAccountNo(e.target.value)}
              leftIcon={<CreditCard size={15} />}
            />
          </FormField>
          <FormField label={t('subscription.checkout.fieldTxRef')}>
            <Input
              aria-label={t('subscription.checkout.fieldTxRef')}
              placeholder="REF-..."
              value={txRef}
              onChange={(e) => setTxRef(e.target.value)}
              leftIcon={<Hash size={15} />}
            />
          </FormField>
        </VStack>
      )}

      {method === 'ewallet' && (
        <VStack gap={3}>
          <FormField label={t('subscription.checkout.fieldWallet')}>
            <Input
              aria-label={t('subscription.checkout.fieldWallet')}
              placeholder="MoMo, ZaloPay, VNPay..."
              value={provider}
              onChange={(e) => setProvider(e.target.value)}
              leftIcon={<WalletCards size={15} />}
            />
          </FormField>
          <FormField label={t('subscription.checkout.fieldPhone')}>
            <Input
              aria-label={t('subscription.checkout.fieldPhone')}
              placeholder="0912 345 678"
              value={phoneNo}
              onChange={(e) => setPhoneNo(e.target.value)}
              leftIcon={<Phone size={15} />}
            />
          </FormField>
          <FormField label={t('subscription.checkout.fieldTxRef')}>
            <Input
              aria-label={t('subscription.checkout.fieldTxRef')}
              placeholder="REF-..."
              value={txRef}
              onChange={(e) => setTxRef(e.target.value)}
              leftIcon={<Hash size={15} />}
            />
          </FormField>
        </VStack>
      )}

      {method !== 'cash' && (
        <Checkbox
          checked={saveAccount}
          onChange={(e) => setSaveAccount(e.target.checked)}
          label={t('subscription.checkout.checkboxSave')}
        />
      )}
    </>
  )
}
