import { useEffect, useState, type ReactNode } from 'react'
import { ChevronRight, UserRound } from 'lucide-react'
import { Trans, useTranslation } from 'react-i18next'
import { formatDate } from '@/utils/date'
import { formatVnd } from '@/utils/currency'
import type { TrainerStudentSummary } from '@/types/member'
import subscriptionService from '@/services/subscription.service'
import type { Subscription } from '@/types/subscription'
import { Button } from '@/components/ui/actions'
import { Badge } from '@/components/ui/data-display'
import { Alert } from '@/components/ui/feedback'
import { Box, Flex, PageErrorState, PageSkeleton } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'

function InfoPair({ label, value }: Readonly<{ label: string; value: ReactNode }>) {
  return (
    <Box className="rounded-xl border border-line-subtle bg-surface-sunken p-3">
      <dt className="text-xs text-fg-dim">{label}</dt>
      <dd className="mt-1 text-sm font-medium text-fg-primary">{value}</dd>
    </Box>
  )
}

export function RenewalReviewStep({
  member,
  onBack,
  onProceed,
  onProceedNew,
}: Readonly<{
  member: TrainerStudentSummary
  onBack: () => void
  onProceed: (sub: Subscription) => void
  onProceedNew: () => void
}>) {
  const { t } = useTranslation('staff')
  const subId = member.activeSubscription?.subscriptionId
  const [rawSubscription, setRawSubscription] = useState<Subscription | null>(null)
  const [loading, setLoading] = useState(Boolean(subId))
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!subId) return
    let active = true

    subscriptionService
      .get({ subscriptionId: subId })
      .then((sub) => {
        if (!active) return
        setRawSubscription(sub)
      })
      .catch(() => {
        if (active) setError(t('renewal.loadSubFailed'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [subId, t])

  const statusOk = rawSubscription
    ? rawSubscription.status === 'active' || rawSubscription.status === 'expired'
    : false
  const noRenewable = !subId || (rawSubscription !== null && !statusOk)
  const packageInactive =
    rawSubscription !== null && statusOk && rawSubscription.package?.status !== 'active'
  const subscription = rawSubscription && statusOk ? rawSubscription : null

  if (loading) {
    return (
      <section className="space-y-4">
        <PageSkeleton rows={3} />
      </section>
    )
  }

  return (
    <section className="space-y-4">
      <header className="rogym-card rogym-card--compact p-5 flex items-center gap-4">
        <Flex align="center" justify="center" className="h-12 w-12 shrink-0 rounded-xl bg-primary/10 text-primary">
          <UserRound size={22} />
        </Flex>
        <Box>
          <p className="font-bold text-fg-primary">{member.fullName}</p>
          <p className="text-sm text-fg-dim">
            {member.memberCode} · {member.email}
          </p>
        </Box>
        <Badge status={member.status} domain="member" />
      </header>

      {error && <PageErrorState message={error} />}

      {noRenewable && !error && (
        <section className="rogym-card rogym-card--compact p-6 text-center space-y-4">
          <Box>
            <p className="font-medium text-fg-primary">{t('renewal.noRenewable')}</p>
            <p className="mt-1 text-sm text-fg-dim">{t('renewal.noRenewableDesc')}</p>
          </Box>
          <Button type="button" variant="primary" onClick={onProceedNew}>
            {t('renewal.subscribeNew')}
          </Button>
        </section>
      )}

      {subscription && (
        <section className="rogym-card rogym-card--compact p-5 space-y-4">
          <h3 className="text-sm font-bold text-fg-primary">{t('renewal.currentSubInfo')}</h3>

          <dl className="grid grid-cols-2 gap-3 text-sm">
            <InfoPair label={t('renewal.subName')} value={subscription.packageName ?? '—'} />
            <InfoPair
              label={t('renewal.subStatus')}
              value={<Badge status={subscription.status} domain="subscription" />}
            />
            <InfoPair label={t('renewal.subStart')} value={formatDate(subscription.startDate)} />
            <InfoPair label={t('renewal.subEnd')} value={formatDate(subscription.endDate)} />
            {subscription.daysLeft !== null && subscription.daysLeft > 0 && (
              <InfoPair
                label={t('renewal.subDaysLeft')}
                value={t('renewal.subDaysLeftValue', { days: subscription.daysLeft })}
              />
            )}
            {subscription.package && (
              <>
                <InfoPair
                  label={t('renewal.renewDuration')}
                  value={t('renewal.renewExtendDays', { days: subscription.package.durationDays })}
                />
                <InfoPair
                  label={t('renewal.renewFee')}
                  value={formatVnd(Number(subscription.package.price))}
                />
              </>
            )}
          </dl>

          {subscription.package && (
            <Flex align="center" justify="between" className="rounded-xl border border-primary/25 bg-primary/10 px-4 py-3">
              <p>
                <Text as="span" className="text-fg-secondary text-sm">{t('renewal.renewExtend')}</Text>{' '}
                <Text as="span" className="font-semibold text-fg-primary">
                  {t('renewal.renewExtendDays', { days: subscription.package.durationDays })}
                </Text>
              </p>
              <Text as="span" className="text-lg font-bold text-action-accent">
                {formatVnd(Number(subscription.package.price))}
              </Text>
            </Flex>
          )}
        </section>
      )}

      {packageInactive && subscription && (
        <Alert tone="warning">
          <Trans
            i18nKey="renewal.packageInactiveWarning"
            ns="staff"
            values={{ name: subscription.packageName }}
            components={{
              strong: <strong className="text-status-warning-fg font-bold" />,
            }}
          />
        </Alert>
      )}

      <footer className="flex justify-between">
        <Button type="button" variant="outline-white" onClick={onBack}>
          {t('renewal.back')}
        </Button>
        {subscription && !packageInactive && (
          <Button
            type="button"
            variant="primary"
            className="flex items-center gap-2"
            onClick={() => onProceed(subscription)}
          >
            {t('renewal.proceedRenew')} <ChevronRight size={16} />
          </Button>
        )}
        {packageInactive && (
          <Button
            type="button"
            variant="primary"
            className="flex items-center gap-2"
            onClick={onProceedNew}
          >
            {t('renewal.subscribeNewPackage')} <ChevronRight size={16} />
          </Button>
        )}
      </footer>
    </section>
  )
}
