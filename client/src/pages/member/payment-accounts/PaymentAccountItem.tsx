import { Star, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/actions'
import { Badge, Card } from '@/components/ui/data-display'
import { Box, HStack } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'
import { type PaymentAccount } from '@/services/paymentAccount.service'
import {
  getPaymentMethodLabel,
  maskPaymentAccountRef,
} from '@/components/payment/payment-method-data'
import { PaymentMethodIcon } from '@/components/payment/payment-methods'
import { cn } from '@/utils/cn'

interface PaymentAccountItemProps {
  account: PaymentAccount
  onSetDefault: (accountId: number) => void
  onDelete: (accountId: number) => void
}

export function PaymentAccountItem({
  account,
  onSetDefault,
  onDelete,
}: PaymentAccountItemProps) {
  const { t } = useTranslation('member')

  return (
    <Card
      as="article"
      variant="compact"
      className={cn(
        'px-5 py-4 flex items-center gap-4 transition-colors',
        account.isDefault && 'border-status-success-border'
      )}
    >
      <Box className="text-action-accent shrink-0">
        <PaymentMethodIcon method={account.type} />
      </Box>
      <Box className="flex-1 min-w-0">
        <HStack gap={2}>
          <Text size="sm" weight="medium" tone="default">
            {account.label || account.provider || getPaymentMethodLabel(account.type)}
          </Text>
          {account.isDefault ? (
            <Badge
              tone="success"
              size="xs"
              leftIcon={<Star size={9} fill="currentColor" />}
            >
              {t('paymentAccounts.defaultBadge')}
            </Badge>
          ) : null}
        </HStack>
        <Text size="xs" tone="muted" className="mt-0.5">
          {getPaymentMethodLabel(account.type)}
          {account.provider && account.provider !== account.label ? ` · ${account.provider}` : ''}
          {account.accountRef ? ` · ${maskPaymentAccountRef(account.accountRef)}` : ''}
        </Text>
      </Box>

      {!account.isDefault ? (
        <Button
          variant="icon"
          onClick={() => onSetDefault(account.accountId)}
          title={t('paymentAccounts.buttonSetDefault')}
          aria-label={t('paymentAccounts.buttonSetDefault')}
          className="text-fg-disabled hover:text-status-warning-fg"
        >
          <Star size={15} />
        </Button>
      ) : null}

      <Button
        variant="icon"
        onClick={() => onDelete(account.accountId)}
        title={t('paymentAccounts.buttonDelete')}
        aria-label={t('paymentAccounts.buttonDelete')}
        className="text-fg-disabled hover:text-status-danger-fg"
      >
        <Trash2 size={15} />
      </Button>
    </Card>
  )
}
