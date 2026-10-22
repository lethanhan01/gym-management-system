import { memo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { type Subscription } from '@/services/subscription.service'
import { Button } from '@/components/ui/actions'
import { Badge, Card, StatusBadge } from '@/components/ui/data-display'
import { Alert, ProgressBar, Skeleton } from '@/components/ui/feedback'
import { HStack, VStack } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'
import { fmtDate, SUB_STATUS_TONE } from './dashboard-utils'

export interface SubscriptionCardProps {
  subscription: Subscription | null
  packageName: string
  durationDays: number
  loading: boolean
  error: boolean
}

export const SubscriptionCard = memo(function SubscriptionCard({
  subscription,
  packageName,
  durationDays,
  loading,
  error,
}: SubscriptionCardProps) {
  const { t, i18n } = useTranslation('member')
  const navigate = useNavigate()

  if (loading) return <Skeleton height={140} rounded="2xl" />
  if (error) {
    return (
      <Alert
        tone="danger"
        description={t('dashboard.errorLoad')}
        className="py-3 px-3.5"
      />
    )
  }

  if (!subscription) {
    return (
      <Card as="article" variant="compact" padding="md" className="flex flex-col gap-3">
        <HStack align="center" gap={2}>
          <Text size="md" weight="bold" className="text-fg-primary">
            {t('dashboard.subscription.sectionTitle')}
          </Text>
          <Badge tone="neutral">{t('dashboard.subscription.noPackage')}</Badge>
        </HStack>
        <Text size="sm" tone="muted">
          {t('dashboard.subscription.noPackageDesc')}
        </Text>
        <Button
          variant="primary"
          className="self-start"
          onClick={() => navigate('/member/subscription/setup')}
        >
          {t('dashboard.subscription.choosePlan')}
        </Button>
      </Card>
    )
  }

  const endMs = new Date(subscription.endDate).getTime()
  const startMs = new Date(subscription.startDate).getTime()
  const isExpired = subscription.status === 'expired' || Date.now() > endMs
  const daysLeft = subscription.daysLeft ?? Math.max(0, Math.ceil((endMs - Date.now()) / 86400000))
  const spanDays = Math.round((endMs - startMs) / 86400000)
  const totalDays = spanDays > 0 ? spanDays : durationDays || 1
  const daysUsed = Math.max(0, totalDays - daysLeft)
  const pct = Math.min(100, Math.max(0, Math.round((daysUsed / totalDays) * 100)))

  return (
    <Card as="article" variant="compact" padding="md" className="flex flex-col gap-4">
      <HStack align="center" wrap="wrap" gap={3}>
        <Text className="font-heading text-xl text-fg-primary tracking-wider">
          {packageName || subscription.packageName || t('dashboard.subscription.sectionTitle')}
        </Text>
        <StatusBadge
          status={subscription.status}
          label={t('dashboard.subStatusLabel.' + subscription.status, subscription.status)}
          tone={SUB_STATUS_TONE[subscription.status]}
        />
      </HStack>

      <VStack gap={2}>
        <ProgressBar
          value={pct}
          tone={isExpired ? 'danger' : 'accent'}
          size="md"
        />

        <HStack justify="between" className="text-xs text-fg-secondary">
          <Text as="span" size="xs" tone="muted">
            {daysUsed}/{totalDays} {t('dashboard.subscription.daysUsed')}
          </Text>
          <Text
            as="span"
            size="xs"
            weight="semibold"
            tone={isExpired ? 'danger' : 'accent'}
          >
            {isExpired ? t('dashboard.subscription.expired') : t('dashboard.subscription.daysLeft', { count: daysLeft })}
          </Text>
        </HStack>
      </VStack>

      <HStack align="center" wrap="wrap" gap={4} className="text-sm text-fg-secondary">
        <Text as="span" size="sm" tone="muted">
          {t('dashboard.subscription.startDate')}{' '}
          <Text as="span" weight="semibold" className="text-fg-primary">
            {fmtDate(subscription.startDate, i18n.language)}
          </Text>
        </Text>
        <Text as="span" size="sm" tone="muted">
          {t('dashboard.subscription.endDate')}{' '}
          <Text
            as="span"
            weight="semibold"
            tone={isExpired ? 'danger' : 'default'}
            className={isExpired ? 'text-status-danger-fg' : 'text-fg-primary'}
          >
            {fmtDate(subscription.endDate, i18n.language)}
          </Text>
        </Text>
      </HStack>

      <HStack align="center" wrap="wrap" gap={2}>
        {isExpired && (
          <Button
            variant="primary"
            className="self-start"
            onClick={() => navigate('/member/subscription/renew')}
          >
            {t('dashboard.subscription.renew')}
          </Button>
        )}
        <Button
          variant="outline-white"
          className="self-start"
          onClick={() => navigate('/member/subscription/current')}
        >
          {t('dashboard.subscription.viewDetail')}
        </Button>
      </HStack>
    </Card>
  )
})
