import { useTranslation } from 'react-i18next'
import { Trash2 } from 'lucide-react'
import type { PaymentAccount } from '@/services/paymentAccount.service'
import {
  getPaymentMethodLabel,
  maskPaymentAccountRef,
} from '@/components/payment/payment-method-data'
import { PaymentMethodIcon } from '@/components/payment/payment-methods'
import { Button } from '@/components/ui/actions'
import { Badge, Card } from '@/components/ui/data-display'
import { Box, HStack, PageEmptyState, PageSkeleton, VStack } from '@/components/ui/layout'
import { Heading, Text } from '@/components/ui/typography'

export interface SavedAccountsAsideProps {
  accountsLoading: boolean
  accounts: PaymentAccount[]
  onSelectAccount: (acc: PaymentAccount) => void
  onDeleteAccount: (accountId: number) => void
}

export function SavedAccountsAside({
  accountsLoading,
  accounts,
  onSelectAccount,
  onDeleteAccount,
}: Readonly<SavedAccountsAsideProps>) {
  const { t } = useTranslation('member')

  return (
    <Card as="aside" variant="compact" className="p-6 flex flex-col gap-3">
      <Heading as="h3" size="sm">
        {t('subscription.checkout.savedAccountsTitle')}
      </Heading>
      <Text size="xs" tone="muted" className="mb-1">
        {t('subscription.checkout.savedAccountsHint')}
      </Text>

      {accountsLoading ? (
        <PageSkeleton rows={2} />
      ) : accounts.length === 0 ? (
        <PageEmptyState
          title={t('subscription.checkout.noSavedAccounts')}
          description={t('subscription.checkout.noSavedAccountsHint')}
        />
      ) : (
        <VStack gap={2}>
          {accounts.map((acc) => (
            <HStack
              key={acc.accountId}
              align="center"
              gap={3}
              className="rounded-xl border border-border-default bg-surface-card px-3.5 py-3"
            >
              <Button
                variant="plain"
                size="compact"
                type="button"
                onClick={() => onSelectAccount(acc)}
                aria-label={`Điền thông tin từ tài khoản ${acc.label || acc.provider || getPaymentMethodLabel(acc.type)}`}
                className="flex flex-1 items-center gap-2.5 text-left"
              >
                <Box className="text-action-accent shrink-0">
                  <PaymentMethodIcon method={acc.type} size={15} />
                </Box>
                <VStack gap={0} className="flex-1 min-w-0">
                  <HStack align="center" gap={2}>
                    <Text as="span" size="sm" weight="medium">
                      {acc.label || acc.provider || getPaymentMethodLabel(acc.type)}
                    </Text>
                    {acc.isDefault && (
                      <Badge tone="success" size="xs">
                        {t('subscription.checkout.defaultBadge')}
                      </Badge>
                    )}
                  </HStack>
                  {acc.accountRef && (
                    <Text size="xs" tone="muted" className="text-[11px] mt-px">
                      {maskPaymentAccountRef(acc.accountRef)}
                    </Text>
                  )}
                </VStack>
              </Button>
              <Button
                variant="icon"
                size="sm"
                onClick={() => onDeleteAccount(acc.accountId)}
                className="text-fg-muted hover:text-status-danger-fg shrink-0 p-1"
                title={t('subscription.checkout.buttonDeleteAccount')}
                aria-label={t('subscription.checkout.buttonDeleteAccount')}
              >
                <Trash2 size={14} />
              </Button>
            </HStack>
          ))}
        </VStack>
      )}
    </Card>
  )
}
