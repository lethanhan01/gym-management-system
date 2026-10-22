import { useTranslation } from 'react-i18next'
import { Badge, Card, CardTitle } from '@/components/ui/data-display'
import { HStack, PageEmptyState, PageSkeleton, VStack } from '@/components/ui/layout'
import { Pagination } from '@/components/ui/navigation'
import { Text } from '@/components/ui/typography'
import type { Subscription } from '@/services/subscription.service'
import { formatDate } from '@/utils/date'

const SUB_STATUS: Record<string, { label: string; tone: 'success' | 'warning' | 'neutral' | 'danger' }> = {
  active: { label: 'Đang hoạt động', tone: 'success' },
  pending: { label: 'Chờ kích hoạt', tone: 'warning' },
  expired: { label: 'Đã hết hạn', tone: 'neutral' },
  cancelled: { label: 'Đã huỷ', tone: 'danger' },
}

export interface PackageHistorySubListProps {
  loading: boolean
  subs: Subscription[]
  pagedSubs: Subscription[]
  page: number
  totalPages: number
  onPageChange: (p: number) => void
}

export function PackageHistorySubList({
  loading,
  subs,
  pagedSubs,
  page,
  totalPages,
  onPageChange,
}: PackageHistorySubListProps) {
  const { t } = useTranslation('member')

  if (loading) {
    return <PageSkeleton rows={4} />
  }

  if (subs.length === 0) {
    return <PageEmptyState title={t('subscription.history.emptySubscriptions')} />
  }

  return (
    <VStack as="main" gap={4}>
      <VStack gap={3}>
        {pagedSubs.map((sub) => {
          const st = SUB_STATUS[sub.status] ?? { label: sub.status, tone: 'neutral' as const }
          const statusLabel = t(`subscription.history.statusLabel.${sub.status}`, {
            defaultValue: st.label,
          })
          return (
            <Card as="article" key={sub.subscriptionId} variant="compact" padding="sm">
              <HStack align="start" justify="between">
                <VStack gap={1}>
                  <CardTitle size="sm" as="p" className="mb-0.5 font-heading">
                    {sub.packageName ?? t('subscription.history.packageFallback')}
                  </CardTitle>
                  <Text size="sm" tone="muted">
                    {formatDate(sub.startDate)} → {formatDate(sub.endDate)}
                  </Text>
                  {sub.status === 'cancelled' && sub.cancelledAt && (
                    <Text size="xs" tone="danger" className="mt-1">
                      {t('subscription.history.cancelledAt', { date: formatDate(sub.cancelledAt) })}
                    </Text>
                  )}
                </VStack>
                <Badge tone={st.tone}>{statusLabel}</Badge>
              </HStack>
            </Card>
          )
        })}
      </VStack>
      <Pagination
        page={page}
        totalPages={totalPages}
        onPageChange={(p) => {
          onPageChange(p)
          window.scrollTo({ top: 0, behavior: 'smooth' })
        }}
      />
    </VStack>
  )
}
