import { Check, CreditCard, Dumbbell, User } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/utils/cn'

export function RegisterStepIndicator({ current }: Readonly<{ current: number }>) {
  const { t } = useTranslation('staff')

  const steps = [
    { n: 1, label: t('members.register.step1Label'), icon: User },
    { n: 2, label: t('members.register.step2Label'), icon: Dumbbell },
    { n: 3, label: t('members.register.step3Label'), icon: CreditCard },
  ]

  return (
    <div className="mb-8 flex items-center gap-0">
      {steps.map((s, i) => {
        const done = current > s.n
        const active = current === s.n
        return (
          <div key={s.n} className="flex flex-1 items-center last:flex-none">
            <div className="flex flex-col items-center gap-1.5">
              <div
                className={cn(
                  'flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold transition-colors',
                  done
                    ? 'bg-action-primary text-action-primary-fg'
                    : active
                      ? 'ring-2 ring-action-primary bg-transparent text-action-primary'
                      : 'border border-line-subtle bg-transparent text-fg-dim'
                )}
              >
                {done ? <Check size={16} strokeWidth={2.5} /> : s.n}
              </div>
              <span
                className={cn(
                  'whitespace-nowrap text-xs font-medium',
                  active ? 'text-action-accent' : done ? 'text-fg-secondary' : 'text-fg-dim'
                )}
              >
                {s.label}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div
                className={cn(
                  'mx-3 mb-5 h-px flex-1',
                  done ? 'bg-action-primary' : 'bg-line-subtle'
                )}
              />
            )}
          </div>
        )
      })}
    </div>
  )
}
