import { useTranslation } from 'react-i18next'
import {
  CalendarCheck,
  CalendarX,
  AlertTriangle,
  XCircle,
  RefreshCw,
} from 'lucide-react'
import type { Subscription } from '@/services/subscription.service'
import type { Package } from '@/services/package.service'
import type { Payment } from '@/services/payment.service'
import { Button } from '@/components/ui/actions'
import { Badge, type BadgeTone, Card } from '@/components/ui/data-display'
import { ProgressBar } from '@/components/ui/feedback'
import { Box, Flex, Grid, HStack, VStack } from '@/components/ui/layout'
import { Heading, Text } from '@/components/ui/typography'
import { formatDate } from '@/utils/date'
import { gymDateKey, subscriptionEndDateKey } from '@/utils/subscription'
import { ActiveSubBenefits } from './active-sub/ActiveSubBenefits'
import { ActiveSubPaymentPreview } from './active-sub/ActiveSubPaymentPreview'

const SUB_STATUS_MAP: Record<string, { label: string; tone: BadgeTone }> = {
  active: { label: 'Đang hoạt động', tone: 'success' },
  pending: { label: 'Chờ kích hoạt', tone: 'warning' },
  cancelled: { label: 'Đã hủy', tone: 'danger' },
  expired: { label: 'Hết hạn', tone: 'neutral' },
  ended: { label: 'Đã kết thúc', tone: 'neutral' },
}

function getRealStatus(s: Subscription): string {
  const endDate = subscriptionEndDateKey(s.endDate)
  if ((s.status === 'active' || s.status === 'expired') && endDate && endDate < gymDateKey()) {
    return 'ended'
  }
  return s.status
}

export interface ActiveSubscriptionDetailsProps {
  subscription: Subscription
  pkg: Package | null
  payments: Payment[]
  isExpiring: boolean
  daysLeft: number
  daysUsed: number
  totalDays: number
  progress: number
  packageActive: boolean
  benefits: string[]
  onOpenCancelDialog: (sub: Subscription) => void
  onNavigateRenew: () => void
  onNavigateHistory: () => void
}

export function ActiveSubscriptionDetails({
  subscription,
  pkg,
  payments,
  isExpiring,
  daysLeft,
  daysUsed,
  totalDays,
  progress,
  packageActive,
  benefits,
  onOpenCancelDialog,
  onNavigateRenew,
  onNavigateHistory,
}: Readonly<ActiveSubscriptionDetailsProps>) {
  const { t } = useTranslation('member')
  const realStatus = getRealStatus(subscription)

  return (
    <VStack gap={5}>
      {/* Expiring alert */}
      {isExpiring && (
        <HStack align="center" gap={3} className="rounded-2xl border border-status-warning-subtle bg-status-warning-subtle px-5 py-4">
          <AlertTriangle size={20} className="text-status-warning-fg shrink-0" />
          <Text size="sm" className="text-status-warning-fg flex-1">
            {t('subscription.current.expiringAlert', { days: daysLeft })}
          </Text>
          <Button
            onClick={onNavigateRenew}
            variant="primary"
            size="compact"
          >
            {t('subscription.current.buttonRenewNow')}
          </Button>
        </HStack>
      )}

      {/* Two-column layout */}
      <Grid cols={1} gap={5} className="xl:grid-cols-[0.9fr_1fr]">
        {/* ── LEFT: main subscription card ── */}
        <Card variant="compact" className="p-8 flex flex-col gap-6">
          <Box>
            <Badge tone={SUB_STATUS_MAP[realStatus]?.tone ?? 'neutral'}>
              {t(`subscription.current.statusLabel.${realStatus}`, {
                defaultValue: subscription.status,
              })}
            </Badge>
            <Heading as="h2" size="xl" className="font-bold text-fg-primary mt-3">
              {subscription.packageName ?? pkg?.name ?? t('subscription.current.packageFallback')}
            </Heading>
          </Box>

          {/* Progress bar — hidden for pending */}
          {subscription.status !== 'pending' && (
            <VStack gap={2}>
              <HStack justify="between" className="text-sm text-fg-secondary">
                <Text as="span" size="sm" tone="muted">
                  {t('subscription.current.progressDays', { daysUsed, totalDays })}
                </Text>
                <Text as="span" size="sm" weight="semibold" tone={isExpiring ? 'warning' : 'accent'}>
                  {t('subscription.current.daysLeft', { daysLeft })}
                </Text>
              </HStack>
              <ProgressBar
                tone={isExpiring ? 'warning' : 'accent'}
                size="sm"
                max={100}
                value={progress}
                aria-label={`${progress}% thời hạn gói đã sử dụng`}
              />
            </VStack>
          )}

          {/* Dates */}
          <Grid cols={2} gap={3} className="sm:gap-4">
            <HStack align="center" gap={3} className="rounded-2xl border border-border-default bg-surface-card px-3 sm:px-4 py-2.5 sm:py-3">
              <CalendarCheck size={16} className="text-action-accent shrink-0" />
              <VStack gap={0} className="min-w-0">
                <Text size="xs" tone="muted">{t('subscription.current.fieldStartDate')}</Text>
                <Text size="sm" weight="medium" className="text-fg-primary truncate">
                  {formatDate(subscription.startDate)}
                </Text>
              </VStack>
            </HStack>
            <HStack align="center" gap={3} className="rounded-2xl border border-border-default bg-surface-card px-3 sm:px-4 py-2.5 sm:py-3">
              <CalendarX
                size={16}
                className={`shrink-0 ${isExpiring ? 'text-status-warning-fg' : 'text-fg-secondary'}`}
              />
              <VStack gap={0} className="min-w-0">
                <Text size="xs" tone="muted">{t('subscription.current.fieldEndDate')}</Text>
                <Text
                  size="sm"
                  weight="medium"
                  tone={isExpiring ? 'warning' : 'default'}
                  className="truncate"
                >
                  {formatDate(subscription.endDate)}
                </Text>
              </VStack>
            </HStack>
          </Grid>

          {/* Trainer info */}
          {subscription.trainerId && subscription.trainerName && (
            <Box className="rounded-2xl border border-border-default bg-surface-card px-4 py-3">
              <VStack gap={0}>
                <Text size="xs" tone="muted">{t('subscription.current.fieldTrainer')}</Text>
                <Text size="sm" weight="medium" className="text-fg-primary">{subscription.trainerName}</Text>
              </VStack>
            </Box>
          )}

          {/* Cancel + Renew buttons */}
          {(subscription.status === 'active' || subscription.status === 'pending') && (
            <VStack gap={3} className="mt-auto pt-6 border-t border-border-default">
              {!packageActive && subscription.status === 'active' && (
                <Text size="xs" tone="warning" className="text-center">
                  {t('subscription.current.cancelledNote')}
                </Text>
              )}
              <Flex direction="column" gap={3} className="sm:flex-row sm:justify-between">
                <Button
                  onClick={() => onOpenCancelDialog(subscription)}
                  variant="danger"
                  className="w-full sm:w-auto"
                >
                  <XCircle size={14} />
                  <Text as="span">{t('subscription.current.buttonCancel')}</Text>
                </Button>
                {packageActive && (
                  <Button
                    onClick={onNavigateRenew}
                    variant="primary"
                    className="w-full sm:w-auto"
                  >
                    <RefreshCw size={14} />
                    <Text as="span">{t('subscription.current.buttonRenew')}</Text>
                  </Button>
                )}
              </Flex>
            </VStack>
          )}
        </Card>

        {/* ── RIGHT: stacked cards ── */}
        <VStack gap={4}>
          <ActiveSubBenefits benefits={benefits} />
          <ActiveSubPaymentPreview
            payments={payments}
            onNavigateHistory={onNavigateHistory}
          />
        </VStack>
      </Grid>
    </VStack>
  )
}
