import { ArrowLeft } from 'lucide-react'
import { formatVnd } from '@/utils/currency'
import {
  getPaymentMethodOptions,
  type PaymentMethodOption,
} from '@/components/payment/payment-method-data'
import { Button } from '@/components/ui/actions'
import { Card } from '@/components/ui/data-display'
import { Alert } from '@/components/ui/feedback'
import { Box, Grid, Page, PageHeader, VStack } from '@/components/ui/layout'
import { Heading, Text } from '@/components/ui/typography'
import { SavedAccountsAside } from './SavedAccountsAside'
import { PaymentFormFields } from './PaymentFormFields'
import { useSubscriptionCheckout } from './useSubscriptionCheckout'
import { PromotionCheckoutBox } from '@/components/payment/PromotionCheckoutBox'

function MethodBtn({
  opt,
  selected,
  onClick,
}: Readonly<{
  opt: PaymentMethodOption
  selected: boolean
  onClick: () => void
}>) {
  return (
    <Button
      variant="plain"
      size="compact"
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onClick}
      className={`flex w-full items-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-medium transition-all ${
        selected
          ? 'border-action-primary bg-action-primary/10 text-action-primary ring-1 ring-action-primary'
          : 'border-line-default bg-transparent text-fg-secondary hover:text-fg-primary hover:border-line-hover'
      }`}
    >
      <opt.Icon size={18} />
      {opt.label}
    </Button>
  )
}

export default function SubscriptionCheckoutPage({ mode }: Readonly<{ mode: 'buy' | 'renew' }>) {
  const {
    t,
    state,
    navigate,
    method,
    setMethod,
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
    submitting,
    accounts,
    accountsLoading,
    memberId,
    promoState,
    handlePromoChange,
    fillFromAccount,
    handleDeleteAccount,
    handleConfirm,
  } = useSubscriptionCheckout(mode)

  if (!state) return null

  const startDate = new Date()
  const endDate = new Date(startDate.getTime() + (Number(state.durationDays) - 1) * 86400000)
  const fmtDate = (d: Date) =>
    d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })

  return (
    <Page>
      <PageHeader
        eyebrow="Thanh toán"
        title={mode === 'renew' ? t('subscription.checkout.titleRenew') : t('subscription.checkout.title')}
        actions={
          <Button
            variant="outline-white"
            size="sm"
            onClick={() => navigate(-1)}
            leftIcon={<ArrowLeft size={14} />}
          >
            {t('subscription.checkout.backLink')}
          </Button>
        }
      />

      {/* Demo payment notice */}
      <Alert
        tone="warning"
        title={t('common:paymentDemo.title')}
        description={t('common:paymentDemo.description')}
        className="mb-6"
      />

      {/* Order summary bar */}
      <Card as="section" variant="compact" className="px-5 py-4 mb-6 flex items-center justify-between">
        <Box>
          <Text as="p" size="xs" tone="muted" className="mb-0.5">
            {mode === 'renew' ? t('subscription.checkout.orderRenew') : t('subscription.checkout.orderBuy')}
          </Text>
          <Text as="p" size="lg" weight="bold" className="font-heading">
            {state.packageName}
          </Text>
          <Text as="p" size="xs" tone="muted" className="mt-0.5">
            {t('subscription.checkout.orderDays', { count: state.durationDays })} &nbsp;·&nbsp; {t('subscription.checkout.orderDateRange', { startDate: fmtDate(startDate), endDate: fmtDate(endDate) })}
          </Text>
        </Box>
        <Box className="text-right">
          {promoState.preview && promoState.preview.discountAmount > 0 ? (
            <Text as="p" size="xs" tone="muted" className="line-through">
              {formatVnd(state.price)}
            </Text>
          ) : null}
          <Text as="p" size="xl" weight="bold" className="text-2xl font-heading text-action-primary">
            {formatVnd(promoState.preview ? promoState.preview.finalAmount : state.price)}
          </Text>
        </Box>
      </Card>

      <Box as="main" className="space-y-6">
        <PromotionCheckoutBox
          packageId={state.packageId}
          basePrice={state.price}
          context={mode}
          memberId={memberId}
          onPreviewChange={handlePromoChange}
        />

        <Grid cols={1} gap={6} className="md:grid-cols-2">
          {/* Card left: payment info */}
          <Card as="article" variant="compact" className="p-6 flex flex-col gap-4">
            <Heading as="h3" size="sm">
              {t('subscription.checkout.paymentInfoTitle')}
            </Heading>

            {!promoState.isFree ? (
              <>
                <VStack gap={2}>
                  {getPaymentMethodOptions().map((opt) => (
                    <MethodBtn
                      key={opt.value}
                      opt={opt}
                      selected={method === opt.value}
                      onClick={() => setMethod(opt.value)}
                    />
                  ))}
                </VStack>

                <PaymentFormFields
                  method={method}
                  bankName={bankName}
                  setBankName={setBankName}
                  accountNo={accountNo}
                  setAccountNo={setAccountNo}
                  provider={provider}
                  setProvider={setProvider}
                  phoneNo={phoneNo}
                  setPhoneNo={setPhoneNo}
                  txRef={txRef}
                  setTxRef={setTxRef}
                  saveAccount={saveAccount}
                  setSaveAccount={setSaveAccount}
                />
              </>
            ) : null}

            <Button
              variant="primary"
              fullWidth
              onClick={handleConfirm}
              disabled={submitting}
              loading={submitting}
              className="mt-auto"
            >
              {mode === 'renew'
                ? t('subscription.checkout.buttonConfirmRenew')
                : t('subscription.checkout.buttonConfirmPay')}
            </Button>
          </Card>

          {/* Card right: saved accounts */}
          {!promoState.isFree ? (
            <SavedAccountsAside
              accountsLoading={accountsLoading}
              accounts={accounts}
              onSelectAccount={fillFromAccount}
              onDeleteAccount={handleDeleteAccount}
            />
          ) : null}
        </Grid>
      </Box>
    </Page>
  )
}
