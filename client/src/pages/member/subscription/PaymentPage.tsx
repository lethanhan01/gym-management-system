import { useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import type { Package } from '@/types/package'
import paymentService from '@/services/payment.service'
import type { PaymentMethod } from '@/types/payment'
import subscriptionService from '@/services/subscription.service'
import { useAuthStore } from '@/stores/authStore'
import { queryKeys } from '@/lib/query-keys'
import { useActivePackagesQuery } from '@/hooks/queries/useActivePackagesQuery'
import { Alert } from '@/components/ui/feedback'
import { Grid, Page, PageEmptyState, PageErrorState, PageHeader, PageSkeleton } from '@/components/ui/layout'
import type { PromotionCheckoutState } from '@/components/payment/PromotionCheckoutBox'
import { PaymentPackageCard } from './PaymentPackageCard'
import { PaymentCheckoutPanel } from './PaymentCheckoutPanel'

export default function PaymentPage() {
  const { t } = useTranslation(['member', 'common'])
  const queryClient = useQueryClient()
  const { data: packages = [], isLoading, isError, refetch } = useActivePackagesQuery()
  const [selected, setSelected] = useState<Package | null>(null)
  const [method, setMethod] = useState<PaymentMethod>('cash')
  const [paying, setPaying] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showPanel, setShowPanel] = useState(false)
  const [promoState, setPromoState] = useState<PromotionCheckoutState>({
    appliedPromoCode: null,
    preview: null,
    isFree: false,
  })
  const handlePromoChange = useCallback((next: PromotionCheckoutState) => {
    setPromoState(next)
  }, [])

  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)

  function handleSelect(pkg: Package) {
    setSelected(pkg)
    setShowPanel(true)
    setError(null)
  }

  async function handlePay() {
    if (!selected) return
    if (!isAuthenticated || !user?.memberId) {
      navigate('/login?returnTo=/member/payment')
      return
    }
    setPaying(true)
    setError(null)
    try {
      const sub = await subscriptionService.create(user.memberId, selected.packageId)
      await paymentService.create({
        memberId: Number(user.memberId),
        subscriptionId: Number(sub.subscriptionId),
        method: promoState.isFree ? 'cash' : method,
        amount: promoState.preview ? promoState.preview.finalAmount : Number(selected.price),
        ...(promoState.appliedPromoCode ? { promoCode: promoState.appliedPromoCode } : {}),
      })
      await queryClient.invalidateQueries({
        queryKey: queryKeys.subscription.member(user.memberId),
      })
      await queryClient.invalidateQueries({ queryKey: queryKeys.promotions.my() })
      navigate('/member', { state: { paymentSuccess: true } })
    } catch (err) {
      const e = err as { response?: { status?: number; data?: { message?: string } } }
      const status = e?.response?.status
      if (status === 401) {
        navigate('/login?returnTo=/member/payment')
      } else if (status === 409) {
        navigate('/member/subscription/current')
      } else {
        setError(e?.response?.data?.message || t('subscription.payment.errorPayment'))
      }
    } finally {
      setPaying(false)
    }
  }

  function renderPackageGrid() {
    if (isLoading) {
      return <PageSkeleton rows={4} />
    }
    if (isError) {
      return (
        <PageErrorState
          message={t('subscription.payment.errorLoadingPackages', {
            defaultValue: 'Không thể tải danh sách gói tập. Vui lòng thử lại.',
          })}
          onRetry={() => refetch()}
        />
      )
    }
    if (packages.length === 0) {
      return <PageEmptyState title={t('subscription.payment.emptyPackages')} />
    }

    return (
      <Grid cols={1} gap={6} className="md:grid-cols-3">
        {packages.map((pkg, idx) => (
          <PaymentPackageCard
            key={pkg.packageId}
            pkg={pkg}
            isSelected={selected?.packageId === pkg.packageId}
            isPopular={idx === 1}
            onSelect={handleSelect}
          />
        ))}
      </Grid>
    )
  }

  return (
    <Page>
      <PageHeader
        eyebrow="Gói Hội Viên"
        title={t('subscription.payment.headerTitle')}
        description={t('subscription.payment.headerSubtitle')}
      />

      <Alert
        tone="warning"
        title={t('common:paymentDemo.title')}
        description={t('common:paymentDemo.description')}
        className="mb-6"
      />

      <main>
        {renderPackageGrid()}

        <PaymentCheckoutPanel
          selected={selected}
          showPanel={showPanel}
          method={method}
          paying={paying}
          error={error}
          memberId={isAuthenticated && user?.memberId ? String(user.memberId) : undefined}
          promoState={promoState}
          onPromoChange={handlePromoChange}
          onClosePanel={() => setShowPanel(false)}
          onMethodChange={setMethod}
          onPay={handlePay}
        />
      </main>
    </Page>
  )
}
