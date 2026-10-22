import { useTranslation } from 'react-i18next'
import HomeNavbar from '@/components/home/HomeNavbar'
import { ButtonLink } from '@/components/ui/actions'
import { Badge, Card, CardDescription, CardTitle } from '@/components/ui/data-display'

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
    <div className="min-h-screen overflow-x-hidden bg-surface-base text-fg-primary font-body">
      <HomeNavbar />
      <div className="max-w-[1280px] mx-auto px-10 py-28">
        <div className="mb-10">
          <h1 className="uppercase font-heading font-black text-fg-primary text-3xl md:text-4xl tracking-wider">
            {t('programs.pageTitle')}
          </h1>
          <p className="mt-4 max-w-2xl text-fg-secondary">
            {t('programs.pageSubtitle')}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {programs.map((x) => (
            <Card
              key={x.t}
              variant="compact"
              padding="lg"
              className="rounded-[40px] border border-line-subtle bg-surface-card transition-all duration-300 hover:-translate-y-1.5 hover:border-line-accent-hover shadow-sm hover:shadow-tone-sm flex flex-col justify-start"
            >
              <div className="mb-3">
                <Badge tone="accent" size="sm" className="font-bold tracking-widest uppercase">
                  {x.t}
                </Badge>
              </div>
              <CardTitle size="md" className="mt-1 font-bold text-fg-primary text-lg sm:text-xl">
                {x.d.split('—')[0]}
              </CardTitle>
              <CardDescription className="mt-2.5 text-fg-secondary leading-relaxed">
                {x.d}
              </CardDescription>
            </Card>
          ))}
        </div>

        <div className="mt-12 flex gap-4 flex-wrap">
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
        </div>
      </div>
    </div>
  )
}

