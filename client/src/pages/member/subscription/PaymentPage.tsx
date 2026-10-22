import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import {
  Check, Calendar, ChevronDown, UserCheck, UserX,
} from 'lucide-react'
import { type Package } from '@/services/package.service'
import paymentService, { type PaymentMethod } from '@/services/payment.service'
import subscriptionService from '@/services/subscription.service'
import { useAuthStore } from '@/stores/authStore'
import { useSubscriptionStore } from '@/stores/subscriptionStore'
import { useQueryClient } from '@tanstack/react-query'
import { queryKeys } from '@/lib/query-keys'
import { useActivePackagesQuery } from '@/hooks/queries/useActivePackagesQuery'
import { Button } from '@/components/ui/actions'
import { Badge, Card } from '@/components/ui/data-display'
import { Alert } from '@/components/ui/feedback'
import { Page, PageEmptyState, PageErrorState, PageHeader, PageSkeleton } from '@/components/ui/layout'
import { getPaymentMethodOptions } from '@/components/payment/payment-method-data'
import { formatVnd } from '@/utils/currency'
import { parsePackageBenefits } from '@/utils/package'

export default function PaymentPage() {
  const { t } = useTranslation('member')
  const queryClient = useQueryClient()
  const { data: packages = [], isLoading, isError, refetch } = useActivePackagesQuery()
  const [selected, setSelected] = useState<Package | null>(null)
  const [method, setMethod]     = useState<PaymentMethod>('cash')
  const [paying, setPaying]     = useState(false)
  const [error, setError]       = useState<string | null>(null)
  const [showPanel, setShowPanel] = useState(false)

  const navigate  = useNavigate()
  const user = useAuthStore(state => state.user)
  const isAuthenticated = useAuthStore(state => state.isAuthenticated)
  const setResolvedStatus = useSubscriptionStore((s) => s.setResolvedStatus)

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
        method,
        amount: Number(selected.price),
      })
      setResolvedStatus(true, user.memberId)
      await queryClient.invalidateQueries({
        queryKey: queryKeys.subscription.member(user.memberId),
      })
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
      return (
        <PageEmptyState
          title={t('subscription.payment.emptyPackages')}
        />
      )
    }

    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {packages.map((pkg, idx) => {
          const isSelected = selected?.packageId === pkg.packageId
          const isPopular  = idx === 1
          const benefits   = parsePackageBenefits(pkg.benefits)
          return (
            <Card
              key={pkg.packageId}
              as="article"
              onClick={() => handleSelect(pkg)}
              variant="interactive"
              className={`cursor-pointer transition-all relative ${isSelected ? 'is-selected ring-2 ring-action-accent' : ''} ${
                isPopular ? 'is-popular' : ''
              }`}
            >
              {isPopular && (
                <span className="absolute right-5 top-5 rounded-full border border-action-primary/30 bg-action-primary/10 px-2.5 py-0.5 text-[11px] font-semibold text-action-primary">
                  {t('subscription.payment.popularBadge')}
                </span>
              )}
              <p className="font-heading text-[22px] text-fg-primary mb-2">
                {pkg.name}
              </p>
              <p className="font-heading text-[34px] text-action-primary mb-1">
                {formatVnd(pkg.price)}
                <span className="font-sans text-sm font-normal text-fg-secondary"> {t('subscription.payment.perPackage')}</span>
              </p>
              <div className="flex items-center gap-3 mb-5">
                <div className="flex items-center gap-2 text-[13px] text-fg-secondary">
                  <Calendar size={14} />
                  <span>{t('subscription.payment.days', { count: pkg.durationDays })}</span>
                </div>
                {pkg.includesPt ? (
                  <Badge tone="success" size="xs" leftIcon={<UserCheck size={11} />}>
                    {t('subscription.payment.withPt')}
                  </Badge>
                ) : (
                  <Badge tone="neutral" size="xs" leftIcon={<UserX size={11} />}>
                    {t('subscription.payment.selfTrain')}
                  </Badge>
                )}
              </div>
              {benefits.length > 0 && (
                <ul className="flex flex-col gap-2 mb-6">
                  {benefits.map((b) => (
                    <li key={`pay-ben-${pkg.packageId}-${b}`} className="flex items-start gap-2 text-[13px] text-fg-secondary">
                      <Check size={14} className="text-action-accent shrink-0 mt-0.5" />
                      {b}
                    </li>
                  ))}
                </ul>
              )}
              <Button
                variant={isSelected ? 'primary' : 'outline-white'}
                fullWidth
                onClick={(e) => { e.stopPropagation(); handleSelect(pkg) }}
              >
                {isSelected ? t('subscription.payment.buttonSelected') : t('subscription.payment.buttonSelectThis')}
              </Button>
            </Card>
          )
        })}
      </div>
    )
  }

  return (
    <Page>
      <PageHeader
        eyebrow="Gói Hội Viên"
        title={t('subscription.payment.headerTitle')}
        description={t('subscription.payment.headerSubtitle')}
      />

      <main>
        {/* Package grid */}
        {renderPackageGrid()}

        {/* Payment panel */}
        <aside className={`mt-8 transition-all ${showPanel && selected ? 'block' : 'hidden'}`}>
          {selected && (
            <div className="bg-surface-card border border-border-default rounded-[32px] p-7">
              <div className="flex items-center justify-between mb-5">
                <h2 className="font-heading text-xl text-fg-primary">
                  {t('subscription.payment.panelTitle')}
                </h2>
                <Button
                  variant="icon"
                  size="sm"
                  onClick={() => setShowPanel(false)}
                  className="text-fg-secondary hover:text-fg-primary"
                  aria-label="Close"
                >
                  <ChevronDown size={20} />
                </Button>
              </div>

              {/* Selected package summary */}
              <div className="flex items-center justify-between mb-5 pb-5 border-b border-border-default">
                <div>
                  <p className="font-heading text-lg text-fg-primary">{selected.name}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <p className="text-[13px] text-fg-secondary mt-0.5">{t('subscription.payment.days', { count: selected.durationDays })}</p>
                    {selected.includesPt ? (
                      <Badge tone="success" size="xs" leftIcon={<UserCheck size={11} />}>
                        {t('subscription.payment.withPt')}
                      </Badge>
                    ) : (
                      <Badge tone="neutral" size="xs" leftIcon={<UserX size={11} />}>
                        {t('subscription.payment.selfTrain')}
                      </Badge>
                    )}
                  </div>
                </div>
                <p className="font-heading text-[22px] text-action-primary">{formatVnd(selected.price)}</p>
              </div>

              {/* Payment method */}
              <p className="text-[13px] text-fg-secondary mb-3">{t('subscription.payment.paymentMethodLabel')}</p>
              <div className="grid grid-cols-3 gap-3 mb-6">
                {getPaymentMethodOptions().map(opt => (
                  <Button
                    variant="plain"
                    size="compact"
                    key={opt.value}
                    type="button"
                    role="radio"
                    aria-checked={method === opt.value}
                    onClick={() => setMethod(opt.value)}
                    className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium transition-all ${
                      method === opt.value
                        ? 'border-action-primary bg-action-primary/10 text-action-primary ring-1 ring-action-primary'
                        : 'border-border-default bg-surface-card text-fg-secondary hover:text-fg-primary hover:border-border-hover'
                    }`}
                  >
                    <opt.Icon size={18} />
                    {opt.label}
                  </Button>
                ))}
              </div>

              {error && (
                <Alert tone="danger" description={error} className="mb-4" />
              )}

              <Button
                variant="primary"
                fullWidth
                onClick={handlePay}
                disabled={paying}
                loading={paying}
              >
                {t('subscription.payment.buttonPay', { price: formatVnd(selected.price) })}
              </Button>
            </div>
          )}
        </aside>
      </main>
    </Page>
  )
}

