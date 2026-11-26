import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { CheckCircle2, MessageSquare, Users } from 'lucide-react'
import { getApiError } from '@/lib/api-error'
import { queryKeys } from '@/lib/query-keys'
import { todayInput, startOfLocalDayIso, endOfLocalDayIso } from '@/utils/date'
import { feedbackService } from '@/services/feedback.service'
import { memberService } from '@/services/member.service'
import { staffService } from '@/services/staff.service'
import { attendanceService } from '@/services/attendance.service'
import {
  useStaffAttendanceToday,
  useStaffCheckIn,
  useStaffCheckOut,
} from '@/hooks/queries/useStaffAttendanceQueries'
import { StatCard } from '@/components/ui/data-display'
import { Box, Page, PageErrorState, PageHeader, PageSkeleton } from '@/components/ui/layout'
import { StaffShiftCard } from './dashboard/StaffShiftCard'
import { StaffAttendanceFeed } from './dashboard/StaffAttendanceFeed'
import { StaffFeedbackQueue } from './dashboard/StaffFeedbackQueue'

export default function StaffDashboardPage() {
  const { t } = useTranslation('staff')
  const { t: tCommon } = useTranslation('common')

  // Staff own attendance — nguồn sự thật chung với màn Chấm công.
  const { data: attendanceData } = useStaffAttendanceToday()
  const openLog = attendanceData?.openLog ?? null
  const todayStaffLogs = attendanceData?.todayLogs ?? []
  const checkInMutation = useStaffCheckIn()
  const checkOutMutation = useStaffCheckOut()
  const attendanceActionLoading = checkInMutation.isPending || checkOutMutation.isPending
  const handleCheckIn = () => checkInMutation.mutateAsync()
  const handleCheckOut = () => checkOutMutation.mutateAsync()

  const today = todayInput()
  const overviewQuery = useQuery({
    queryKey: [...queryKeys.attendance.all, 'staff-dashboard', today] as const,
    queryFn: async ({ signal }) => {
      const from = startOfLocalDayIso(today)
      const to = endOfLocalDayIso(today)
      const [profileData, attendanceResult, feedbackResult, memberResult] = await Promise.all([
        staffService.getMe({ signal }),
        attendanceService.getAttendance({ from, to, pageSize: 20, signal }),
        feedbackService.list({ status: 'open', pageSize: 20, signal }),
        memberService.list({ pageSize: 1, signal }),
      ])
      return {
        profile: profileData,
        attendance: attendanceResult.data,
        feedbacks: feedbackResult.data,
        memberTotal: memberResult.total,
      }
    },
  })

  const profile = overviewQuery.data?.profile ?? null
  const attendance = useMemo(
    () => overviewQuery.data?.attendance ?? [],
    [overviewQuery.data?.attendance]
  )
  const feedbacks = useMemo(
    () => overviewQuery.data?.feedbacks ?? [],
    [overviewQuery.data?.feedbacks]
  )
  const memberTotal = overviewQuery.data?.memberTotal ?? 0
  const loading = overviewQuery.isLoading
  const error = overviewQuery.error
    ? getApiError(overviewQuery.error, tCommon('error.loadFailed'))
    : null

  const pendingFeedback = useMemo(() => feedbacks.filter((f) => f.status === 'open'), [feedbacks])

  return (
    <Page>
      <PageHeader
        eyebrow={t('dashboard.eyebrow')}
        title={t('dashboard.todayOverview')}
        description={t('dashboard.greeting', { name: profile ? `, ${profile.fullName}` : '' })}
      />

      {loading ? (
        <PageSkeleton rows={6} />
      ) : error ? (
        <PageErrorState message={error} />
      ) : (
        <>
          {/* Top row: 3 stat cards + attendance widget — 2 cột từ mobile, 4 cột ở desktop */}
          <Box className="grid grid-cols-2 gap-4 xl:grid-cols-[1fr_1fr_1fr_1.5fr]">
            <StatCard
              icon={<Users size={20} />}
              label={t('dashboard.totalMembers')}
              value={memberTotal}
              to="/staff/members"
            />
            <StatCard
              icon={<CheckCircle2 size={20} />}
              label={t('dashboard.checkInToday')}
              value={attendance.length}
              hint={t('dashboard.checkInCount')}
              to="/staff/check-in"
            />
            <StatCard
              icon={<MessageSquare size={20} />}
              label={t('dashboard.pendingFeedback')}
              value={pendingFeedback.length}
              hint={
                pendingFeedback.length > 0
                  ? t('dashboard.urgentHandle')
                  : t('dashboard.allHandled')
              }
              to="/staff/feedback"
            />
            <StaffShiftCard
              openLog={openLog}
              todayLogs={todayStaffLogs}
              actionLoading={attendanceActionLoading}
              onCheckIn={handleCheckIn}
              onCheckOut={handleCheckOut}
            />
          </Box>

          {/* Bottom row: check-in list + feedback list */}
          <Box className="grid gap-5 xl:grid-cols-[1.4fr_1fr]">
            <StaffAttendanceFeed attendance={attendance} />
            <StaffFeedbackQueue pendingFeedback={pendingFeedback} />
          </Box>
        </>
      )}
    </Page>
  )
}
