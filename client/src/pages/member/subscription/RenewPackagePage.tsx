import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import subscriptionService from '@/services/subscription.service'
import type { Subscription } from '@/types/subscription'
import { useAuthStore } from '@/stores/authStore'
import { Button, ButtonLink } from '@/components/ui/actions'
import { Card } from '@/components/ui/data-display'
import { Box, Grid, Page, PageErrorState, PageHeader, PageSkeleton, VStack } from '@/components/ui/layout'
import { Heading, Text } from '@/components/ui/typography'
import { formatDate } from '@/utils/date'

function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * 86_400_000)
}

export default function RenewPackagePage() {
  const { t } = useTranslation('member')
  const [activeSub, setActiveSub] = useState<Subscription | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)
  const clearAuth = useAuthStore((state) => state.clearAuth)

  useEffect(() => {
    if (!user?.memberId) return
    subscriptionService
      .getByMember(user.memberId)
      .then((subs) => {
        const active = subs.find((s) => s.status === 'active')
        if (!active || active.package?.status !== 'active') {
          navigate('/member/subscription/current', { replace: true })
          return
        }
        setActiveSub(active)
      })
      .catch((err) => {
        if (err?.response?.status === 401) {
          clearAuth()
          navigate('/login')
        } else {
          setError(t('subscription.renew.errorLoad'))
        }
      })
      .finally(() => setLoading(false))
  }, [clearAuth, navigate, t, user?.memberId])

  function continueToPayment() {
    if (!activeSub?.package) return
    navigate('/member/subscription/renew/payment', {
      state: {
        subscriptionId: activeSub.subscriptionId,
        packageId: activeSub.packageId,
        packageName: activeSub.packageName ?? activeSub.package.name,
        price: Number(activeSub.package.price),
        durationDays: activeSub.package.durationDays,
      },
    })
  }

  const currentEndDate = activeSub ? new Date(activeSub.endDate) : null
  const newEndDate =
    currentEndDate && activeSub?.package
      ? addDays(currentEndDate, activeSub.package.durationDays)
      : null

  return (
    <Page>
      <PageHeader
        eyebrow={t('subscription.renew.eyebrow')}
        title={t('subscription.renew.title')}
        description={t('subscription.renew.description')}
        actions={
          <ButtonLink
            to="/member/subscription/current"
            variant="outline-white"
            size="sm"
          >
            {t('subscription.renew.backToCurrent')}
          </ButtonLink>
        }
      />
      {loading ? (
        <PageSkeleton rows={3} />
      ) : error ? (
        <PageErrorState message={error} />
      ) : activeSub ? (
        <VStack as="main" gap={5} className="mx-auto max-w-md">
          <Card as="article" variant="compact" className="flex flex-col gap-4 p-6">
            <Heading as="h3" size="sm" className="font-bold text-fg-primary">
              {activeSub.packageName ?? activeSub.package?.name ?? t('subscription.renew.packageFallback')}
            </Heading>
            <Grid cols={2} gap={3}>
              <Box className="rounded-xl bg-surface-card border border-line-default px-4 py-3">
                <Text as="p" size="xs" tone="muted">{t('subscription.renew.currentExpiry')}</Text>
                <Text as="p" size="sm" weight="medium" className="text-fg-primary mt-1">
                  {formatDate(activeSub.endDate)}
                </Text>
              </Box>
              <Box className="rounded-xl bg-surface-card border border-line-default px-4 py-3">
                <Text as="p" size="xs" tone="muted">{t('subscription.renew.newExpiry')}</Text>
                <Text as="p" size="sm" weight="medium" tone="accent" className="mt-1">
                  {newEndDate ? formatDate(newEndDate) : '—'}
                </Text>
              </Box>
            </Grid>
            <Text size="sm" tone="muted" className="border-t border-line-default pt-3">
              {t('subscription.renew.renewText', {
                days: activeSub.package?.durationDays ?? '?',
                price: activeSub.package?.price
                  ? Number(activeSub.package.price).toLocaleString('vi-VN') + 'đ'
                  : '',
              })}
            </Text>
          </Card>
          <Button
            onClick={continueToPayment}
            variant="primary"
            fullWidth
          >
            {t('subscription.renew.buttonPay')}
          </Button>
        </VStack>
      ) : null}
    </Page>
  )
}
