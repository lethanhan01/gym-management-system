import { Check, RotateCcw } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { formatDate } from '@/utils/date'
import { Button } from '@/components/ui/actions'
import { Box, Flex } from '@/components/ui/layout'
import type { WizardMode } from './renewal.types'

export function RenewalSuccessView({
  mode,
  memberName,
  packageName,
  newEndDate,
  onReset,
}: Readonly<{
  mode: WizardMode
  memberName: string
  packageName: string
  newEndDate: string
  onReset: () => void
}>) {
  const { t } = useTranslation('staff')
  const isNew = mode === 'new'
  return (
    <section className="flex flex-col items-center text-center py-12 space-y-5">
      <Flex align="center" justify="center" className="h-16 w-16 rounded-full bg-action-primary">
        <Check size={28} className="text-action-primary-fg" strokeWidth={2.5} />
      </Flex>
      <Box>
        <h2 className="text-xl font-bold text-fg-primary">
          {isNew ? t('renewal.successNew') : t('renewal.successRenew')}
        </h2>
        <p className="mt-1 text-fg-secondary text-sm">
          {t('renewal.successDesc', {
            packageName,
            memberName,
            action: isNew ? t('renewal.successActivated') : t('renewal.successRenewed'),
          })}
        </p>
        <p className="mt-1 text-sm text-fg-dim">
          {t('renewal.successExpiry', { date: formatDate(newEndDate) })}
        </p>
      </Box>
      <Button type="button" variant="primary" className="flex items-center gap-2" onClick={onReset}>
        <RotateCcw size={15} />
        {isNew ? t('renewal.resetNew') : t('renewal.resetRenew')}
      </Button>
    </section>
  )
}
