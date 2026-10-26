import { lazy } from 'react'
import { Route } from 'react-router-dom'
import { isLiffMockEnabled } from '@/lib/liff'

// Home
const HomePage = lazy(() => import('../pages/home/HomePage'))
const ProgramsPage = lazy(() => import('../pages/home/ProgramsPage'))
const TrainersPage = lazy(() => import('../pages/home/TrainersPage'))
const MemberPackagesHomePage = lazy(() => import('../pages/home/PackagesPage'))
const ContactPage = lazy(() => import('../pages/home/ContactPage'))

// LINE LIFF
const LiffEntryPage = lazy(() => import('../pages/liff/LiffEntryPage'))
const LineMockInboxPage = isLiffMockEnabled
  ? lazy(() => import('../pages/dev/LineMockInboxPage'))
  : null

// Dev & Showcase
const DesignSystemShowcasePage = lazy(
  () => import('../pages/dev/DesignSystemShowcasePage')
)

export const publicRoutes = (
  <>
    {/* Public */}
    <Route path="/" element={<HomePage />} />
    <Route path="/programs" element={<ProgramsPage />} />
    <Route path="/trainers" element={<TrainersPage />} />
    <Route path="/packages" element={<MemberPackagesHomePage />} />
    <Route path="/contact" element={<ContactPage />} />

    {/* LIFF — LINE entry point (public) */}
    <Route path="/liff" element={<LiffEntryPage />} />
    <Route path="/dev/ui-showcase" element={<DesignSystemShowcasePage />} />
    {LineMockInboxPage && <Route path="/dev/line-mock" element={<LineMockInboxPage />} />}
  </>
)
