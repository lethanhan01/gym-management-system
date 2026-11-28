import { memo } from 'react'
import { useTranslation } from 'react-i18next'
import { Dumbbell, Zap, Trophy, ArrowRight, type LucideIcon } from 'lucide-react'

import powerlift from '@/assets/powerlifting.jpg'
import hiit from '@/assets/hiittraining.jpg'
import { ButtonLink } from '@/components/ui/actions'
import { Badge, Card, Image } from '@/components/ui/data-display'
import { Box, Container, Flex, Grid } from '@/components/ui/layout'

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
    <article className="group relative rounded-[40px] overflow-hidden cursor-pointer h-125 border border-line-subtle shadow-glass transition-all duration-300 hover:border-action-accent hover:shadow-card focus-within:border-action-accent focus-within:shadow-card">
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
      <Box aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-surface-base/95 via-surface-base/35 to-transparent" />
      <Box className="absolute bottom-0 left-0 right-0 p-5 sm:p-8">
        <Box className="mb-3">
          <Badge tone="accent" size="sm" className="font-bold tracking-widest uppercase">
            {tag}
          </Badge>
        </Box>
        <h3 className="uppercase mb-3 font-heading font-bold text-3xl sm:text-4xl text-fg-primary leading-tight tracking-wider">{title}</h3>
        <p className="font-body text-sm text-fg-secondary leading-relaxed">{desc}</p>
        <ButtonLink
          to="/programs"
          variant="text-accent"
          rightIcon={<ArrowRight size={14} className="text-action-accent" />}
          className="mt-4 p-0 text-sm font-bold uppercase tracking-widest inline-flex items-center"
        >
          {t('programs.detail')}
        </ButtonLink>
      </Box>
    </article>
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
      <Container padding="none" className="max-w-[1280px] px-10">
        <Flex as="header" align="end" justify="between" wrap="wrap" gap={6} className="mb-16">
          <Box>
            <p className="text-xs font-bold uppercase tracking-[0.3em] mb-4 text-action-accent font-body">
              {t('programs.sectionLabel')}
            </p>
            <h2 className="uppercase font-heading font-black text-fg-primary text-[clamp(2.5rem,6vw,4.75rem)] leading-[1.1]">
              {t('programs.heading1')}
              <br />
              {t('programs.heading2')}
            </h2>
          </Box>
          <Box aria-hidden="true" className="h-1 w-32 rounded-full bg-action-accent" />
        </Flex>
        <Grid cols={1} mdCols={2} gap={4} className="md:gap-8 mb-4 md:mb-8">
          {trainingPrograms.map((program) => (
            <TrainingCard key={program.title} {...program} />
          ))}
        </Grid>
        <Grid cols={1} mdCols={3} gap={4}>
          {extraPrograms.map(([Icon, name, desc]) => (
            <Card
              as="article"
              padding="none"
              key={name}
              className="border border-line-accent-subtle rounded-2xl p-6 bg-surface-card hover:bg-surface-card-hover hover:border-line-accent-hover hover:shadow-glass focus-within:border-line-accent-hover focus-within:bg-surface-card-hover focus-within:shadow-glass transition-all duration-300 cursor-pointer"
            >
              <Flex align="center" justify="center" aria-hidden="true" className="mb-3 w-10 h-10 rounded-xl bg-action-accent-soft">
                <Icon size={20} className="text-action-accent" strokeWidth={2} />
              </Flex>
              <h3 className="font-semibold mb-1 text-fg-primary font-body text-[15px]">{name}</h3>
              <p className="text-fg-secondary font-body text-xs leading-normal">{desc}</p>
            </Card>
          ))}
        </Grid>
      </Container>
    </section>
  )
})
