import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate, useLocation } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import subscriptionService from '@/services/subscription.service'
import type { Subscription } from '@/types/subscription'
import packageService from '@/services/package.service'
import paymentService from '@/services/payment.service'
import { useAuthStore } from '@/stores/authStore'
import { useSubscriptionStore } from '@/stores/subscriptionStore'
import { Button } from '@/components/ui/actions'
import { Page, PageHeader, PageSkeleton, VStack } from '@/components/ui/layout'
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
  const setResolvedStatus = useSubscriptionStore((s) => s.setResolvedStatus)

  useEffect(() => {
    if (location.state?.justActivated) {
      toast.success(t('subscription.current.toastActivated'))
      window.history.replaceState({}, '')
    }
  }, [location.state?.justActivated, t])

  const memberId = user?.memberId ?? undefined

  const subscriptionsQuery = useQuery({
    queryKey: queryKeys.subscription.member(memberId),
    queryFn: () => (memberId ? subscriptionService.getByMember(memberId) : Promise.resolve([])),
    enabled: Boolean(memberId),
  })

  const paymentsQuery = useQuery({
    queryKey: queryKeys.payments.history(memberId),
    queryFn: () => (memberId ? paymentService.listByMember(memberId) : Promise.resolve([])),
    enabled: Boolean(memberId),
  })

  const sortedSubs = useMemo(() => {
    if (!subscriptionsQuery.data) return []
    return [...subscriptionsQuery.data].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
  }, [subscriptionsQuery.data])

  const activeSub = useMemo(() => sortedSubs.find((s) => isSubscriptionActive(s)), [sortedSubs])
  const pendingSub = useMemo(() => sortedSubs.find((s) => s.status === 'pending'), [sortedSubs])
  const subscription = activeSub ?? pendingSub ?? null

  const packageQuery = useQuery({
    queryKey: queryKeys.packages.detail(subscription?.packageId ?? ''),
    queryFn: () => packageService.get(subscription!.packageId),
    enabled: Boolean(subscription?.packageId),
  })

  useEffect(() => {
    if (memberId) {
      setResolvedStatus(Boolean(activeSub), memberId)
    }
  }, [activeSub, memberId, setResolvedStatus])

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
      setResolvedStatus(false, user.memberId)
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
        toast.error(e?.response?.data?.message || 'Có lỗi xảy ra. Vui lòng thử lại.')
      }
    } finally {
      setCancelling(false)
    }
  }

  const pkg = packageQuery.data ?? null
  const payments = (paymentsQuery.data ?? []).slice(0, 3)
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
        payments={payments}
        isExpiring={isExpiring}
        daysLeft={daysLeft}
        daysUsed={daysUsed}
        totalDays={totalDays}
        progress={progress}
        packageActive={packageActive}
        benefits={benefits}
        onOpenCancelDialog={setCancelTarget}
        onNavigateRenew={() => navigate('/member/subscription/renew')}
        onNavigateHistory={() => navigate('/member/subscription/history')}
      />
    )
  }

  return (
    <Page>
      {/* Cancel dialog */}
      {cancelTarget && (
        <ConfirmDialog
          open={Boolean(cancelTarget)}
          title={t('subscription.current.cancelDialog.title')}
          variant="danger"
          loading={cancelling}
          onClose={() => setCancelTarget(null)}
          onConfirm={handleCancel}
          description={
            <VStack gap={1}>
              <Text weight="semibold" className="text-fg-primary">
                {t('subscription.current.cancelDialog.titleWithName', {
                  name: cancelTarget.packageName ?? t('subscription.current.packageFallback'),
                })}
              </Text>
              <Text size="sm" tone="muted">
                {cancelTarget.status === 'pending'
                  ? t('subscription.current.cancelDialog.bodyPending')
                  : t('subscription.current.cancelDialog.bodyActive')}
              </Text>
            </VStack>
          }
          cancelLabel={t('subscription.current.cancelDialog.buttonKeep')}
          confirmLabel={t('subscription.current.cancelDialog.buttonConfirmCancel')}
        />
      )}

      <PageHeader
        eyebrow={t('subscription.current.eyebrow')}
        title={t('subscription.current.title')}
        description={t('subscription.current.description')}
        actions={
          <Button onClick={() => setPkgModalOpen(true)} variant="outline-white">
            {t('subscription.current.actionAvailable')}
          </Button>
        }
      />

      {renderBodyContent()}

      {/* Package list modal */}
      <AvailablePackagesModal
        open={pkgModalOpen}
        onClose={() => setPkgModalOpen(false)}
      />
    </Page>
  )
}
