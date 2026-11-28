import { memo } from 'react'
import { useTranslation } from 'react-i18next'
import { Check } from 'lucide-react'

import { ButtonLink } from '@/components/ui/actions'
import { Badge, Card } from '@/components/ui/data-display'
import { Box, Container, Flex, Grid } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'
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
          tone="neutral"
          emphasis="solid"
          size="sm"
          className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-5 py-1 font-bold uppercase tracking-widest shadow-lg bg-surface-base text-fg-primary border border-line-default"
        >
          {t('packages.popular')}
        </Badge>
      )}
      <h3
        className={cn(
          'text-xs font-bold uppercase tracking-[0.25em] mb-4 font-body',
          hot ? 'text-action-primary-fg-strong' : 'text-fg-muted'
        )}
      >
        {plan.tier}
      </h3>
      <Flex align="baseline" gap={2} className="mb-8">
        <Text
          className={cn(
            'font-heading font-black text-5xl leading-none tracking-tight',
            hot ? 'text-action-primary-fg-strong' : 'text-fg-primary'
          )}
        >
          {plan.price}
        </Text>
        <Text
          className={cn(
            'text-sm font-body',
            hot ? 'text-action-primary-fg' : 'text-fg-muted'
          )}
        >
          {plan.unit}
        </Text>
      </Flex>
      <ul className="flex flex-col gap-4 mb-10 flex-1">
        {plan.features.map((f) => (
          <li key={f} className="flex items-start gap-3">
            <Flex
              align="center"
              justify="center"
              aria-hidden="true"
              className={cn(
                'w-5 h-5 rounded-full shrink-0 mt-0.5',
                hot
                  ? 'bg-action-primary-soft text-action-primary-fg'
                  : 'bg-action-accent-soft text-action-accent'
              )}
            >
              <Check size={11} strokeWidth={2.5} />
            </Flex>
            <Text
              className={cn(
                'text-sm leading-[1.55] font-body',
                hot ? 'text-action-primary-fg' : 'text-fg-secondary'
              )}
            >
              {f}
            </Text>
          </li>
        ))}
      </ul>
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
      <Box
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_50%_30%_at_50%_50%,var(--color-action-primary-soft),transparent_70%)]"
      />
      <Container padding="none" className="max-w-[1280px] px-10 relative">
        <header className="text-center mb-20">
          <h2 className="uppercase mb-5 font-heading font-black text-fg-primary text-[clamp(2.5rem,6vw,4.75rem)] leading-[1.1]">{t('packages.sectionTitle')}</h2>
          <Box aria-hidden="true" className="h-1 w-24 rounded-full mx-auto bg-action-accent" />
        </header>
        <Grid cols={1} mdCols={3} gap={6} className="items-stretch mt-8">
          {pricingPlans.map((p) => (
            <PricingCard key={p.tier} plan={p} />
          ))}
        </Grid>
        <p className="text-center mt-12 font-body text-xs text-fg-muted">
          {t('packages.disclaimer')}
        </p>
      </Container>
    </section>
  )
})
