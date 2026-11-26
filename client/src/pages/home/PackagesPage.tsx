import { useTranslation } from 'react-i18next'
import { Check } from 'lucide-react'
import HomeNavbar from '@/components/home/HomeNavbar'
import { ButtonLink } from '@/components/ui/actions'
import { Badge, Card } from '@/components/ui/data-display'
import { Box, Container, Flex, Grid } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'
import { cn } from '@/utils/cn'

export default function PackagesPage() {
  const { t } = useTranslation('home')

  const packages = [
    {
      tier: t('packages.basicTier'),
      price: '599K',
      hot: false,
      f: [
        t('packages.pageBasicFeature1'),
        t('packages.pageBasicFeature2'),
        t('packages.pageBasicFeature3'),
      ],
    },
    {
      tier: t('packages.premiumTier'),
      price: '999K',
      hot: true,
      f: [
        t('packages.pagePremiumFeature1'),
        t('packages.pagePremiumFeature2'),
        t('packages.pagePremiumFeature3'),
      ],
    },
    {
      tier: t('packages.eliteTier'),
      price: '1.9M',
      hot: false,
      f: [
        t('packages.pageEliteFeature1'),
        t('packages.pageEliteFeature2'),
        t('packages.pageEliteFeature3'),
      ],
    },
  ]

  return (
    <Box className="min-h-screen overflow-x-hidden bg-surface-base text-fg-primary font-body">
      <HomeNavbar />
      <Container as="main" padding="none" className="max-w-[1280px] px-10 py-28">
        <header className="mb-10">
          <h1 className="uppercase font-heading font-black text-fg-primary text-3xl md:text-4xl tracking-wider">
            {t('packages.pageTitle')}
          </h1>
          <p className="mt-4 max-w-2xl text-fg-secondary">
            {t('packages.pageSubtitle')}
          </p>
        </header>

        <Grid cols={1} mdCols={3} gap={6}>
          {packages.map((p) => (
            <Card
              key={p.tier}
              as="article"
              variant="compact"
              padding="lg"
              className={cn(
                'rounded-[40px] border border-line-subtle bg-surface-card flex flex-col justify-between transition-all duration-300 hover:-translate-y-1.5 shadow-sm hover:shadow-tone-sm',
                p.hot && 'border-action-accent ring-1 ring-action-accent/40 bg-action-accent-soft'
              )}
            >
              <Box>
                <Flex align="center" justify="between" gap={2}>
                  <Badge
                    tone={p.hot ? 'accent' : 'neutral'}
                    size="sm"
                    className="tracking-[0.2em] uppercase font-bold"
                  >
                    {p.tier}
                  </Badge>
                  {p.hot && (
                    <Badge tone="accent" size="xs" className="tracking-wider uppercase">
                      {t('packages.popular', { defaultValue: 'PHỔ BIẾN' })}
                    </Badge>
                  )}
                </Flex>

                <Flex align="baseline" gap={2} className="mt-5">
                  <Text className="text-4xl font-extrabold text-fg-primary tracking-tight">{p.price}</Text>
                  <Text className="text-sm text-fg-muted font-medium">{t('packages.perMonth')}</Text>
                </Flex>

                <ul className="mt-8 space-y-3.5">
                  {p.f.map((x) => (
                    <li key={x} className="flex items-start gap-3">
                      <Flex
                        align="center"
                        justify="center"
                        aria-hidden="true"
                        className="w-5 h-5 rounded-full bg-action-accent-soft border border-line-accent-subtle shrink-0 mt-0.5 text-action-accent"
                      >
                        <Check size={12} strokeWidth={2.5} />
                      </Flex>
                      <Text className="text-sm text-fg-secondary leading-relaxed">{x}</Text>
                    </li>
                  ))}
                </ul>
              </Box>

              <Box className="mt-10">
                <ButtonLink
                  to="/member/subscription/setup"
                  variant={p.hot ? 'primary' : 'outline'}
                  size="wide"
                  fullWidth
                >
                  {t('packages.registerBtn')}
                </ButtonLink>
              </Box>
            </Card>
          ))}
        </Grid>
      </Container>
    </Box>
  )
}
