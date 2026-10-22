import { useTranslation } from 'react-i18next'
import HomeNavbar from '@/components/home/HomeNavbar'
import { ButtonLink } from '@/components/ui/actions'
import { Badge, Card, CardDescription, CardTitle } from '@/components/ui/data-display'

export default function TrainersPage() {
  const { t } = useTranslation('home')

  const trainers = [
    {
      n: 'PHẠM YẾN NHI',
      r: 'MASTER POWERLIFTER',
      b: t('trainers.phamYenNhiBio'),
    },
    {
      n: 'TRỊNH VĂN MINH',
      r: 'HIIT SPECIALIST',
      b: t('trainers.trinhVanMinhBio'),
    },
    {
      n: 'LÊ THÀNH AN',
      r: 'STRENGTH COACH',
      b: t('trainers.lethanhAnBio'),
    },
  ]

  return (
    <div className="min-h-screen overflow-x-hidden bg-surface-base text-fg-primary font-body">
      <HomeNavbar />
      <div className="max-w-[1280px] mx-auto px-10 py-28">
        <div className="mb-10">
          <h1 className="uppercase font-heading font-black text-fg-primary text-3xl md:text-4xl tracking-wider">
            {t('trainers.pageTitle')}
          </h1>
          <p className="mt-4 max-w-2xl text-fg-secondary">
            {t('trainers.pageSubtitle')}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {trainers.map((c) => (
            <Card
              key={c.n}
              variant="compact"
              padding="lg"
              className="rounded-[40px] border border-line-subtle bg-surface-card transition-all duration-300 hover:-translate-y-1.5 hover:border-line-accent-hover shadow-sm hover:shadow-tone-sm flex flex-col justify-start"
            >
              <CardTitle size="lg" className="font-bold text-fg-primary tracking-wide">
                {c.n}
              </CardTitle>
              <div className="mt-2.5">
                <Badge tone="accent" size="sm" className="font-bold tracking-widest uppercase">
                  {c.r}
                </Badge>
              </div>
              <CardDescription className="mt-4 text-fg-secondary leading-relaxed text-sm">
                {c.b}
              </CardDescription>
            </Card>
          ))}
        </div>

        <div className="mt-12 flex gap-4 flex-wrap">
          <ButtonLink
            to="/member/choose-trainer"
            variant="primary"
            size="hero"
          >
            {t('trainers.chooseBtn')}
          </ButtonLink>
          <ButtonLink
            to="/contact"
            variant="outline"
            size="hero"
          >
            {t('trainers.contactBtn')}
          </ButtonLink>
        </div>
      </div>
    </div>
  )
}

