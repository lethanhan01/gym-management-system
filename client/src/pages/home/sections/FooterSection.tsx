import { memo } from 'react'
import { useTranslation } from 'react-i18next'
import { Dumbbell, Instagram, Facebook, Youtube, type LucideIcon } from 'lucide-react'

import { Button, ButtonLink } from '@/components/ui/actions'
import { Box, Container, Flex, Grid } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'

const SOCIAL_LINKS: [LucideIcon, string][] = [
  [Facebook, 'Facebook'],
  [Instagram, 'Instagram'],
  [Youtube, 'YouTube'],
]

interface FooterLinkItem {
  label: string
  to: string
}

const FOOTER_PROGRAM_LINKS: FooterLinkItem[] = [
  { label: 'Powerlifting', to: '/programs' },
  { label: 'HIIT Training', to: '/programs' },
  { label: 'Yoga', to: '/programs' },
  { label: 'Boxing', to: '/programs' },
  { label: 'Strength', to: '/programs' },
]

/* ── Footer ── */
export const FooterSection = memo(function FooterSection() {
  const { t } = useTranslation('home')

  const footerColumns: { category: string; links: FooterLinkItem[] }[] = [
    {
      category: t('footer.colPrograms'),
      links: FOOTER_PROGRAM_LINKS,
    },
    {
      category: t('footer.colInfo'),
      links: [
        { label: t('footer.aboutUs'), to: '/programs' },
        { label: t('footer.trainingPrograms'), to: '/programs' },
        { label: t('footer.trainerTeam'), to: '/trainers' },
        { label: t('footer.membership'), to: '/packages' },
        { label: t('footer.contact'), to: '/contact' },
      ],
    },
    {
      category: t('footer.colSupport'),
      links: [
        { label: t('footer.faq'), to: '/contact' },
        { label: t('footer.contact'), to: '/contact' },
        { label: t('footer.policy'), to: '/login' },
        { label: t('footer.terms'), to: '/member/register' },
      ],
    },
  ]

  return (
    <footer className="w-full py-20 border-t bg-surface-sunken border-line-subtle">
      <Container padding="none" className="max-w-[1280px] px-10">
        <Grid cols={1} mdCols={4} gap={12} className="mb-16">
          <Box>
            <Flex align="center" className="gap-2.5 mb-5">
              <Flex
                align="center"
                justify="center"
                aria-hidden="true"
                className="w-8 h-8 rounded-lg shrink-0 bg-action-primary"
              >
                <Dumbbell size={16} className="text-action-primary-fg-strong" strokeWidth={2.2} />
              </Flex>
              <Text className="font-display text-lg text-fg-primary tracking-[0.12em]">ROGYM</Text>
            </Flex>
            <p className="mb-6 font-body text-xs text-fg-muted leading-[1.75]">
              {t('footer.tagline')}
            </p>
            <Flex gap={3}>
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
            </Flex>
          </Box>
          {footerColumns.map(({ category, links }) => (
            <nav key={category} aria-label={category}>
              <h3 className="text-xs font-bold uppercase tracking-[0.2em] mb-5 font-body text-fg-secondary">
                {category}
              </h3>
              <ul className="flex flex-col gap-3">
                {links.map((link) => (
                  <li key={link.label}>
                    <ButtonLink
                      to={link.to}
                      variant="text-muted"
                      className="text-sm font-body text-fg-muted hover:text-fg-primary transition-colors"
                    >
                      {link.label}
                    </ButtonLink>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </Grid>
        <Flex align="center" justify="between" wrap="wrap" gap={4} className="pt-8 border-t border-line-subtle">
          <p className="font-body text-xs text-fg-secondary">{t('footer.copyright')}</p>
          <p className="font-body text-xs text-fg-secondary">{t('footer.address')}</p>
        </Flex>
      </Container>
    </footer>
  )
})
