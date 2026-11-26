import { Fragment, lazy, Suspense } from 'react'
import { ButtonLink } from '@/components/ui/actions'
import { StatCard } from '@/components/ui/data-display'
import { Box, Grid, Page, PageEmptyState, PageErrorState, PageHeader, PageSkeleton, Separator } from '@/components/ui/layout'
import { Modal } from '@/components/ui/overlay'
import { CalendarDays, CheckCircle2, Clock3, Users } from 'lucide-react'
import { formatDateTime } from '@/utils/date'
import { PageLoader } from '@/components/shared/spinner/Spinner'
import { TrainerDashboardActions } from './dashboard/TrainerDashboardActions'
import { TodaySessionRow } from './dashboard/TodaySessionRow'
import { UpcomingSessionButton } from './dashboard/UpcomingSessionButton'
import { ExpiringStudentLink } from './dashboard/ExpiringStudentLink'
import { useTrainerDashboard } from './dashboard/useTrainerDashboard'

const SessionDetailModal = lazy(() =>
  import('@/components/trainer/SessionDetailModal').then(({ SessionDetailModal }) => ({
    default: SessionDetailModal,
  }))
)

export default function TrainerDashboardPage() {
  const {
    t,
    students,
    loading,
    error,
    actionLoadingId,
    openedSessionId,
    todaySessions,
    completedThisMonth,
    upcoming,
    groupedUpcoming,
    expiringStudents,
    visibleExpiringStudents,
    handleOpenSession,
    handleCloseSession,
    handleSessionUpdated,
    handleUpdateStatus,
  } = useTrainerDashboard()

  return (
    <Page>
      <PageHeader
        eyebrow={t('dashboard.eyebrow')}
        title={t('dashboard.pageTitle')}
        description={t('dashboard.description')}
        actions={<TrainerDashboardActions />}
      />
      {loading ? (
        <PageSkeleton rows={6} />
      ) : error ? (
        <PageErrorState message={error} />
      ) : (
        <>
          {/* Mobile: 1 cột stat cards; desktop: 4 cột */}
          <Grid cols={1} lgCols={4} gap={4}>
            <StatCard
              icon={<Users size={20} />}
              label={t('dashboard.stats.managedStudents')}
              value={students.length}
            />
            <StatCard
              icon={<CalendarDays size={20} />}
              label={t('dashboard.stats.todaySessions')}
              value={todaySessions.length}
            />
            <StatCard
              icon={<CheckCircle2 size={20} />}
              label={t('dashboard.stats.completedThisMonth')}
              value={completedThisMonth}
            />
            <StatCard
              icon={<Clock3 size={20} />}
              label={t('dashboard.stats.nextSession')}
              value={upcoming[0] ? formatDateTime(upcoming[0].startTime) : t('dashboard.stats.noUpcoming')}
            />
          </Grid>

          {/* Today's schedule — attendance panel */}
          <section className="rogym-card rogym-card--compact p-6">
            <header className="mb-5 flex items-start justify-between gap-3">
              <Box className="min-w-0">
                <h2 className="text-lg font-bold text-fg-primary">{t('dashboard.todaySchedule.title')}</h2>
                <p className="mt-0.5 text-sm text-fg-dim">
                  {t('dashboard.todaySchedule.description')}
                </p>
              </Box>
              <ButtonLink variant="link" tone="accent" className="shrink-0 whitespace-nowrap text-sm" to="/trainer/sessions">
                {t('dashboard.todaySchedule.allSessions')}
              </ButtonLink>
            </header>
            {todaySessions.length === 0 ? (
              <PageEmptyState
                title={t('dashboard.todaySchedule.noSessions')}
                description={t('dashboard.todaySchedule.noSessionsDesc')}
              />
            ) : (
              <Box className="space-y-3">
                {todaySessions.map((session) => (
                  <TodaySessionRow
                    key={session.sessionId}
                    session={session}
                    isLoading={actionLoadingId === session.sessionId}
                    onOpen={handleOpenSession}
                    onUpdateStatus={handleUpdateStatus}
                  />
                ))}
              </Box>
            )}
          </section>

          <Grid className="gap-5 xl:grid-cols-[1.4fr_1fr]">
            <section className="rogym-card rogym-card--compact p-6">
              <header className="mb-5 flex items-center justify-between">
                <h2 className="text-lg font-bold text-fg-primary">{t('dashboard.upcoming.title')}</h2>
                <ButtonLink variant="link" tone="accent" to="/trainer/sessions">
                  {t('dashboard.upcoming.viewAll')}
                </ButtonLink>
              </header>
              {upcoming.length === 0 ? (
                <PageEmptyState title={t('dashboard.upcoming.noUpcoming')} />
              ) : (
                <Box>
                  {groupedUpcoming.map((group, groupIdx) => (
                    <Fragment key={group.date}>
                      {groupIdx > 0 && <Separator className="my-1" />}
                      {group.sessions.map((session) => (
                        <UpcomingSessionButton
                          key={session.sessionId}
                          session={session}
                          onOpen={handleOpenSession}
                        />
                      ))}
                    </Fragment>
                  ))}
                </Box>
              )}
            </section>

            <section className="rogym-card rogym-card--compact p-6">
              <header className="mb-5 flex items-center justify-between">
                <h2 className="text-lg font-bold text-fg-primary">{t('dashboard.expiring.title')}</h2>
                <ButtonLink variant="link" tone="accent" to="/trainer/students">
                  {t('dashboard.expiring.students')}
                </ButtonLink>
              </header>
              {expiringStudents.length === 0 ? (
                <PageEmptyState title={t('dashboard.expiring.noExpiring')} />
              ) : (
                <Box className="space-y-3">
                  {visibleExpiringStudents.map((student) => (
                    <ExpiringStudentLink key={student.memberId} student={student} />
                  ))}
                </Box>
              )}
            </section>
          </Grid>
        </>
      )}

      {openedSessionId && (
        <Suspense
          fallback={
            <Modal open={true} onClose={() => {}} title={t('dashboard.sessionDetail', 'Chi tiết ca tập')}>
              <PageLoader minHeight="50vh" size={40} />
            </Modal>
          }
        >
          <SessionDetailModal
            sessionId={openedSessionId}
            onClose={handleCloseSession}
            onUpdate={handleSessionUpdated}
          />
        </Suspense>
      )}
    </Page>
  )
}
