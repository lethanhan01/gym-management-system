import { useEffect, useState, type ReactNode } from 'react'
import { Check, ChevronRight, UserRound } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { TrainerStudentSummary } from '@/types/member'
import type { Package } from '@/types/package'
import trainerService from '@/services/trainer.service'
import type { Trainer } from '@/types/trainer'
import { Button } from '@/components/ui/actions'
import { Card } from '@/components/ui/data-display'
import { PageEmptyState, PageErrorState, PageSkeleton } from '@/components/ui/layout'

export function RenewalTrainerStep({
  member,
  selectedPackage,
  onBack,
  onSelect,
}: Readonly<{
  member: TrainerStudentSummary
  selectedPackage: Package
  onBack: () => void
  onSelect: (trainer: Trainer) => void
}>) {
  const { t } = useTranslation('staff')
  const [trainers, setTrainers] = useState<Trainer[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selected, setSelected] = useState<Trainer | null>(null)

  useEffect(() => {
    trainerService
      .list()
      .then(setTrainers)
      .catch(() => setError(t('renewal.loadTrainersFailed')))
      .finally(() => setLoading(false))
  }, [t])

  let trainersContent: ReactNode
  if (loading) {
    trainersContent = <PageSkeleton rows={4} />
  } else if (error) {
    trainersContent = <PageErrorState message={error} />
  } else if (trainers.length === 0) {
    trainersContent = (
      <PageEmptyState title={t('renewal.noPt')} description={t('renewal.noPtDesc')} />
    )
  } else {
    trainersContent = (
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {trainers.map((trainer) => {
          const isSelected = selected?.staffId === trainer.staffId
          return (
            <Card
              key={trainer.staffId}
              variant="interactive"
              onClick={() => setSelected(trainer)}
              className={[
                'text-left p-5 space-y-1 transition-all',
                isSelected ? 'border-primary bg-primary/10' : '',
              ].join(' ')}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="font-bold text-fg-primary">{trainer.fullName}</div>
                {isSelected && (
                  <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-action-primary">
                    <Check size={12} className="text-action-primary-fg" strokeWidth={2.5} />
                  </div>
                )}
              </div>
              <div className="text-sm text-fg-secondary capitalize">{trainer.position}</div>
            </Card>
          )
        })}
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="rogym-card rogym-card--compact p-5 flex items-center gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <UserRound size={22} />
        </div>
        <div className="flex-1">
          <div className="font-bold text-fg-primary">{member.fullName}</div>
          <div className="text-sm text-fg-dim">
            {t('renewal.packageLabel', { name: selectedPackage.name })}
          </div>
        </div>
        <span className="shrink-0 text-xs font-medium px-2 py-0.5 rounded-full border border-action-accent text-action-accent">
          {t('renewal.hasPt')}
        </span>
      </div>

      <p className="text-sm text-fg-secondary px-1">{t('renewal.ptRequired')}</p>

      {trainersContent}

      <div className="flex justify-between">
        <Button type="button" variant="outline" onClick={onBack}>
          {t('renewal.back')}
        </Button>
        <Button
          type="button"
          variant="primary"
          className="flex items-center gap-2"
          disabled={!selected}
          onClick={() => selected && onSelect(selected)}
        >
          {t('renewal.proceedPayment')} <ChevronRight size={16} />
        </Button>
      </div>
    </div>
  )
}
