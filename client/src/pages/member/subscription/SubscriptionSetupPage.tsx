import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import packageService from '@/services/package.service'
import type { Package } from '@/types/package'
import { useActiveSubscription } from '@/hooks/queries/useSubscriptionQueries'
import trainerService from '@/services/trainer.service'
import type { Trainer } from '@/types/trainer'
import { useAuthStore } from '@/stores/authStore'
import { Button } from '@/components/ui/actions'
import { Card } from '@/components/ui/data-display'
import { Page } from '@/components/ui/layout'
import { PackagePicker, PackagePickerSkeleton } from '@/components/subscription/PackagePicker'
import { TrainerPickerStep } from './TrainerPickerStep'

export default function SubscriptionSetupPage() {
  const { t } = useTranslation('member')
  const user = useAuthStore((state) => state.user)
  const [packages, setPackages] = useState<Package[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(false)
  const [selectedId, setSelectedId] = useState('')
  const [step, setStep] = useState<'pick-package' | 'pick-trainer'>('pick-package')
  const [trainers, setTrainers] = useState<Trainer[]>([])
  const [trainersLoading, setTrainersLoading] = useState(false)
  const [selectedTrainerId, setSelectedTrainerId] = useState('')
  const [retryCount, setRetryCount] = useState(0)
  const navigate = useNavigate()

  const { hasActiveSub, subscriptions, isLoading: checkingSubscription } = useActiveSubscription()

  useEffect(() => {
    if (hasActiveSub === true) {
      navigate('/member', { replace: true })
      return
    }

    const pendingSub = subscriptions.find((s) => s.status === 'pending' && s.package)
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
  }, [hasActiveSub, navigate, subscriptions])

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

  if (step === 'pick-trainer') {
    return (
      <TrainerPickerStep
        selectedPackage={selectedPackage}
        trainers={trainers}
        trainersLoading={trainersLoading}
        selectedTrainerId={selectedTrainerId}
        onSelectTrainerId={setSelectedTrainerId}
        onBack={() => setStep('pick-package')}
        onContinue={proceedToPayment}
      />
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
            onClick={() => {
              setLoading(true)
              setLoadError(false)
              setRetryCount((c) => c + 1)
            }}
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
