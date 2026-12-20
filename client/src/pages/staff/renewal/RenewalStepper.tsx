import { Check } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Box, Flex } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'
import { stepToNumber, type WizardMode, type WizardStep } from './renewal.types'

export function RenewalStepper({
  step,
  mode,
}: Readonly<{ step: WizardStep; mode: WizardMode | null }>) {
  const { t } = useTranslation('staff')
  const current = stepToNumber(step)
  const steps = [
    { n: 1, label: t('renewal.step1Label') },
    { n: 2, label: mode === 'new' ? t('renewal.step2LabelNew') : t('renewal.step2LabelRenew') },
    { n: 3, label: t('renewal.step3Label') },
  ]
  return (
    <ol className="flex items-center gap-0 mb-8">
      {steps.map((s, i) => {
        const done = current > s.n
        const active = current === s.n
        let circleClass = 'border border-line-subtle text-fg-dim'
        if (done) {
          circleClass = 'bg-action-primary text-action-primary-fg'
        } else if (active) {
          circleClass = 'ring-2 ring-action-primary text-action-primary'
        }

        let labelClass = 'text-fg-dim'
        if (active) {
          labelClass = 'text-action-accent'
        } else if (done) {
          labelClass = 'text-fg-secondary'
        }

        return (
          <li key={s.n} className="flex items-center flex-1 last:flex-none">
            <Flex direction="column" align="center" className="gap-1.5">
              <Flex
                align="center"
                justify="center"
                className={[
                  'h-9 w-9 rounded-full text-sm font-bold transition-colors',
                  circleClass,
                ].join(' ')}
              >
                {done ? <Check size={16} strokeWidth={2.5} /> : s.n}
              </Flex>
              <Text as="span" className={['text-xs font-medium whitespace-nowrap', labelClass].join(' ')}>
                {s.label}
              </Text>
            </Flex>
            {i < steps.length - 1 && (
              <Box
                aria-hidden="true"
                className={[
                  'flex-1 h-px mx-3 mb-5',
                  done ? 'bg-action-primary' : 'bg-line-subtle',
                ].join(' ')}
              />
            )}
          </li>
        )
      })}
    </ol>
  )
}
