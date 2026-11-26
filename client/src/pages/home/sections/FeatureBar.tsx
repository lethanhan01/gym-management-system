import { memo } from 'react'
import { useTranslation } from 'react-i18next'
import { Dumbbell, Users, Clock, Trophy, Zap, Apple, type LucideIcon } from 'lucide-react'

import { Box } from '@/components/ui/layout'

const FEATURE_ICONS: LucideIcon[] = [Dumbbell, Users, Clock, Trophy, Zap, Apple]

const MARQUEE_GROUPS = [0, 1] as const

/* ── Feature marquee ── */
export const FeatureBar = memo(function FeatureBar() {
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
    <section
      aria-label={t('features.equipment')}
      className="rogym-marquee w-full overflow-hidden py-5 border-y bg-action-primary border-black/10"
    >
      <Box className="rogym-marquee__track">
        {MARQUEE_GROUPS.map((groupIndex) => (
          <ul key={groupIndex} className="rogym-marquee__group" aria-hidden={groupIndex === 1}>
            {FEATURE_ICONS.map((Icon, idx) => (
              <li
                key={`${groupIndex}-${featureTexts[idx]}`}
                className="flex items-center gap-3 font-bold text-sm uppercase tracking-[0.18em] text-action-primary-fg-strong font-body"
              >
                <Icon size={15} className="text-action-primary-fg-strong" strokeWidth={2.5} />
                {featureTexts[idx]}
              </li>
            ))}
          </ul>
        ))}
      </Box>
    </section>
  )
})
