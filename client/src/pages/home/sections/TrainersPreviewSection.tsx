import { memo } from 'react'
import { useTranslation } from 'react-i18next'

import pt1 from '@/assets/trainer1.jpg'
import pt2 from '@/assets/trainer2.jpg'
import pt3 from '@/assets/trainer3.jpg'
import { ButtonLink } from '@/components/ui/actions'
import { Image } from '@/components/ui/data-display'
import { Box, Container, Flex, Grid } from '@/components/ui/layout'

type CoachCardProps = {
  img: string
  name: string
  role: string
  bio: string
  width: number
  height: number
}

/* ── Coach card ── */
export const CoachCard = memo(function CoachCard({ img, name, role, bio, width, height }: CoachCardProps) {
  return (
    <article className="group relative cursor-pointer pb-20 sm:pb-24">
      <figure>
        <Box className="rounded-[40px] aspect-4/5 border border-line-subtle overflow-hidden relative shadow-glass transition-all duration-300 group-hover:border-action-accent group-hover:shadow-card group-focus-within:border-action-accent group-focus-within:shadow-card">
          <Box aria-hidden="true" className="absolute inset-0 rounded-[40px] bg-action-primary-soft mix-blend-saturation" />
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
          <Box
            aria-hidden="true"
            className="absolute inset-0 rounded-[40px] bg-gradient-to-t from-action-primary-soft to-transparent opacity-0 transition-opacity duration-300 ease-out group-hover:opacity-100 group-focus-within:opacity-100"
          />
        </Box>
        <figcaption className="text-center mt-5">
          <h3 className="uppercase font-heading font-bold text-2xl text-fg-on-inverse leading-tight tracking-wide">{name}</h3>
          <p className="font-semibold uppercase tracking-wider mt-1 font-body text-xs text-action-primary">{role}</p>
          <p className="mt-1.5 font-body text-xs text-fg-on-inverse-muted leading-normal">{bio}</p>
        </figcaption>
      </figure>
    </article>
  )
})

/* ── Coaches section ── */
export const CoachSection = memo(function CoachSection() {
  const { t } = useTranslation('home')

  const coaches: CoachCardProps[] = [
    { img: pt1, name: 'PHAM YEN NHI', role: 'MASTER POWERLIFTER', bio: t('trainers.phamYenNhiBio'), width: 1179, height: 1470 },
    { img: pt2, name: 'TRINH VAN MINH', role: 'HIIT SPECIALIST', bio: t('trainers.trinhVanMinhBio'), width: 736, height: 1104 },
    { img: pt3, name: 'LE THANH AN', role: 'STRENGTH COACH', bio: t('trainers.lethanhAnBio'), width: 634, height: 951 },
  ]

  return (
    <section className="w-full py-32 bg-surface-inverse relative overflow-hidden">
      <Box
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_60%_40%_at_50%_0%,var(--color-action-primary-soft),transparent_70%)]"
      />
      <Container padding="none" className="max-w-[1280px] px-10 relative">
        <header className="text-center mb-20">
          <h2 className="uppercase mb-5 font-heading font-black text-fg-on-inverse text-[clamp(2.75rem,6.5vw,5.5rem)] leading-[1.15] tracking-[0.035em]">{t('trainers.sectionTitle')}</h2>
          <p className="uppercase font-semibold tracking-[0.15em] opacity-50 font-body text-[15px] text-fg-on-inverse">
            {t('trainers.sectionSubtitle')}
          </p>
        </header>
        <Grid cols={1} mdCols={3} gap={12}>
          {coaches.map((coach) => (
            <CoachCard key={coach.name} {...coach} />
          ))}
        </Grid>
        <Flex justify="center" className="mt-16">
          <ButtonLink variant="outline-green-light" size="hero" to="/trainers">
            {t('trainers.cta', { defaultValue: 'Xem tất cả huấn luyện viên' })}
          </ButtonLink>
        </Flex>
      </Container>
    </section>
  )
})
