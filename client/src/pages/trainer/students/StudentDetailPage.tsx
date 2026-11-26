import { ArrowLeft, CalendarPlus, MessageSquare, TrendingUp } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { SessionDetailModal } from '@/components/trainer/SessionDetailModal'
import { ButtonLink } from '@/components/ui/actions'
import { Page, PageErrorState, PageHeader, PageSkeleton } from '@/components/ui/layout'
import { TabsBar } from '@/components/ui/navigation'
import { useStudentDetail, type StudentDetailTab } from './detail/useStudentDetail'
import { StudentOverviewTab } from './detail/StudentOverviewTab'
import { StudentSessionsTab } from './detail/StudentSessionsTab'
import { StudentWorkoutTab } from './detail/StudentWorkoutTab'
import { StudentWorkoutModals } from './detail/StudentWorkoutModals'

export default function StudentDetailPage() {
  const { t } = useTranslation('trainer')
  const { t: tChat } = useTranslation('chat')
  const detail = useStudentDetail()

  if (detail.loading)
    return (
      <Page>
        <PageSkeleton rows={6} />
      </Page>
    )
  if (detail.error && !detail.student)
    return (
      <Page>
        <PageErrorState message={detail.error} onRetry={detail.load} />
      </Page>
    )
  if (!detail.student) return null

  return (
    <Page>
      <ButtonLink
        variant="text"
        to="/trainer/students"
        className="mb-1 inline-flex items-center gap-1.5 text-xs text-fg-dim hover:text-fg-secondary"
      >
        <ArrowLeft size={13} /> {t('students.detail.backToList')}
      </ButtonLink>
      <PageHeader
        eyebrow={detail.student.memberCode}
        title={detail.student.fullName}
        description={`${detail.student.email} · ${detail.student.phone ?? t('students.detail.profile.noPhone')}`}
        actions={
          <>
            <ButtonLink variant="outline-green" to={`/trainer/chat?memberId=${detail.id}`}>
              <MessageSquare size={16} /> {tChat('title', 'Nhắn tin')}
            </ButtonLink>
            <ButtonLink variant="outline-white" to={`/trainer/sessions/create?memberId=${detail.id}`}>
              <CalendarPlus size={16} /> {t('students.detail.createSession')}
            </ButtonLink>
            <ButtonLink variant="primary" to={`/trainer/students/${detail.id}/progress`}>
              <TrendingUp size={16} /> {t('students.detail.recordProgress')}
            </ButtonLink>
          </>
        }
      />
      {detail.error && <PageErrorState message={detail.error} onRetry={detail.load} />}

      <TabsBar
        items={[
          { value: 'overview', label: t('students.detail.tabs.overview') },
          { value: 'sessions', label: t('students.detail.tabs.sessions') },
          { value: 'workout', label: t('students.detail.tabs.workout') },
        ]}
        value={detail.tab}
        onChange={(v) => detail.selectTab(v as StudentDetailTab)}
        variant="pills"
        aria-label={t('students.detail.tabs.overview')}
      />

      {detail.tab === 'overview' && (
        <StudentOverviewTab
          id={detail.id}
          student={detail.student}
          activeSubscription={detail.activeSubscription}
          upcomingSession={detail.upcomingSession}
          latestProgress={detail.latestProgress}
          activeAssignments={detail.activeAssignments}
          progress={detail.progress}
          chartData={detail.chartData}
          onOpenWorkoutTab={() => detail.selectTab('workout')}
        />
      )}

      {detail.tab === 'sessions' && (
        <StudentSessionsTab
          id={detail.id}
          sessions={detail.sessions}
          onSelectSession={detail.setOpenedSessionId}
        />
      )}

      {detail.tab === 'workout' && (
        <StudentWorkoutTab
          activePlan={detail.activePlan}
          activeAssignments={detail.activeAssignments}
          assignmentHistory={detail.assignmentHistory}
          onOpenAssign={() => detail.setAssignOpen(true)}
          onOpenUnassign={() => detail.setUnassignOpen(true)}
        />
      )}

      <StudentWorkoutModals
        plans={detail.plans}
        activePlanName={detail.activePlan?.name}
        assignOpen={detail.assignOpen}
        onCloseAssign={() => detail.setAssignOpen(false)}
        assignPlanId={detail.assignPlanId}
        setAssignPlanId={detail.setAssignPlanId}
        assignDate={detail.assignDate}
        setAssignDate={detail.setAssignDate}
        assignNotes={detail.assignNotes}
        setAssignNotes={detail.setAssignNotes}
        assigning={detail.assigning}
        onAssign={detail.handleAssign}
        unassignOpen={detail.unassignOpen}
        onCloseUnassign={() => detail.setUnassignOpen(false)}
        unassigning={detail.unassigning}
        onUnassign={detail.handleUnassign}
      />

      <SessionDetailModal
        sessionId={detail.openedSessionId}
        onClose={() => detail.setOpenedSessionId(null)}
        onUpdate={detail.load}
      />
    </Page>
  )
}
