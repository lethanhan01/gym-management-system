import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Box, Grid, Page, PageHeader, VStack } from '@/components/ui/layout'
import { todayFull } from './dashboard/dashboard-utils'
import { PtInfoCard } from './dashboard/dashboard-pt-card'
import { SubscriptionCard } from './dashboard/dashboard-subscription-card'
import {
  SessionsWidget,
  WorkoutWidget,
  FeedbackWidget,
} from './dashboard/dashboard-widgets'
import { StatsSection } from './dashboard/dashboard-stats-section'
import { useMemberDashboardData } from './dashboard/useMemberDashboardData'
import { MemberPromotionsCard } from './components/MemberPromotionsCard'
import { DashboardNewsSection } from './dashboard/DashboardNewsSection'

export default function MemberDashboardPage() {
  const { t, i18n } = useTranslation('member')
  const {
    user,
    subscription,
    packageName,
    durationDays,
    activePlanIncludesPt,
    sessions,
    progress,
    workoutPlan,
    feedbacks,
    sessionsThisMonth,
    profile,
    loadingSub,
    loadingSessions,
    loadingProgress,
    loadingPlan,
    loadingFeedbacks,
    loadingProfile,
    errorSub,
    errorSessions,
    errorPlan,
    errorFeedbacks,
    handleChooseTrainer,
    handleChat,
    handleRemoveTrainer,
  } = useMemberDashboardData()

  const todayDescription = useMemo(() => todayFull(i18n.language), [i18n.language])

  return (
    <Page>
      <PageHeader
        eyebrow="Member workspace"
        title={t('dashboard.greeting', { name: user?.fullName ?? t('dashboard.greetingFallback') })}
        description={todayDescription}
      />

      <Box as="main" className="grid gap-6 xl:grid-cols-[1fr_300px]">
        {/* ── LEFT: main content ── */}
        <VStack as="section" gap={6} className="min-w-0">
          {/* Subscription card */}
          <SubscriptionCard
            subscription={subscription}
            packageName={packageName}
            durationDays={durationDays}
            loading={loadingSub}
            error={errorSub}
          />

          {/* Stats row */}
          <StatsSection
            loadingProgress={loadingProgress}
            sessionsThisMonth={sessionsThisMonth}
            progress={progress}
          />

          {/* Referral & Promotions */}
          <MemberPromotionsCard compact />

          {/* Latest News & Announcements */}
          <DashboardNewsSection />

          {/* Bottom 3 widgets */}
          <Box as="section" aria-label="Recent Activities">
            <Grid cols={1} gap={4} className="md:grid-cols-3">
              <SessionsWidget sessions={sessions} loading={loadingSessions} error={errorSessions} />
              <WorkoutWidget plan={workoutPlan} loading={loadingPlan} error={errorPlan} />
              <FeedbackWidget
                feedbacks={feedbacks}
                loading={loadingFeedbacks}
                error={errorFeedbacks}
              />
            </Grid>
          </Box>
        </VStack>

        {/* ── RIGHT: PT info card (sticky) ── */}
        <Box as="aside" className="xl:sticky xl:top-6 xl:self-start">
          <PtInfoCard
            trainerName={profile?.trainerName ?? null}
            trainerPhone={profile?.primaryTrainer?.phone}
            trainerEmail={profile?.primaryTrainer?.email}
            activePlanIncludesPt={activePlanIncludesPt}
            loading={loadingProfile}
            onChooseTrainer={handleChooseTrainer}
            onRemoveTrainer={handleRemoveTrainer}
            onChat={handleChat}
          />
        </Box>
      </Box>
    </Page>
  )
}
