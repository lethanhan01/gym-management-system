import { useEffect, useState, type ReactNode } from 'react'
import { Check, ChevronRight, UserRound } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { TrainerStudentSummary } from '@/types/member'
import type { Package } from '@/types/package'
import trainerService from '@/services/trainer.service'
import type { Trainer } from '@/types/trainer'
import { Button } from '@/components/ui/actions'
import { Card } from '@/components/ui/data-display'
import { Box, Flex, Grid, PageEmptyState, PageErrorState, PageSkeleton } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'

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
      <Grid gap={3} smCols={2} lgCols={3}>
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
              <Flex align="center" justify="between" gap={2}>
                <p className="font-bold text-fg-primary">{trainer.fullName}</p>
                {isSelected && (
                  <Flex align="center" justify="center" className="h-5 w-5 shrink-0 rounded-full bg-action-primary">
                    <Check size={12} className="text-action-primary-fg" strokeWidth={2.5} />
                  </Flex>
                )}
              </Flex>
              <p className="text-sm text-fg-secondary capitalize">{trainer.position}</p>
            </Card>
          )
        })}
      </Grid>
    )
  }

  return (
    <section className="space-y-4">
      <header className="rogym-card rogym-card--compact p-5 flex items-center gap-4">
        <Flex align="center" justify="center" className="h-12 w-12 shrink-0 rounded-xl bg-primary/10 text-primary">
          <UserRound size={22} />
        </Flex>
        <Box className="flex-1">
          <p className="font-bold text-fg-primary">{member.fullName}</p>
          <p className="text-sm text-fg-dim">
            {t('renewal.packageLabel', { name: selectedPackage.name })}
          </p>
        </Box>
        <Text as="span" className="shrink-0 text-xs font-medium px-2 py-0.5 rounded-full border border-action-accent text-action-accent">
          {t('renewal.hasPt')}
        </Text>
      </header>

      <p className="text-sm text-fg-secondary px-1">{t('renewal.ptRequired')}</p>

      {trainersContent}

      <footer className="flex justify-between">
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
      </footer>
    </section>
  )
}
