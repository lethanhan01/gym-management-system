import { useTranslation } from 'react-i18next'
import { Clock, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/actions'
import { Badge, Card } from '@/components/ui/data-display'
import { HStack, VStack } from '@/components/ui/layout'
import { Heading, Text } from '@/components/ui/typography'
import type { Payment } from '@/services/payment.service'
import { getPaymentMethodLabel } from '@/components/payment/payment-method-data'
import { formatVnd } from '@/utils/currency'
import { formatDate } from '@/utils/date'

export interface ActiveSubPaymentPreviewProps {
  payments: Payment[]
  onNavigateHistory: () => void
}

export function ActiveSubPaymentPreview({
  payments,
  onNavigateHistory,
}: ActiveSubPaymentPreviewProps) {
  const { t } = useTranslation('member')

  return (
    <Card variant="compact">
      <HStack align="center" justify="between" className="mb-4">
        <Heading as="h3" size="sm" className="font-bold text-fg-primary">
          {t('subscription.current.paymentHistoryTitle')}
        </Heading>
        <Button
          onClick={onNavigateHistory}
          variant="text-accent"
          size="compact"
        >
          <Text as="span">{t('subscription.current.buttonViewAll')}</Text>
          <ChevronRight size={14} />
        </Button>
      </HStack>

      {payments.length === 0 ? (
        <Text size="sm" tone="muted" className="py-4 text-center">
          {t('subscription.current.noTransactions')}
        </Text>
      ) : (
        <VStack gap={3}>
          {payments.map((p) => (
            <HStack key={p.paymentId} align="center" justify="between">
              <HStack align="center" gap={3}>
                <Clock size={14} className="text-fg-secondary shrink-0" />
                <VStack gap={0}>
                  <Text size="sm" className="text-fg-primary">{formatDate(p.paidAt)}</Text>
                  <Text size="xs" tone="muted">
                    {getPaymentMethodLabel(p.method, true)}
                  </Text>
                </VStack>
              </HStack>
              <HStack align="center" gap={3}>
                <Text size="sm" weight="semibold" tone="accent">
                  {formatVnd(p.amount)}
                </Text>
                <Badge tone={p.status === 'success' ? 'success' : 'danger'}>
                  {p.status === 'success'
                    ? t('subscription.current.paymentSuccess')
                    : t('subscription.current.paymentFailed')}
                </Badge>
              </HStack>
            </HStack>
          ))}
        </VStack>
      )}
    </Card>
  )
}
