import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import packageService, { type Package } from '@/services/package.service'
import subscriptionService from '@/services/subscription.service'
import { hasActiveSubscription } from '@/utils/subscription'
import { useSubscriptionStore } from '@/stores/subscriptionStore'
import trainerService, { type Trainer } from '@/services/trainer.service'
import { useAuthStore } from '@/stores/authStore'
import { Button } from '@/components/ui/actions'
import { Card } from '@/components/ui/data-display'
import { Page, PageHeader } from '@/components/ui/layout'
import { PackagePicker, PackagePickerSkeleton } from '@/components/subscription/PackagePicker'

export default function SubscriptionSetupPage() {
  const { t } = useTranslation('member')
  const [packages, setPackages] = useState<Package[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(false)
  const [checkingSubscription, setCheckingSubscription] = useState(true)
  const [selectedId, setSelectedId] = useState('')
  const [step, setStep] = useState<'pick-package' | 'pick-trainer'>('pick-package')
  const [trainers, setTrainers] = useState<Trainer[]>([])
  const [trainersLoading, setTrainersLoading] = useState(false)
  const [selectedTrainerId, setSelectedTrainerId] = useState('')
  const [retryCount, setRetryCount] = useState(0)
  const navigate = useNavigate()
  const user = useAuthStore(state => state.user)
  const subscriptionStatus = useSubscriptionStore((state) => state.status)
  const hasActiveSub = useSubscriptionStore((state) => state.hasActiveSub)
  const checkedMemberId = useSubscriptionStore((state) => state.checkedMemberId)
  const setResolvedStatus = useSubscriptionStore((state) => state.setResolvedStatus)

  useEffect(() => {
    const memberId = user?.memberId ? String(user.memberId) : null
    if (!memberId) {
      setCheckingSubscription(false)
      return
    }

    setCheckingSubscription(true)

    if (subscriptionStatus === 'success' && checkedMemberId === memberId) {
      if (hasActiveSub === true) {
        navigate('/member', { replace: true })
        return
      }
      setCheckingSubscription(false)
      return
    }

    let cancelled = false
    subscriptionService
      .getByMember(memberId)
      .then((subscriptions) => {
        if (cancelled) return
        const hasCurrentSubscription = hasActiveSubscription(subscriptions)
        setResolvedStatus(hasCurrentSubscription, memberId)
        if (hasCurrentSubscription) {
          navigate('/member', { replace: true })
          return
        }
        const pendingSub = subscriptions.find((item) => item.status === 'pending')
        if (pendingSub?.package) {
          navigate('/member/subscription/buy/payment', {
            replace: true,
            state: {
              packageId: pendingSub.packageId,
              packageName: pendingSub.package.name,
              price: Number(pendingSub.package.price),
              durationDays: pendingSub.package.durationDays,
              trainerId: pendingSub.trainerId,
              subscriptionId: pendingSub.subscriptionId,
            },
          })
        }
      })
      .catch(() => {
        // Stay on setup and allow package selection/retry UI to render.
      })
      .finally(() => {
        if (!cancelled) setCheckingSubscription(false)
      })

    return () => {
      cancelled = true
    }
  }, [
    checkedMemberId,
    hasActiveSub,
    navigate,
    retryCount,
    setResolvedStatus,
    subscriptionStatus,
    user?.memberId,
  ])

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setLoadError(false)

    packageService
      .list({ status: 'active' })
      .then(({ data }) => {
        if (cancelled) return
        setPackages(data)
        setLoadError(false)
        const defaultPackage = data[2] ?? data[data.length - 1]
        if (defaultPackage) setSelectedId(defaultPackage.packageId)
      })
      .catch(() => {
        if (cancelled) return
        setPackages([])
        setLoadError(true)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [retryCount])

  const selectedPackage = packages.find((item) => item.packageId === selectedId) ?? null
  const startDate = new Date()
  const endDate = selectedPackage
    ? new Date(startDate.getTime() + (Number(selectedPackage.durationDays) - 1) * 86_400_000)
    : null

  async function handleContinue() {
    if (!selectedPackage) return
    if (selectedPackage.includesPt) {
      setStep('pick-trainer')
      if (trainers.length === 0) {
        setTrainersLoading(true)
        try {
          setTrainers(await trainerService.list())
        } catch {
          proceedToPayment(undefined)
        } finally {
          setTrainersLoading(false)
        }
      }
    } else {
      proceedToPayment(undefined)
    }
  }

  function proceedToPayment(trainerId: string | undefined) {
    if (!selectedPackage) return
    navigate('/member/subscription/buy/payment', {
      state: {
        packageId: selectedPackage.packageId,
        packageName: selectedPackage.name,
        price: Number(selectedPackage.price),
        durationDays: Number(selectedPackage.durationDays),
        trainerId: trainerId ?? null,
      },
    })
  }

  if (step === 'pick-trainer') {
    return (
      <Page>
        <PageHeader
          eyebrow={t('subscription.setup.trainerEyebrow')}
          title={t('subscription.setup.trainerTitle')}
          description={t('subscription.setup.trainerDescription', { name: selectedPackage?.name ?? '' })}
          actions={
            <Button
              onClick={() => setStep('pick-package')}
              variant="outline-white"
            >
              {t('subscription.setup.backToPackages')}
            </Button>
          }
        />
        {trainersLoading ? (
          <div className="flex justify-center py-12">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-t-transparent border-action-accent" />
          </div>
        ) : (
          <main className="mx-auto flex max-w-md flex-col gap-3">
            {trainers.map((tr) => (
              <Button
                variant="plain"
                size="compact"
                key={tr.staffId}
                type="button"
                aria-pressed={selectedTrainerId === tr.staffId}
                onClick={() => setSelectedTrainerId((id) => (id === tr.staffId ? '' : tr.staffId))}
                className={`w-full rounded-2xl border px-5 py-4 text-left transition-colors ${
                  selectedTrainerId === tr.staffId
                    ? 'border-action-accent bg-action-primary/10'
                    : 'bg-surface-card border-border-default'
                }`}
              >
                <p className="text-sm font-semibold text-fg-primary">{tr.fullName}</p>
                <p className="mt-0.5 text-xs capitalize text-fg-secondary">{tr.position}</p>
              </Button>
            ))}
            <Button
              onClick={() => selectedTrainerId && proceedToPayment(selectedTrainerId)}
              disabled={!selectedTrainerId}
              variant="primary"
              className="mt-2 w-full disabled:opacity-40"
            >
              {t('subscription.setup.buttonContinue')}
            </Button>
          </main>
        )}
      </Page>
    )
  }

  return (
    <Page>
      <header className="text-center">
        <h1 className="font-anton text-[clamp(1.5rem,3vw,2.5rem)] leading-tight tracking-wide text-fg-primary">
          {t('subscription.setup.mainTitle')}
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-fg-muted">
          {t('subscription.setup.mainSubtitle')}
        </p>
      </header>
      {loading || checkingSubscription ? (
        <PackagePickerSkeleton />
      ) : loadError ? (
        <Card variant="compact" className="flex flex-col items-center justify-center gap-4 py-16 text-center">
          <p className="text-sm text-status-danger-fg">{t('subscription.setup.errorNetwork')}</p>
          <Button
            variant="outline-white"
            onClick={() => { setLoading(true); setLoadError(false); setCheckingSubscription(true); setRetryCount(c => c + 1) }}
          >
            {t('subscription.setup.buttonRetry')}
          </Button>
        </Card>
      ) : packages.length === 0 ? (
        <Card variant="compact" className="flex items-center justify-center py-16 text-sm text-fg-secondary">
          {t('subscription.setup.emptyPackages')}
        </Card>
      ) : (
        <PackagePicker
          packages={packages}
          selectedId={selectedId}
          onSelect={setSelectedId}
          startDate={startDate}
          endDate={endDate}
          endDateLabel={t('subscription.setup.endDateLabel')}
          onContinue={handleContinue}
        />
      )}
    </Page>
  )
}

