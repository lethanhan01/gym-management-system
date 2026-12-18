import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Tag, X } from 'lucide-react'
import type { PromotionPreviewContext, PromotionPreviewResult } from '@/types/promotion'
import { formatVnd } from '@/utils/currency'
import { Button } from '@/components/ui/actions'
import { Badge, Card } from '@/components/ui/data-display'
import { Alert } from '@/components/ui/feedback'
import { FormField, Input } from '@/components/ui/forms'
import { Box, Flex } from '@/components/ui/layout'
import { Heading, Text } from '@/components/ui/typography'
import { usePromotionPreview } from './usePromotionPreview'

export interface PromotionCheckoutState {
  appliedPromoCode: string | null
  preview: PromotionPreviewResult | null
  isFree: boolean
}

export interface PromotionCheckoutBoxProps {
  readonly packageId: string | null | undefined
  readonly basePrice: number
  readonly context: PromotionPreviewContext
  readonly memberId?: string | null
  readonly referralCode?: string
  readonly enabled?: boolean
  readonly onPreviewChange?: (state: PromotionCheckoutState) => void
}

export function PromotionCheckoutBox({
  packageId,
  basePrice,
  context,
  memberId,
  referralCode,
  enabled = true,
  onPreviewChange,
}: PromotionCheckoutBoxProps) {
  const { t } = useTranslation('common')
  const {
    codeInput,
    setCodeInput,
    appliedPromoCode,
    activePreview,
    isFree,
    promoError,
    autoError,
    isApplying,
    applyCode,
    removeCode,
  } = usePromotionPreview({ packageId, context, memberId, referralCode, enabled })

  useEffect(() => {
    onPreviewChange?.({ appliedPromoCode, preview: activePreview, isFree })
  }, [appliedPromoCode, activePreview, isFree, onPreviewChange])

  const originalAmount = activePreview?.originalAmount ?? Math.round(basePrice)
  const discountAmount = activePreview?.discountAmount ?? 0
  const finalAmount = activePreview?.finalAmount ?? Math.round(basePrice)

  function discountBadgeLabel(): string | null {
    if (!activePreview || activePreview.appliedDiscountType === 'none') return null
    if (activePreview.appliedDiscountType === 'promo_code') {
      return t('promotions.checkout.promoCodeApplied', {
        code: activePreview.appliedPromoCode ?? appliedPromoCode ?? '',
      })
    }
    if (activePreview.appliedDiscountType === 'referral_50') {
      return t('promotions.checkout.referralApplied')
    }
    return t('promotions.checkout.timeBasedApplied', {
      name: activePreview.promotionName ?? '',
    })
  }

  const badgeText = discountBadgeLabel()

  return (
    <Card as="section" variant="compact" className="p-5 space-y-4">
      <Flex align="center" gap={2}>
        <Tag size={16} className="text-action-primary shrink-0" />
        <Heading as="h3" size="sm">
          {t('promotions.checkout.title')}
        </Heading>
      </Flex>

      {appliedPromoCode ? (
        <Flex
          align="center"
          justify="between"
          gap={3}
          className="rounded-xl border border-status-success-border bg-status-success-bg px-3.5 py-2.5"
        >
          <Flex align="center" gap={2}>
            <Badge tone="success" size="xs" className="font-mono">
              {appliedPromoCode}
            </Badge>
            <Text size="xs" weight="medium" className="text-status-success-fg">
              {t('promotions.checkout.promoCodeApplied', { code: appliedPromoCode })}
            </Text>
          </Flex>
          <Button
            type="button"
            variant="ghost"
            size="xs"
            leftIcon={<X size={13} />}
            onClick={removeCode}
          >
            {t('promotions.checkout.removeBtn')}
          </Button>
        </Flex>
      ) : (
        <FormField
          htmlFor="checkout-promo-code-input"
          label={t('promotions.checkout.promoCodeLabel')}
          error={promoError ?? undefined}
        >
          <Flex gap={2}>
            <Input
              id="checkout-promo-code-input"
              value={codeInput}
              maxLength={6}
              placeholder={t('promotions.checkout.promoCodePlaceholder')}
              onChange={(e) => setCodeInput(e.target.value)}
              className="font-mono uppercase tracking-wider"
            />
            <Button
              type="button"
              variant="outline-white"
              size="sm"
              loading={isApplying}
              disabled={!codeInput.trim() || isApplying}
              onClick={() => void applyCode()}
            >
              {t('promotions.checkout.applyBtn')}
            </Button>
          </Flex>
        </FormField>
      )}

      {autoError ? <Alert tone="warning" description={autoError} /> : null}

      <Box className="rounded-xl border border-line-subtle bg-surface-sunken p-3.5 space-y-2 text-sm">
        <Flex align="center" justify="between">
          <Text size="xs" tone="muted">
            {t('promotions.checkout.originalPrice')}
          </Text>
          <Text
            size="sm"
            className={discountAmount > 0 ? 'line-through text-fg-muted' : 'font-medium text-fg-primary'}
          >
            {formatVnd(originalAmount)}
          </Text>
        </Flex>

        {badgeText ? (
          <Flex align="center" justify="between" gap={2} wrap="wrap">
            <Badge tone="success" size="xs">
              {badgeText}
            </Badge>
            <Text size="sm" weight="semibold" className="text-status-success-fg">
              -{formatVnd(discountAmount)}
            </Text>
          </Flex>
        ) : null}

        <Flex
          align="center"
          justify="between"
          className="border-t border-line-subtle pt-2"
        >
          <Text size="sm" weight="semibold" className="text-fg-primary">
            {t('promotions.checkout.finalPrice')}
          </Text>
          <Text size="lg" weight="bold" tone="accent">
            {formatVnd(finalAmount)}
          </Text>
        </Flex>
      </Box>

      {isFree ? (
        <Alert
          tone="success"
          title={t('promotions.checkout.freeBadge')}
          description={t('promotions.checkout.freeNote')}
        />
      ) : null}
    </Card>
  )
}
