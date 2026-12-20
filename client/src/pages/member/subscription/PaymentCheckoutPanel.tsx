import { useTranslation } from 'react-i18next'
import { ChevronDown, UserCheck, UserX } from 'lucide-react'
import type { Package } from '@/types/package'
import type { PaymentMethod } from '@/types/payment'
import { Button } from '@/components/ui/actions'
import { Badge, Card } from '@/components/ui/data-display'
import { Alert } from '@/components/ui/feedback'
import { Box, Grid, HStack } from '@/components/ui/layout'
import { Heading, Text } from '@/components/ui/typography'
import { getPaymentMethodOptions } from '@/components/payment/payment-method-data'
import {
  PromotionCheckoutBox,
  type PromotionCheckoutState,
} from '@/components/payment/PromotionCheckoutBox'
import { formatVnd } from '@/utils/currency'

interface PaymentCheckoutPanelProps {
  selected: Package | null
  showPanel: boolean
  method: PaymentMethod
  paying: boolean
  error: string | null
  memberId?: string
  promoState?: PromotionCheckoutState
  onPromoChange?: (state: PromotionCheckoutState) => void
  onClosePanel: () => void
  onMethodChange: (method: PaymentMethod) => void
  onPay: () => void
}

export function PaymentCheckoutPanel({
  selected,
  showPanel,
  method,
  paying,
  error,
  memberId,
  promoState,
  onPromoChange,
  onClosePanel,
  onMethodChange,
  onPay,
}: PaymentCheckoutPanelProps) {
  const { t } = useTranslation('member')

  if (!selected) return null

  const finalPrice = promoState?.preview ? promoState.preview.finalAmount : Number(selected.price)
  const isFree = promoState?.isFree ?? false

  return (
    <Box as="aside" className={`mt-8 transition-all ${showPanel ? 'block' : 'hidden'}`}>
      <Card variant="compact" className="rounded-3xl p-7">
        <HStack justify="between" className="mb-5">
          <Heading as="h2" size="md" className="text-fg-primary">
            {t('subscription.payment.panelTitle')}
          </Heading>
          <Button
            variant="icon"
            size="sm"
            onClick={onClosePanel}
            className="text-fg-secondary hover:text-fg-primary"
            aria-label="Close"
          >
            <ChevronDown size={20} />
          </Button>
        </HStack>

        {/* Selected package summary */}
        <HStack justify="between" className="mb-5 pb-5 border-b border-line-default">
          <Box>
            <Text weight="semibold" className="font-heading text-lg text-fg-primary">
              {selected.name}
            </Text>
            <HStack gap={2} className="mt-1">
              <Text size="xs" tone="muted" className="mt-0.5">
                {t('subscription.payment.days', { count: selected.durationDays })}
              </Text>
              {selected.includesPt ? (
                <Badge tone="success" size="xs" leftIcon={<UserCheck size={11} />}>
                  {t('subscription.payment.withPt')}
                </Badge>
              ) : (
                <Badge tone="neutral" size="xs" leftIcon={<UserX size={11} />}>
                  {t('subscription.payment.selfTrain')}
                </Badge>
              )}
            </HStack>
          </Box>
          <Text className="font-heading font-bold text-xl text-action-primary">
            {formatVnd(finalPrice)}
          </Text>
        </HStack>

        {memberId ? (
          <Box className="mb-5">
            <PromotionCheckoutBox
              packageId={selected.packageId}
              basePrice={Number(selected.price)}
              context="buy"
              memberId={memberId}
              enabled={showPanel}
              onPreviewChange={onPromoChange}
            />
          </Box>
        ) : null}

        {!isFree ? (
          <>
            {/* Payment method */}
            <Text as="p" size="xs" tone="muted" className="mb-3">
              {t('subscription.payment.paymentMethodLabel')}
            </Text>
            <Grid cols={3} gap={3} className="mb-6">
              {getPaymentMethodOptions().map((opt) => (
                <Button
                  variant="plain"
                  size="compact"
                  key={opt.value}
                  type="button"
                  role="radio"
                  aria-checked={method === opt.value}
                  onClick={() => onMethodChange(opt.value)}
                  className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium transition-all ${
                    method === opt.value
                      ? 'border-action-primary bg-action-primary/10 text-action-primary ring-1 ring-action-primary'
                      : 'border-line-default bg-surface-card text-fg-secondary hover:text-fg-primary hover:border-line-hover'
                  }`}
                >
                  <opt.Icon size={18} />
                  {opt.label}
                </Button>
              ))}
            </Grid>
          </>
        ) : null}

        {error ? <Alert tone="danger" description={error} className="mb-4" /> : null}

        <Button
          variant="primary"
          fullWidth
          onClick={onPay}
          disabled={paying}
          loading={paying}
        >
          {t('subscription.payment.buttonPay', { price: formatVnd(finalPrice) })}
        </Button>
      </Card>
    </Box>
  )
}
