import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/actions'
import { Spinner } from '@/components/shared/spinner'
import { Box, Page, PageHeader } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'
import { type Package } from '@/services/package.service'
import { type Trainer } from '@/services/trainer.service'

interface TrainerPickerStepProps {
  selectedPackage: Package | null
  trainers: Trainer[]
  trainersLoading: boolean
  selectedTrainerId: string
  onSelectTrainerId: (id: string) => void
  onBack: () => void
  onContinue: (trainerId: string) => void
}

export function TrainerPickerStep({
  selectedPackage,
  trainers,
  trainersLoading,
  selectedTrainerId,
  onSelectTrainerId,
  onBack,
  onContinue,
}: TrainerPickerStepProps) {
  const { t } = useTranslation('member')

  return (
    <Page>
      <PageHeader
        eyebrow={t('subscription.setup.trainerEyebrow')}
        title={t('subscription.setup.trainerTitle')}
        description={t('subscription.setup.trainerDescription', {
          name: selectedPackage?.name ?? '',
        })}
        actions={
          <Button onClick={onBack} variant="outline-white">
            {t('subscription.setup.backToPackages')}
          </Button>
        }
      />
      {trainersLoading ? (
        <Box className="flex justify-center py-12">
          <Spinner size={32} />
        </Box>
      ) : (
        <main className="mx-auto flex max-w-md flex-col gap-3">
          {trainers.map((tr) => (
            <Button
              variant="plain"
              size="compact"
              key={tr.staffId}
              type="button"
              aria-pressed={selectedTrainerId === tr.staffId}
              onClick={() => onSelectTrainerId(selectedTrainerId === tr.staffId ? '' : tr.staffId)}
              className={`w-full rounded-2xl border px-5 py-4 text-left transition-colors ${
                selectedTrainerId === tr.staffId
                  ? 'border-action-accent bg-action-primary/10'
                  : 'bg-surface-card border-border-default'
              }`}
            >
              <Text size="sm" weight="semibold" className="text-fg-primary">
                {tr.fullName}
              </Text>
              <Text size="xs" tone="muted" className="mt-0.5 capitalize">
                {tr.position}
              </Text>
            </Button>
          ))}
          <Button
            onClick={() => selectedTrainerId && onContinue(selectedTrainerId)}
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
