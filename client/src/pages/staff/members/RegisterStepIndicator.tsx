import { Check, CreditCard, Dumbbell, User } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Box, Flex } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'
import { cn } from '@/utils/cn'

export function RegisterStepIndicator({ current }: Readonly<{ current: number }>) {
  const { t } = useTranslation('staff')

  const steps = [
    { n: 1, label: t('members.register.step1Label'), icon: User },
    { n: 2, label: t('members.register.step2Label'), icon: Dumbbell },
    { n: 3, label: t('members.register.step3Label'), icon: CreditCard },
  ]

  return (
    <Flex as="ol" align="center" gap={0} className="mb-8">
      {steps.map((s, i) => {
        const done = current > s.n
        const active = current === s.n
        return (
          <Flex key={s.n} as="li" align="center" className="flex-1 last:flex-none">
            <Flex direction="column" align="center" className="gap-1.5">
              <Flex
                align="center"
                justify="center"
                className={cn(
                  'h-9 w-9 rounded-full text-sm font-bold transition-colors',
                  done
                    ? 'bg-action-primary text-action-primary-fg'
                    : active
                      ? 'ring-2 ring-action-primary bg-transparent text-action-primary'
                      : 'border border-line-subtle bg-transparent text-fg-dim'
                )}
              >
                {done ? <Check size={16} strokeWidth={2.5} /> : s.n}
              </Flex>
              <Text
                size="xs"
                weight="medium"
                className={cn(
                  'whitespace-nowrap',
                  active ? 'text-action-accent' : done ? 'text-fg-secondary' : 'text-fg-dim'
                )}
              >
                {s.label}
              </Text>
            </Flex>
            {i < steps.length - 1 && (
              <Box
                aria-hidden="true"
                className={cn(
                  'mx-3 mb-5 h-px flex-1',
                  done ? 'bg-action-primary' : 'bg-line-subtle'
                )}
              />
            )}
          </Flex>
        )
      })}
    </Flex>
  )
}
