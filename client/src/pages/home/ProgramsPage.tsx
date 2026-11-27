import { useTranslation } from 'react-i18next'
import HomeNavbar from '@/components/home/HomeNavbar'
import { ButtonLink } from '@/components/ui/actions'
import { Badge, Card, CardDescription, CardTitle } from '@/components/ui/data-display'
import { Box, Container, Flex, Grid } from '@/components/ui/layout'

export default function ProgramsPage() {
  const { t } = useTranslation('home')

  const programs = [
    {
      t: 'POWERLIFTING',
      d: t('programs.powerliftingSubtitle'),
    },
    {
      t: 'HIIT TRAINING',
      d: t('programs.hiitSubtitle'),
    },
    {
      t: t('programs.yogaName'),
      d: t('programs.yogaSubtitle'),
    },
  ]

  return (
    <Box className="min-h-screen overflow-x-hidden bg-surface-base text-fg-primary font-body">
      <HomeNavbar />
      <Container as="main" padding="none" className="max-w-[1280px] px-10 py-28">
        <header className="mb-10">
          <h1 className="uppercase font-heading font-black text-fg-primary text-3xl md:text-4xl tracking-wider">
            {t('programs.pageTitle')}
          </h1>
          <p className="mt-4 max-w-2xl text-fg-secondary">
            {t('programs.pageSubtitle')}
          </p>
        </header>

        <Grid cols={1} mdCols={3} gap={6}>
          {programs.map((x) => (
            <Card
              key={x.t}
              as="article"
              variant="compact"
              padding="lg"
              className="rounded-[40px] border border-line-subtle bg-surface-card transition-all duration-300 hover:-translate-y-1.5 hover:border-line-accent-hover shadow-sm hover:shadow-tone-sm flex flex-col justify-start"
            >
              <Box className="mb-3">
                <Badge tone="accent" size="sm" className="font-bold tracking-widest uppercase">
                  {x.t}
                </Badge>
              </Box>
              <CardTitle as="h2" size="md" className="mt-1 font-bold text-fg-primary text-lg sm:text-xl">
                {x.d.split('—')[0]}
              </CardTitle>
              <CardDescription className="mt-2.5 text-fg-secondary leading-relaxed">
                {x.d}
              </CardDescription>
            </Card>
          ))}
        </Grid>

        <Flex gap={4} wrap="wrap" className="mt-12">
          <ButtonLink
            to="/member/register"
            variant="primary"
            size="hero"
          >
            {t('programs.registerBtn')}
          </ButtonLink>
          <ButtonLink
            to="/contact"
            variant="outline"
            size="hero"
          >
            {t('programs.contactBtn')}
          </ButtonLink>
        </Flex>
      </Container>
    </Box>
  )
}
