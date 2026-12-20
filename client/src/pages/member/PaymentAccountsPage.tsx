import { useTranslation } from 'react-i18next'
import { Alert } from '@/components/ui/feedback'
import { Box, Grid, Page, PageEmptyState, PageHeader, PageSkeleton, VStack } from '@/components/ui/layout'
import { usePaymentAccounts } from './payment-accounts/usePaymentAccounts'
import { PaymentAccountItem } from './payment-accounts/PaymentAccountItem'
import { PaymentAccountForm } from './payment-accounts/PaymentAccountForm'

export default function PaymentAccountsPage() {
  const { t } = useTranslation(['member', 'common'])
  const {
    accounts,
    isLoading,
    createAccount,
    deleteAccount,
    setDefaultAccount,
    isSaving,
  } = usePaymentAccounts()

  function renderAccountsList() {
    if (isLoading) {
      return <PageSkeleton rows={3} />
    }
    if (accounts.length === 0) {
      return (
        <PageEmptyState
          title={t('paymentAccounts.emptyTitle')}
          description={t('paymentAccounts.emptyDescription')}
        />
      )
    }
    return (
      <VStack gap={3}>
        {accounts.map((acc) => (
          <PaymentAccountItem
            key={acc.accountId}
            account={acc}
            onSetDefault={(id) => {
              void setDefaultAccount(id)
            }}
            onDelete={(id) => {
              void deleteAccount(id)
            }}
          />
        ))}
      </VStack>
    )
  }

  return (
    <Page>
      <PageHeader
        eyebrow={t('paymentAccounts.eyebrow')}
        title={t('paymentAccounts.title')}
        description={t('paymentAccounts.description')}
      />

      <Alert
        tone="warning"
        title={t('common:paymentDemo.title')}
        description={t('common:paymentDemo.description')}
        className="mb-6"
      />

      <Grid as="main" cols={1} gap={5} className="xl:grid-cols-2">
        {/* ── LEFT: accounts list ── */}
        <Box as="section" aria-label={t('paymentAccounts.title')}>
          {renderAccountsList()}
        </Box>

        {/* ── RIGHT: quick add card ── */}
        <Box as="aside" aria-label={t('paymentAccounts.formTitle')} className="xl:self-start">
          <PaymentAccountForm
            onSave={async (payload) => {
              await createAccount(payload)
            }}
            isSaving={isSaving}
          />
        </Box>
      </Grid>
    </Page>
  )
}
