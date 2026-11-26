import { memo } from 'react'
import { useTranslation } from 'react-i18next'
import { ChevronDown } from 'lucide-react'

import heroImage from '@/assets/cover_photo.webp'
import { ButtonLink } from '@/components/ui/actions'
import { Image } from '@/components/ui/data-display'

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
      <div className="absolute inset-0">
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
        <div className="absolute inset-0 bg-gradient-to-t from-surface-base/70 to-transparent" />
      </div>
      <div className="relative max-w-7xl mx-auto px-10 w-full pt-24 pb-20">
        <div className="max-w-[640px]">
          <div className="flex items-center gap-3 mb-6">
            <div className="h-px w-10 rounded-full bg-action-accent" />
            <span className="text-action-accent font-body text-xs font-bold tracking-[0.28em] uppercase">{t('hero.tagline')}</span>
          </div>
          <h1 className="uppercase mb-6 font-heading font-black text-fg-primary text-[clamp(3.5rem,8.5vw,6.75rem)] leading-[1.15] tracking-[0.035em]">
            {t('hero.heading1')}
            <br />
            <span className="text-action-accent">{t('hero.heading2')}</span>
          </h1>
          <p className="mb-8 max-w-lg font-body text-lg text-fg-secondary leading-[1.75]">
            {t('hero.body')}
          </p>
          <div className="flex flex-wrap gap-4">
            <ButtonLink to="/login" variant="primary" size="hero">{t('hero.ctaStart')}</ButtonLink>
            <ButtonLink to="/programs" variant="outline-white" size="hero">{t('hero.ctaLearnMore')}</ButtonLink>
          </div>
          <div className="mt-14 flex gap-10 flex-wrap">
            {HERO_STATS_NUMBERS.map((n, i) => (
              <div key={n}>
                <div className="font-heading text-4xl text-action-accent leading-[1.1] tracking-[0.02em]">{n}</div>
                <div className="font-body text-xs text-fg-muted tracking-[0.12em] mt-1 uppercase">{heroStatLabels[i]}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 opacity-35">
        <span className="font-body text-[10px] text-fg-primary tracking-[0.18em] uppercase">{t('hero.scrollDown')}</span>
        <ChevronDown size={16} className="text-fg-primary" />
      </div>
    </section>
  )
})
