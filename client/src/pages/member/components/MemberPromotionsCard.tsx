import { useTranslation } from 'react-i18next'
import { Copy, Gift, Sparkles, Tag } from 'lucide-react'
import { useMyPromotionsQuery } from '@/hooks/queries/usePromotions'
import { toast } from '@/lib/toast'
import type { Promotion } from '@/types/promotion'
import { formatVnd } from '@/utils/currency'
import { formatDate } from '@/utils/date'
import { Button } from '@/components/ui/actions'
import { Badge, Card } from '@/components/ui/data-display'
import { Alert } from '@/components/ui/feedback'
import { Box, Flex, VStack } from '@/components/ui/layout'
import { Heading, Text } from '@/components/ui/typography'

interface MemberPromotionsCardProps {
  readonly id?: string
  readonly compact?: boolean
}

function isCodeAvailable(promo: Promotion): boolean {
  if (promo.status !== 'active') return false
  if (promo.maxUses !== null && promo.usedCount >= promo.maxUses) return false
  if (promo.endsAt && new Date(promo.endsAt) < new Date()) return false
  return true
}

export function MemberPromotionsCard({ id, compact = false }: MemberPromotionsCardProps) {
  const { t } = useTranslation('common')
  const { data, isLoading } = useMyPromotionsQuery()

  async function copyValue(code: string) {
    try {
      await navigator.clipboard.writeText(code)
      toast.success(t('promotions.copiedCode', { code }))
    } catch {
      toast.info(code)
    }
  }

  if (isLoading || !data || !Array.isArray(data.myCodes)) return null

  const codesToShow = compact ? data.myCodes.slice(0, 3) : data.myCodes
  const activeTimePromotions = Array.isArray(data.activeTimePromotions)
    ? data.activeTimePromotions
    : []

  return (
    <Card as="section" id={id} variant="compact" className="p-6 space-y-5">
      <Flex align="center" justify="between" gap={2} wrap="wrap">
        <Flex align="center" gap={2}>
          <Gift size={18} className="text-action-primary shrink-0" />
          <Heading as="h3" size="sm">
            {t('promotions.memberCard.title')}
          </Heading>
        </Flex>
        <Badge tone="neutral" size="xs">
          {t('promotions.memberCard.referredCount', { count: data.successfulReferralsCount })}
        </Badge>
      </Flex>

      {data.hasPendingReferralDiscount ? (
        <Alert tone="success" description={t('promotions.memberCard.pendingReferralBadge')} />
      ) : null}

      <Box className="rounded-xl border border-line-default bg-surface-sunken p-4 space-y-2">
        <Text size="xs" tone="muted">
          {t('promotions.memberCard.myReferralCode')}
        </Text>
        <Flex align="center" justify="between" gap={3} wrap="wrap">
          <Badge tone="accent" size="md" className="font-mono tracking-wider">
            {data.memberCode}
          </Badge>
          <Button
            type="button"
            variant="outline-white"
            size="xs"
            leftIcon={<Copy size={13} />}
            onClick={() => void copyValue(data.memberCode)}
          >
            {t('promotions.copyCode')}
          </Button>
        </Flex>
        <Text size="xs" tone="dim">
          {t('promotions.memberCard.referralHint')}
        </Text>
      </Box>

      <VStack gap={2}>
        <Flex align="center" gap={2}>
          <Tag size={14} className="text-fg-secondary shrink-0" />
          <Text size="xs" weight="semibold" className="text-fg-secondary uppercase tracking-wider">
            {t('promotions.memberCard.myVouchersTitle')}
          </Text>
        </Flex>

        {codesToShow.length === 0 ? (
          <Text size="xs" tone="muted">
            {t('promotions.memberCard.noVouchers')}
          </Text>
        ) : (
          <VStack gap={2}>
            {codesToShow.map((promo) => {
              const available = isCodeAvailable(promo)
              return (
                <Flex
                  key={promo.promotionId}
                  align="center"
                  justify="between"
                  gap={3}
                  className="rounded-xl border border-line-subtle bg-surface-card px-3.5 py-2.5"
                >
                  <Box className="min-w-0">
                    <Flex align="center" gap={2} wrap="wrap">
                      <Badge
                        tone={available ? 'success' : 'neutral'}
                        size="sm"
                        className="font-mono tracking-widest"
                      >
                        {promo.code}
                      </Badge>
                      <Badge tone={available ? 'accent' : 'neutral'} size="xs">
                        {available ? t('promotions.availableBadge') : t('promotions.usedBadge')}
                      </Badge>
                    </Flex>
                    <Text as="p" size="xs" tone="muted" className="mt-1 truncate">
                      {promo.name} (-100%)
                    </Text>
                  </Box>
                  {available && promo.code ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="xs"
                      leftIcon={<Copy size={13} />}
                      onClick={() => void copyValue(promo.code!)}
                    >
                      {t('promotions.copyCode')}
                    </Button>
                  ) : null}
                </Flex>
              )
            })}
          </VStack>
        )}
      </VStack>

      {activeTimePromotions.length > 0 ? (
        <VStack gap={2} className="border-t border-line-subtle pt-4">
          <Flex align="center" gap={2}>
            <Sparkles size={14} className="text-action-primary shrink-0" />
            <Text size="xs" weight="semibold" className="text-fg-secondary uppercase tracking-wider">
              {t('promotions.memberCard.activeCampaignsTitle')}
            </Text>
          </Flex>
          {activeTimePromotions.map((campaign) => (
            <Flex
              key={campaign.promotionId}
              align="center"
              justify="between"
              gap={2}
              className="rounded-xl border border-line-accent-subtle bg-action-primary/5 px-3.5 py-2"
            >
              <Box>
                <Text as="p" size="xs" weight="semibold" className="text-fg-primary">
                  {campaign.name}
                </Text>
                {campaign.endsAt ? (
                  <Text as="p" size="xs" tone="muted">
                    → {formatDate(campaign.endsAt)}
                  </Text>
                ) : null}
              </Box>
              <Badge tone="accent" size="xs">
                {campaign.discountType === 'percent'
                  ? `-${Number(campaign.discountValue)}%`
                  : `-${formatVnd(Number(campaign.discountValue))}`}
              </Badge>
            </Flex>
          ))}
        </VStack>
      ) : null}
    </Card>
  )
}
