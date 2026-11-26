import { memo } from 'react'
import { useTranslation } from 'react-i18next'
import { Check } from 'lucide-react'

import { ButtonLink } from '@/components/ui/actions'
import { Badge, Card } from '@/components/ui/data-display'
import { cn } from '@/utils/cn'

type Plan = { tier: string; price: string; unit: string; features: readonly string[]; hot: boolean }

/* ── Pricing ── */
export const PricingCard = memo(function PricingCard({ plan }: { plan: Plan }) {
  const { hot } = plan
  const { t } = useTranslation('home')
  return (
    <Card
      as="article"
      padding="none"
      className={cn(
        'relative rounded-[40px] p-5 sm:p-8 flex flex-col cursor-pointer h-full transition-all duration-300',
        hot
          ? 'border border-action-primary bg-action-primary text-action-primary-fg shadow-card'
          : 'border border-line-default bg-surface-card hover:border-action-accent hover:shadow-card focus-within:border-action-accent focus-within:shadow-card'
      )}
    >
      {hot && (
        <Badge
          tone="accent"
          size="sm"
          className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-5 py-1 font-bold uppercase tracking-widest shadow-lg"
        >
          {t('packages.popular')}
        </Badge>
      )}
      <div
        className={cn(
          'text-xs font-bold uppercase tracking-[0.25em] mb-4 font-body',
          hot ? 'text-action-primary-fg/65' : 'text-fg-muted'
        )}
      >
        {plan.tier}
      </div>
      <div className="flex items-baseline gap-2 mb-8">
        <span
          className={cn(
            'font-display text-[52px] leading-none',
            hot ? 'text-action-primary-fg-strong' : 'text-fg-primary'
          )}
        >
          {plan.price}
        </span>
        <span
          className={cn(
            'text-sm font-body',
            hot ? 'text-action-primary-fg/55' : 'text-fg-muted'
          )}
        >
          {plan.unit}
        </span>
      </div>
      <div className="flex flex-col gap-4 mb-10 flex-1">
        {plan.features.map((f) => (
          <div key={f} className="flex items-start gap-3">
            <div
              className={cn(
                'w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5',
                hot
                  ? 'bg-action-primary-soft text-action-primary-fg'
                  : 'bg-action-accent-soft text-action-accent'
              )}
            >
              <Check size={11} strokeWidth={2.5} />
            </div>
            <span
              className={cn(
                'text-sm leading-[1.55] font-body',
                hot ? 'text-action-primary-fg/85' : 'text-fg-secondary'
              )}
            >
              {f}
            </span>
          </div>
        ))}
      </div>
      <ButtonLink
        to="/packages"
        variant={hot ? 'dark' : 'outline-white'}
        size="wide"
        fullWidth
      >
        {t('packages.registerBtn')}
      </ButtonLink>
    </Card>
  )
})

export const PricingSection = memo(function PricingSection() {
  const { t } = useTranslation('home')

  const pricingPlans: Plan[] = [
    {
      tier: t('packages.basicTier'),
      price: '599K',
      unit: t('packages.perMonth'),
      features: [
        t('packages.basicFeature1'),
        t('packages.basicFeature2'),
        t('packages.basicFeature3'),
      ],
      hot: false,
    },
    {
      tier: t('packages.premiumTier'),
      price: '999K',
      unit: t('packages.perMonth'),
      features: [
        t('packages.premiumFeature1'),
        t('packages.premiumFeature2'),
        t('packages.premiumFeature3'),
        t('packages.premiumFeature4'),
        t('packages.premiumFeature5'),
      ],
      hot: true,
    },
    {
      tier: t('packages.eliteTier'),
      price: '1.9M',
      unit: t('packages.perMonth'),
      features: [
        t('packages.eliteFeature1'),
        t('packages.eliteFeature2'),
        t('packages.eliteFeature3'),
        t('packages.eliteFeature4'),
        t('packages.eliteFeature5'),
      ],
      hot: false,
    },
  ]

  return (
    <section className="w-full py-32 relative bg-surface-base">
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_50%_30%_at_50%_50%,var(--color-action-primary-soft),transparent_70%)]" />
      <div className="max-w-[1280px] mx-auto px-10 relative">
        <div className="text-center mb-20">
          <h2 className="uppercase mb-5 font-heading font-black text-fg-primary text-[clamp(2.5rem,6vw,4.75rem)] leading-[1.1]">{t('packages.sectionTitle')}</h2>
          <div className="h-1 w-24 rounded-full mx-auto bg-action-accent" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch mt-8">
          {pricingPlans.map((p) => (
            <PricingCard key={p.tier} plan={p} />
          ))}
        </div>
        <p className="text-center mt-12 font-body text-xs text-fg-muted">
          {t('packages.disclaimer')}
        </p>
      </div>
    </section>
  )
})
