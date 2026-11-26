import { memo } from 'react'
import { useTranslation } from 'react-i18next'
import { Dumbbell, Zap, Trophy, ArrowRight, type LucideIcon } from 'lucide-react'

import powerlift from '@/assets/powerlifting.jpg'
import hiit from '@/assets/hiittraining.jpg'
import { ButtonLink } from '@/components/ui/actions'
import { Badge, Card, Image } from '@/components/ui/data-display'

type TrainingCardProps = {
  img: string
  tag: string
  title: string
  desc: string
  width: number
  height: number
}

/* ── Training card ── */
export const TrainingCard = memo(function TrainingCard({ img, tag, title, desc, width, height }: TrainingCardProps) {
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
export const TrainingSection = memo(function TrainingSection() {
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
