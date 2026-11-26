import { memo } from 'react'
import { useTranslation } from 'react-i18next'
import { Dumbbell, Instagram, Facebook, Youtube, type LucideIcon } from 'lucide-react'

import { Button, ButtonAnchor } from '@/components/ui/actions'

const SOCIAL_LINKS: [LucideIcon, string][] = [
  [Facebook, 'Facebook'],
  [Instagram, 'Instagram'],
  [Youtube, 'YouTube'],
]

const FOOTER_PROGRAM_LINKS = ['Powerlifting', 'HIIT Training', 'Yoga', 'Boxing', 'Strength']

/* ── Footer ── */
export const FooterSection = memo(function FooterSection() {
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
