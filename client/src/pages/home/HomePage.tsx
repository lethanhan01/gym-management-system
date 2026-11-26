import { memo } from 'react'

import HomeNavbar from '@/components/home/HomeNavbar'
import { CtaBanner } from './sections/CtaBanner'
import { FeatureBar } from './sections/FeatureBar'
import { FooterSection } from './sections/FooterSection'
import { HeroSection } from './sections/HeroSection'
import { PricingSection } from './sections/PricingPreviewSection'
import { CoachSection } from './sections/TrainersPreviewSection'
import { TrainingSection } from './sections/ProgramsPreviewSection'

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
      <CtaBanner />
      <FooterSection />
    </div>
  )
})

export default HomePage
