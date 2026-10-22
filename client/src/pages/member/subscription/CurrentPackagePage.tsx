import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate, useLocation } from 'react-router-dom'
import { AlertCircle, ShoppingBag } from 'lucide-react'
import subscriptionService, { type Subscription } from '@/services/subscription.service'
import packageService, { type Package } from '@/services/package.service'
import paymentService, { type Payment } from '@/services/payment.service'
import { useAuthStore } from '@/stores/authStore'
import { useSubscriptionStore } from '@/stores/subscriptionStore'
import { Button } from '@/components/ui/actions'
import { Card } from '@/components/ui/data-display'
import { Page, PageHeader, PageSkeleton, VStack } from '@/components/ui/layout'
import { ConfirmDialog } from '@/components/ui/overlay'
import { Text } from '@/components/ui/typography'
import { parsePackageBenefits } from '@/utils/package'
import { isSubscriptionActive } from '@/utils/subscription'
import { toast } from '@/lib/toast'
import { AvailablePackagesModal } from './AvailablePackagesModal'
import { ActiveSubscriptionDetails } from './ActiveSubscriptionDetails'

interface SubscriptionEmptyStateProps {
  error: string | null
  onNavigateSetup: () => void
  emptyStateText: string
  actionText: string
}

function SubscriptionEmptyState({
  error,
  onNavigateSetup,
  emptyStateText,
  actionText,
}: Readonly<SubscriptionEmptyStateProps>) {
  if (error) {
    return (
      <Card variant="compact" className="flex flex-col items-center justify-center py-16 gap-4 text-center">
        <AlertCircle size={40} className="text-status-danger-fg" />
        <Text size="sm" tone="muted">{error}</Text>
        <Button onClick={onNavigateSetup} variant="primary">
          {actionText}
        </Button>
      </Card>
    )
  }
  return (
    <Card variant="compact" className="flex flex-col items-center justify-center text-center py-16 gap-4">
      <ShoppingBag size={48} className="text-fg-secondary" />
      <Text size="sm" tone="muted">{emptyStateText}</Text>
      <Button onClick={onNavigateSetup} variant="primary">
        {actionText}
      </Button>
    </Card>
  )
}

export default function CurrentPackagePage() {
  const { t } = useTranslation('member')
  const [subscription, setSubscription] = useState<Subscription | null>(null)
  const [pkg, setPkg] = useState<Package | null>(null)
  const [payments, setPayments] = useState<Payment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [cancelTarget, setCancelTarget] = useState<Subscription | null>(null)
  const [cancelling, setCancelling] = useState(false)
  const [pkgModalOpen, setPkgModalOpen] = useState(false)

  const navigate = useNavigate()
  const location = useLocation()
  const user = useAuthStore((state) => state.user)
  const clearAuth = useAuthStore((state) => state.clearAuth)
  const setResolvedStatus = useSubscriptionStore((s) => s.setResolvedStatus)

  useEffect(() => {
    if (location.state?.justActivated) {
      toast.success(t('subscription.current.toastActivated'))
      window.history.replaceState({}, '')
    }
  }, [location.state?.justActivated, t])

  useEffect(() => {
    if (!user?.memberId) return
    const memberId = user.memberId

    void Promise.allSettled([
      subscriptionService.getByMember(memberId),
      paymentService.listByMember(memberId),
    ])
      .then(([subRes, payRes]) => {
        if (subRes.status === 'fulfilled') {
          const sorted = [...subRes.value].sort(
            (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          )
          const active = sorted.find((s) => isSubscriptionActive(s))
          const pending = sorted.find((s) => s.status === 'pending')
          const current = active ?? pending
          setSubscription(current ?? null)
          setResolvedStatus(Boolean(active), memberId)
          if (current?.packageId) {
            packageService
              .get(current.packageId)
              .then(setPkg)
              .catch(() => {})
          }
        } else {
          const status = (subRes.reason as { response?: { status?: number } })?.response?.status
          if (status === 401) {
            clearAuth()
            navigate('/login')
          }
          setError(t('subscription.current.errorLoad'))
        }
        if (payRes.status === 'fulfilled') {
          setPayments(payRes.value.slice(0, 3))
        }
      })
      .finally(() => setLoading(false))
  }, [user?.memberId, navigate, clearAuth, setResolvedStatus, t])

  async function handleCancel() {
    if (!cancelTarget || !user?.memberId) return
    setCancelling(true)
    try {
      await subscriptionService.cancel(cancelTarget.subscriptionId)
      setCancelTarget(null)
      setResolvedStatus(false, user.memberId)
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
          open={!!cancelTarget}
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
