import { memo } from 'react'
import { useTranslation } from 'react-i18next'
import { ChevronDown } from 'lucide-react'

import heroImage from '@/assets/cover_photo.webp'
import { ButtonLink } from '@/components/ui/actions'
import { Image } from '@/components/ui/data-display'
import { Box, Container, Flex } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'

const HERO_STATS_NUMBERS = ['2,500+', '15+', '98%'] as const

/* ── Hero ── */
export const HeroSection = memo(function HeroSection() {
  const { t } = useTranslation('home')

  const heroStatLabels = [
    t('hero.statsMembers'),
    t('hero.statsTrainers'),
    t('hero.statsSatisfied'),
  ]

  return (
    <section className="relative w-full min-h-screen flex items-center overflow-hidden">
      <Box aria-hidden="true" className="absolute inset-0">
        <Image
          src={heroImage}
          alt=""
          width={1920}
          height={1080}
          loading="eager"
          fit="cover"
          className="w-full h-full object-center brightness-[0.4] saturate-[0.75]"
          containerClassName="absolute inset-0"
        />
        <Box className="absolute inset-0 bg-gradient-to-t from-surface-base/70 to-transparent" />
      </Box>
      <Container padding="none" className="relative max-w-7xl px-10 w-full pt-24 pb-20">
        <Box className="max-w-[640px]">
          <Flex align="center" gap={3} className="mb-6">
            <Box aria-hidden="true" className="h-px w-10 rounded-full bg-action-accent" />
            <Text className="text-action-accent font-body text-xs font-bold tracking-[0.28em] uppercase">
              {t('hero.tagline')}
            </Text>
          </Flex>
          <h1 className="uppercase mb-6 font-heading font-black text-fg-primary text-[clamp(3.5rem,8.5vw,6.75rem)] leading-[1.15] tracking-[0.035em]">
            {t('hero.heading1')}
            <br />
            <Text className="text-action-accent">{t('hero.heading2')}</Text>
          </h1>
          <p className="mb-8 max-w-lg font-body text-lg text-fg-secondary leading-[1.75]">
            {t('hero.body')}
          </p>
          <Flex wrap="wrap" gap={4}>
            <ButtonLink to="/login" variant="primary" size="hero">{t('hero.ctaStart')}</ButtonLink>
            <ButtonLink to="/programs" variant="outline-white" size="hero">{t('hero.ctaLearnMore')}</ButtonLink>
          </Flex>
          <dl className="mt-14 flex gap-10 flex-wrap">
            {HERO_STATS_NUMBERS.map((n, i) => (
              <Box key={n}>
                <dd className="font-heading font-extrabold text-4xl text-action-accent leading-[1.1] tracking-[0.02em]">{n}</dd>
                <dt className="font-body text-xs text-fg-muted tracking-[0.12em] mt-1 uppercase">{heroStatLabels[i]}</dt>
              </Box>
            ))}
          </dl>
        </Box>
      </Container>
      <Flex
        direction="column"
        align="center"
        gap={2}
        aria-hidden="true"
        className="absolute bottom-8 left-1/2 -translate-x-1/2 opacity-35"
      >
        <Text className="font-body text-[10px] text-fg-primary tracking-[0.18em] uppercase">{t('hero.scrollDown')}</Text>
        <ChevronDown size={16} className="text-fg-primary" />
      </Flex>
    </section>
  )
})
