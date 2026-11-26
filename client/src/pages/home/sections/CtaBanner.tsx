import { memo } from 'react'
import { useTranslation } from 'react-i18next'

import { ButtonLink } from '@/components/ui/actions'

/* ── CTA Banner ── */
export const CtaBanner = memo(function CtaBanner() {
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
