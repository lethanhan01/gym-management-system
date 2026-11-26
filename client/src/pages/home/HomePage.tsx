import { memo } from 'react'
import { useTranslation } from 'react-i18next'
import {
  Dumbbell,
  Zap,
  Users,
  Clock,
  Apple,
  Trophy,
  ArrowRight,
  Check,
  ChevronDown,
  Instagram,
  Facebook,
  Youtube,
  type LucideIcon,
} from 'lucide-react'

import heroImage from '@/assets/cover_photo.webp'
import powerlift from '@/assets/powerlifting.jpg'
import hiit from '@/assets/hiittraining.jpg'
import pt1 from '@/assets/trainer1.jpg'
import pt2 from '@/assets/trainer2.jpg'
import pt3 from '@/assets/trainer3.jpg'
import HomeNavbar from '@/components/home/HomeNavbar'
import { Button, ButtonAnchor, ButtonLink } from '@/components/ui/actions'
import { Badge, Card, Image } from '@/components/ui/data-display'
import { cn } from '@/utils/cn'

type TrainingCardProps = {
  img: string
  tag: string
  title: string
  desc: string
  width: number
  height: number
}

type CoachCardProps = {
  img: string
  name: string
  role: string
  bio: string
  width: number
  height: number
}

type Plan = { tier: string; price: string; unit: string; features: readonly string[]; hot: boolean }

const HERO_STATS_NUMBERS = ['2,500+', '15+', '98%'] as const

const FEATURE_ICONS: LucideIcon[] = [Dumbbell, Users, Clock, Trophy, Zap, Apple]

const MARQUEE_GROUPS = [0, 1] as const


const SOCIAL_LINKS: [LucideIcon, string][] = [
  [Facebook, 'Facebook'],
  [Instagram, 'Instagram'],
  [Youtube, 'YouTube'],
]

const FOOTER_PROGRAM_LINKS = ['Powerlifting', 'HIIT Training', 'Yoga', 'Boxing', 'Strength']


/* ── Hero ── */
const HeroSection = memo(function HeroSection() {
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

/* ── Feature marquee ── */
const FeatureBar = memo(function FeatureBar() {
  const { t } = useTranslation('home')

  const featureTexts = [
    t('features.equipment'),
    t('features.trainers'),
    t('features.hours'),
    t('features.community'),
    t('features.results'),
    t('features.nutrition'),
  ]

  return (
    <div className="rogym-marquee w-full overflow-hidden py-5 border-y bg-action-primary border-black/10">
      <div className="rogym-marquee__track">
        {MARQUEE_GROUPS.map((groupIndex) => (
          <div key={groupIndex} className="rogym-marquee__group" aria-hidden={groupIndex === 1}>
            {FEATURE_ICONS.map((Icon, idx) => (
              <span
                key={`${groupIndex}-${featureTexts[idx]}`}
                className="flex items-center gap-3 font-bold text-sm uppercase tracking-[0.18em] text-action-primary-fg-strong font-body"
              >
                <Icon size={15} className="text-action-primary-fg-strong" strokeWidth={2.5} />
                {featureTexts[idx]}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
})

/* ── Training card ── */
const TrainingCard = memo(function TrainingCard({ img, tag, title, desc, width, height }: TrainingCardProps) {
  const { t } = useTranslation('home')
  return (
    <div className="group relative rounded-[40px] overflow-hidden cursor-pointer h-125 border border-line-subtle shadow-glass transition-all duration-300 hover:border-action-accent hover:shadow-card focus-within:border-action-accent focus-within:shadow-card">
      <Image
        src={img}
        alt={title}
        width={width}
        height={height}
        loading="lazy"
        fit="cover"
        className="w-full h-full brightness-50 saturate-[0.7] transition-transform duration-500 ease-out will-change-transform group-hover:scale-105 group-focus-within:scale-105"
        containerClassName="absolute inset-0"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-surface-base/95 via-surface-base/35 to-transparent" />
      <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-8">
        <div className="mb-3">
          <Badge tone="accent" size="sm" className="font-bold tracking-widest uppercase">
            {tag}
          </Badge>
        </div>
        <div className="uppercase mb-3 font-heading text-3xl sm:text-4xl text-fg-primary leading-tight tracking-wider">{title}</div>
        <p className="font-body text-sm text-fg-secondary leading-relaxed">{desc}</p>
        <ButtonLink
          to="/programs"
          variant="text-accent"
          rightIcon={<ArrowRight size={14} className="text-action-accent" />}
          className="mt-4 p-0 text-sm font-bold uppercase tracking-widest inline-flex items-center"
        >
          {t('programs.detail')}
        </ButtonLink>
      </div>
    </div>
  )
})

/* ── Training section ── */
const TrainingSection = memo(function TrainingSection() {
  const { t } = useTranslation('home')

  const trainingPrograms: TrainingCardProps[] = [
    {
      img: powerlift,
      tag: 'ELITE POWER',
      title: 'POWERLIFTING',
      desc: t('programs.powerliftingDesc'),
      width: 1080,
      height: 1920,
    },
    {
      img: hiit,
      tag: 'FAT BURNER',
      title: 'HIIT TRAINING',
      desc: t('programs.hiitDesc'),
      width: 1080,
      height: 1920,
    },
  ]

  const extraPrograms: [LucideIcon, string, string][] = [
    [Dumbbell, t('programs.strengthName'), t('programs.strengthDesc')],
    [Zap, t('programs.yogaName'), t('programs.yogaDesc')],
    [Trophy, t('programs.boxingName'), t('programs.boxingDesc')],
  ]

  return (
    <section className="w-full py-32 relative bg-surface-base border-y border-line-subtle">
      <div className="max-w-[1280px] mx-auto px-10">
        <div className="flex items-end justify-between mb-16 flex-wrap gap-6">
          <div>
            <div className="text-xs font-bold uppercase tracking-[0.3em] mb-4 text-action-accent font-body">
              {t('programs.sectionLabel')}
            </div>
            <h2 className="uppercase font-heading font-black text-fg-primary text-[clamp(2.5rem,6vw,4.75rem)] leading-[1.1]">
              {t('programs.heading1')}
              <br />
              {t('programs.heading2')}
            </h2>
          </div>
          <div className="h-1 w-32 rounded-full bg-action-accent" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-8 mb-4 md:mb-8">
          {trainingPrograms.map((program) => (
            <TrainingCard key={program.title} {...program} />
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {extraPrograms.map(([Icon, name, desc]) => (
            <Card
              as="article"
              padding="none"
              key={name}
              className="border border-line-accent-subtle rounded-2xl p-6 bg-surface-card hover:bg-surface-card-hover hover:border-line-accent-hover hover:shadow-glass focus-within:border-line-accent-hover focus-within:bg-surface-card-hover focus-within:shadow-glass transition-all duration-300 cursor-pointer"
            >
              <div className="mb-3 w-10 h-10 rounded-xl flex items-center justify-center bg-action-accent-soft">
                <Icon size={20} className="text-action-accent" strokeWidth={2} />
              </div>
              <div className="font-semibold mb-1 text-fg-primary font-body text-[15px]">{name}</div>
              <div className="text-fg-secondary font-body text-xs leading-normal">{desc}</div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
})

/* ── Coach card ── */
const CoachCard = memo(function CoachCard({ img, name, role, bio, width, height }: CoachCardProps) {
  return (
    <div className="group relative cursor-pointer pb-20 sm:pb-24">
      <div className="rounded-[40px] aspect-4/5 border border-line-subtle overflow-hidden relative shadow-glass transition-all duration-300 group-hover:border-action-accent group-hover:shadow-card group-focus-within:border-action-accent group-focus-within:shadow-card">
        <div className="absolute inset-0 rounded-[40px] bg-action-primary-soft mix-blend-saturation" />
        <Image
          src={img}
          alt={name}
          width={width}
          height={height}
          loading="lazy"
          fit="cover"
          className="w-full h-full transition-transform duration-500 ease-out will-change-transform group-hover:scale-105 group-focus-within:scale-105"
          containerClassName="w-full h-full"
        />
        <div className="absolute inset-0 rounded-[40px] bg-gradient-to-t from-action-primary-soft to-transparent opacity-0 transition-opacity duration-300 ease-out group-hover:opacity-100 group-focus-within:opacity-100" />
      </div>
      <div className="text-center mt-5">
        <div className="uppercase font-heading text-2xl text-fg-on-inverse leading-tight tracking-wide">{name}</div>
        <div className="font-semibold uppercase tracking-wider mt-1 font-body text-xs text-action-primary">{role}</div>
        <div className="mt-1.5 font-body text-xs text-fg-on-inverse-muted leading-normal">{bio}</div>
      </div>
    </div>
  )
})

/* ── Coaches section ── */
const CoachSection = memo(function CoachSection() {
  const { t } = useTranslation('home')

  const coaches: CoachCardProps[] = [
    { img: pt1, name: 'PHAM YEN NHI', role: 'MASTER POWERLIFTER', bio: t('trainers.phamYenNhiBio'), width: 1179, height: 1470 },
    { img: pt2, name: 'TRINH VAN MINH', role: 'HIIT SPECIALIST', bio: t('trainers.trinhVanMinhBio'), width: 736, height: 1104 },
    { img: pt3, name: 'LE THANH AN', role: 'STRENGTH COACH', bio: t('trainers.lethanhAnBio'), width: 634, height: 951 },
  ]

  return (
    <section className="w-full py-32 bg-surface-inverse relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_60%_40%_at_50%_0%,var(--color-action-primary-soft),transparent_70%)]" />
      <div className="max-w-[1280px] mx-auto px-10 relative">
        <div className="text-center mb-20">
          <h2 className="uppercase mb-5 font-heading font-black text-fg-on-inverse text-[clamp(2.75rem,6.5vw,5.5rem)] leading-[1.15] tracking-[0.035em]">{t('trainers.sectionTitle')}</h2>
          <p className="uppercase font-semibold tracking-[0.15em] opacity-50 font-body text-[15px] text-fg-on-inverse">
            {t('trainers.sectionSubtitle')}
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          {coaches.map((coach) => (
            <CoachCard key={coach.name} {...coach} />
          ))}
        </div>
        <div className="flex justify-center mt-16">
          <ButtonLink variant="outline-green-light" size="hero" to="/trainers">
            {t('trainers.cta', { defaultValue: 'Xem tất cả huấn luyện viên' })}
          </ButtonLink>
        </div>
      </div>
    </section>
  )
})

/* ── Pricing ── */
const PricingCard = memo(function PricingCard({ plan }: { plan: Plan }) {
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

const PricingSection = memo(function PricingSection() {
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

/* ── CTA Banner ── */
const CTABanner = memo(function CTABanner() {
  const { t } = useTranslation('home')
  return (
    <section className="w-full py-28 relative overflow-hidden bg-surface-sunken">
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_55%_55%_at_50%_50%,var(--color-action-primary-soft),transparent_70%)]" />
      <div className="max-w-[1280px] mx-auto px-10 text-center relative">
        <p className="uppercase font-bold tracking-[0.28em] mb-4 font-body text-xs text-action-accent">
          {t('cta.eyebrow')}
        </p>
        <h2 className="uppercase mb-8 font-heading font-black text-fg-primary text-[clamp(2.5rem,5.5vw,4.75rem)] leading-[1.18] tracking-[0.035em]">
          {t('cta.heading1')}
          <br />
          <span className="text-action-accent">{t('cta.heading2')}</span>
        </h2>
        <p className="max-w-md mx-auto mb-10 font-body text-base text-fg-secondary leading-[1.7]">
          {t('cta.body')}
        </p>
        <div className="flex items-center justify-center gap-4 flex-wrap">
          <ButtonLink variant="primary" size="hero" to="/login">{t('cta.ctaFree')}</ButtonLink>
          <ButtonLink variant="outline-white" size="hero" to="/contact">{t('cta.ctaContact')}</ButtonLink>
        </div>
      </div>
    </section>
  )
})

/* ── Footer ── */
const Footer = memo(function Footer() {
  const { t } = useTranslation('home')

  const footerColumns = [
    {
      category: t('footer.colPrograms'),
      links: FOOTER_PROGRAM_LINKS,
    },
    {
      category: t('footer.colInfo'),
      links: [
        t('footer.aboutUs'),
        t('footer.trainingPrograms'),
        t('footer.trainerTeam'),
        t('footer.membership'),
        t('footer.contact'),
      ],
    },
    {
      category: t('footer.colSupport'),
      links: [t('footer.faq'), t('footer.contact'), t('footer.policy'), t('footer.terms')],
    },
  ]

  return (
    <footer className="w-full py-20 border-t bg-surface-sunken border-line-subtle">
      <div className="max-w-[1280px] mx-auto px-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
          <div>
            <div className="flex items-center gap-2.5 mb-5">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 bg-action-primary">
                <Dumbbell size={16} className="text-action-primary-fg-strong" strokeWidth={2.2} />
              </div>
              <span className="font-heading text-lg text-fg-primary tracking-[0.12em]">ROGYM</span>
            </div>
            <p className="mb-6 font-body text-xs text-fg-muted leading-[1.75]">
              {t('footer.tagline')}
            </p>
            <div className="flex gap-3">
              {SOCIAL_LINKS.map(([Icon, label]) => (
                <Button
                  key={label}
                  variant="secondary"
                  size="icon"
                  aria-label={label}
                >
                  <Icon size={14} className="text-fg-muted" strokeWidth={2} />
                </Button>
              ))}
            </div>
          </div>
          {footerColumns.map(({ category, links }) => (
            <div key={category}>
              <div className="text-xs font-bold uppercase tracking-[0.2em] mb-5 font-body text-xs font-bold text-fg-secondary tracking-[0.2em]">
                {category}
              </div>
              <div className="flex flex-col gap-3">
                {links.map((link) => (
                  <ButtonAnchor
                    key={link}
                    href="#"
                    variant="text-muted"
                    className="text-sm font-body text-sm text-fg-muted hover:text-fg-primary transition-colors"
                    onClick={(e) => e.preventDefault()}
                  >
                    {link}
                  </ButtonAnchor>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="flex items-center justify-between flex-wrap gap-4 pt-8 border-t border-line-subtle">
          <span className="font-body text-xs text-fg-disabled">{t('footer.copyright')}</span>
          <span className="font-body text-xs text-fg-disabled">{t('footer.address')}</span>
        </div>
      </div>
    </footer>
  )
})

/* ── HomePage ── */
const HomePage = memo(function HomePage() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-surface-base text-fg-primary font-body">
      <HomeNavbar />
      <HeroSection />
      <FeatureBar />
      <TrainingSection />
      <CoachSection />
      <PricingSection />
      <CTABanner />
      <Footer />
    </div>
  )
})

export default HomePage
