import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate, useLocation } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import subscriptionService from '@/services/subscription.service'
import { useSubscriptionCheck, type SubscriptionCheckResult } from '@/hooks/queries/useSubscriptionQueries'
import type { Subscription } from '@/types/subscription'
import packageService from '@/services/package.service'
import paymentService from '@/services/payment.service'
import { useAuthStore } from '@/stores/authStore'
import { Button } from '@/components/ui/actions'
import { Page, PageHeader, PageSkeleton } from '@/components/ui/layout'
import { ConfirmDialog } from '@/components/ui/overlay'
import { Text } from '@/components/ui/typography'
import { parsePackageBenefits } from '@/utils/package'
import { isSubscriptionActive } from '@/utils/subscription'
import { toast } from '@/lib/toast'
import { queryKeys } from '@/lib/query-keys'
import { AvailablePackagesModal } from './AvailablePackagesModal'
import { ActiveSubscriptionDetails } from './ActiveSubscriptionDetails'
import { SubscriptionEmptyState } from './SubscriptionEmptyState'

export default function CurrentPackagePage() {
  const { t } = useTranslation('member')
  const [cancelTarget, setCancelTarget] = useState<Subscription | null>(null)
  const [cancelling, setCancelling] = useState(false)
  const [pkgModalOpen, setPkgModalOpen] = useState(false)

  const navigate = useNavigate()
  const location = useLocation()
  const queryClient = useQueryClient()
  const user = useAuthStore((state) => state.user)
  const clearAuth = useAuthStore((state) => state.clearAuth)

  useEffect(() => {
    if (location.state?.justActivated) {
      toast.success(t('subscription.current.toastActivated'))
      window.history.replaceState({}, '')
    }
  }, [location.state?.justActivated, t])

  const memberId = user?.memberId ?? undefined

  const subscriptionsQuery = useSubscriptionCheck(memberId)

  const paymentsQuery = useQuery({
    queryKey: queryKeys.payments.history(memberId),
    queryFn: ({ signal }) => (memberId ? paymentService.listByMember({ memberId, signal }) : Promise.resolve([])),
    enabled: Boolean(memberId),
  })

  const sortedSubs = useMemo(() => {
    const data = subscriptionsQuery.data as SubscriptionCheckResult | Subscription[] | undefined
    if (!data) return []
    const list = Array.isArray(data) ? data : (Array.isArray(data.subscriptions) ? data.subscriptions : [])
    return [...list].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
  }, [subscriptionsQuery.data])

  const activeSub = useMemo(() => sortedSubs.find((s) => isSubscriptionActive(s)), [sortedSubs])
  const pendingSub = useMemo(() => sortedSubs.find((s) => s.status === 'pending'), [sortedSubs])
  const subscription = activeSub ?? pendingSub ?? null

  const packageQuery = useQuery({
    queryKey: queryKeys.packages.detail(subscription?.packageId ?? ''),
    queryFn: ({ signal }) => packageService.get({ id: subscription!.packageId, signal }),
    enabled: Boolean(subscription?.packageId),
  })

  useEffect(() => {
    if (subscriptionsQuery.isError) {
      const err = subscriptionsQuery.error as { response?: { status?: number } }
      if (err?.response?.status === 401) {
        clearAuth()
        navigate('/login')
      }
    }
  }, [subscriptionsQuery.isError, subscriptionsQuery.error, clearAuth, navigate])

  async function handleCancel() {
    if (!cancelTarget || !user?.memberId) return
    setCancelling(true)
    try {
      await subscriptionService.cancel(cancelTarget.subscriptionId)
      setCancelTarget(null)
      await queryClient.invalidateQueries({
        queryKey: queryKeys.subscription.member(user.memberId),
      })
      toast.success(t('subscription.current.toastCancelled'))
      navigate('/member/subscription/setup', { replace: true })
    } catch (err) {
      const e = err as { response?: { status?: number; data?: { message?: string } } }
      if (e?.response?.status === 401) {
        clearAuth()
        navigate('/login')
      } else {
        toast.error(e?.response?.data?.message || t('subscription.current.errorGeneric'))
      }
    } finally {
      setCancelling(false)
    }
  }

  const pkg = packageQuery.data ?? null
  const payments = Array.isArray(paymentsQuery.data) ? paymentsQuery.data.slice(0, 3) : []
  const loading = (subscriptionsQuery.isLoading || paymentsQuery.isLoading) && !subscriptionsQuery.data
  const error = subscriptionsQuery.isError ? t('subscription.current.errorLoad') : null

  const daysLeft = subscription?.daysLeft ?? 0
  const spanDays = subscription
    ? Math.round(
        (new Date(subscription.endDate).getTime() - new Date(subscription.startDate).getTime()) /
          86400000
      )
    : 0
  const totalDays = spanDays > 0 ? spanDays : (pkg?.durationDays ?? 1)
  const daysUsed = Math.max(0, totalDays - daysLeft)
  const progress = Math.min(100, Math.max(0, (daysUsed / totalDays) * 100))
  const packageActive = subscription?.package?.status === 'active'
  const isExpiring = subscription?.status === 'active' && daysLeft <= 7 && daysLeft > 0 && packageActive
  const benefits = parsePackageBenefits(pkg?.benefits ?? null)

  function renderBodyContent() {
    if (loading) {
      return <PageSkeleton rows={4} />
    }
    if (!subscription) {
      return (
        <SubscriptionEmptyState
          error={error}
          onNavigateSetup={() => navigate('/member/subscription/setup')}
          emptyStateText={t('subscription.current.emptyState')}
          actionText={t('subscription.current.errorEmpty')}
        />
      )
    }
    return (
      <ActiveSubscriptionDetails
        subscription={subscription}
        pkg={pkg}
        benefits={benefits}
        progress={progress}
        daysLeft={daysLeft}
        daysUsed={daysUsed}
        totalDays={totalDays}
        packageActive={packageActive}
        isExpiring={isExpiring}
        payments={payments}
        onNavigateRenew={() =>
          navigate('/member/subscription/renew', {
            state: {
              packageId: subscription.packageId,
              packageName: subscription.packageName,
              price: Number(pkg?.price ?? 0),
              durationDays: Number(pkg?.durationDays ?? 30),
              trainerId: subscription.trainerId,
              subscriptionId: subscription.subscriptionId,
            },
          })
        }
        onNavigateHistory={() => navigate('/member/payment-history')}
        onOpenCancelDialog={(sub) => setCancelTarget(sub)}
      />
    )
  }

  return (
    <Page>
      <PageHeader
        eyebrow={t('subscription.current.eyebrow')}
        title={t('subscription.current.title')}
        description={t('subscription.current.description')}
        actions={
          subscription?.status === 'active' ? (
            <Button variant="secondary" onClick={() => setPkgModalOpen(true)}>
              {t('subscription.current.actionAvailable', { defaultValue: 'Các gói hiện có' })}
            </Button>
          ) : undefined
        }
      />

      <main>{renderBodyContent()}</main>

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        title={t('subscription.current.cancelDialog.title')}
        description={
          <Text size="sm" tone="muted">
            {cancelTarget?.status === 'pending'
              ? t('subscription.current.cancelDialog.bodyPending')
              : t('subscription.current.cancelDialog.bodyActive')}
          </Text>
        }
        confirmLabel={t('subscription.current.cancelDialog.buttonConfirmCancel')}
        cancelLabel={t('subscription.current.cancelDialog.buttonKeep')}
        variant="danger"
        loading={cancelling}
        onConfirm={handleCancel}
        onClose={() => setCancelTarget(null)}
      />

      <AvailablePackagesModal
        open={pkgModalOpen}
        onClose={() => setPkgModalOpen(false)}
      />
    </Page>
  )
}
