import { memo, useEffect, useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import type { TFunction } from 'i18next'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { CheckCircle2, Clock, LogIn, LogOut, MessageSquare, Timer, Users } from 'lucide-react'
import { getApiError } from '@/lib/api-error'
import { queryKeys } from '@/lib/query-keys'
import {
  formatDate,
  formatTime,
  todayInput,
  startOfLocalDayIso,
  endOfLocalDayIso,
} from '@/utils/date'
import { feedbackService } from '@/services/feedback.service'
import type { Feedback } from '@/types/feedback'
import { memberService } from '@/services/member.service'
import { staffService } from '@/services/staff.service'
import { attendanceService } from '@/services/attendance.service'
import type { AttendanceLog } from '@/types/attendance'
import type { StaffAttendanceLog } from '@/types/staff-attendance'
import {
  useStaffAttendanceToday,
  useStaffCheckIn,
  useStaffCheckOut,
} from '@/hooks/queries/useStaffAttendanceQueries'
import { Button } from '@/components/ui/actions'
import { StatCard, StatusBadge } from '@/components/ui/data-display'
import { Page, PageEmptyState, PageErrorState, PageHeader, PageSkeleton } from '@/components/ui/layout'

// ── Staff attendance widget ────────────────────────────────────────────────────

function fmtTime(iso: string) {
  return new Date(iso).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
}

const StaffAttendanceWidget = memo(function StaffAttendanceWidget({
  openLog,
  todayLogs,
  actionLoading,
  onCheckIn,
  onCheckOut,
}: {
  openLog: StaffAttendanceLog | null
  todayLogs: StaffAttendanceLog[]
  actionLoading: boolean
  onCheckIn: () => void
  onCheckOut: () => void
}) {
  const { t } = useTranslation('staff')
  const [tickElapsed, setTickElapsed] = useState('')

  useEffect(() => {
    if (!openLog) return
    const checkInMs = new Date(openLog.checkIn).getTime()
    function update() {
      const diff = Math.max(0, Math.floor((Date.now() - checkInMs) / 1000))
      const h = Math.floor(diff / 3600)
      const m = Math.floor((diff % 3600) / 60)
      const s = diff % 60
      setTickElapsed(
        `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
      )
    }
    update()
    const id = setInterval(update, 1000)
    return () => clearInterval(id)
  }, [openLog])

  const elapsed = openLog ? tickElapsed : ''

  const totalMinutes = useMemo(
    () =>
      todayLogs
        .filter((l) => l.durationMinutes !== null)
        .reduce((acc, l) => acc + (l.durationMinutes ?? 0), 0),
    [todayLogs]
  )

  return (
    <section className="rogym-card rogym-card--compact p-5 flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-fg-primary">{t('dashboard.attendanceToday')}</h2>
        <Link to="/staff/attendance" className="text-action-accent hover:underline text-xs">
          {t('dashboard.viewDetail')}
        </Link>
      </div>

      {openLog ? (
        <div className="rounded-xl bg-surface-sunken border border-line-subtle p-4 space-y-2">
          <div className="flex items-center gap-2 text-action-accent">
            <div className="h-2 w-2 rounded-full bg-status-success-solid animate-pulse" />
            <span className="text-sm font-semibold">{t('dashboard.working')}</span>
          </div>
          <div className="flex items-center gap-2 text-fg-dim text-xs">
            <LogIn size={12} />
            <span>{t('dashboard.checkedInAt', { time: fmtTime(openLog.checkIn) })}</span>
          </div>
          {elapsed && (
            <div className="flex items-center gap-2 text-sm text-fg-primary">
              <Timer size={13} className="text-action-accent" />
              <span className="font-mono font-semibold">{elapsed}</span>
            </div>
          )}
        </div>
      ) : (
        <div className="rounded-xl bg-surface-sunken border border-line-subtle p-4">
          <div className="flex items-center gap-2 text-fg-dim text-sm">
            <div className="h-2 w-2 rounded-full bg-line-strong" />
            <span>{t('dashboard.notCheckedIn')}</span>
          </div>
        </div>
      )}

      {totalMinutes > 0 && (
        <div className="flex items-center gap-2 text-xs text-fg-dim">
          <Clock size={12} />
          <span>
            {t('dashboard.workedTime', {
              hours: Math.floor(totalMinutes / 60),
              minutes: totalMinutes % 60,
            })}
          </span>
        </div>
      )}

      <div className="grid grid-cols-2 gap-2 mt-auto">
        <Button
          type="button"
          variant="primary"
          size="sm"
          onClick={onCheckIn}
          disabled={actionLoading || !!openLog}
          loading={actionLoading && !openLog}
          leftIcon={<LogIn size={14} />}
          className="flex items-center justify-center gap-1.5 py-2 disabled:opacity-40"
        >
          {t('dashboard.clockIn')}
        </Button>
        <Button
          type="button"
          variant="danger"
          size="sm"
          onClick={onCheckOut}
          disabled={actionLoading || !openLog}
          loading={actionLoading && !!openLog}
          leftIcon={<LogOut size={14} />}
          className="flex items-center justify-center gap-1.5 py-2 disabled:opacity-40"
        >
          {t('dashboard.clockOut')}
        </Button>
      </div>
    </section>
  )
})

const MemberCheckInRow = memo(function MemberCheckInRow({ log }: { log: AttendanceLog }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-xl border border-line-subtle bg-surface-sunken p-3">
      <div>
        <div className="text-sm font-semibold text-fg-primary">{log.memberName}</div>
        <div className="mt-0.5 text-xs text-fg-dim">{log.memberCode}</div>
      </div>
      <div className="text-right text-xs text-fg-secondary">
        {formatTime(log.startTime)}
        {log.endTime && ` – ${formatTime(log.endTime)}`}
      </div>
    </div>
  )
})

const PendingFeedbackRow = memo(function PendingFeedbackRow({ feedback }: { feedback: Feedback }) {
  const { t } = useTranslation('staff')
  return (
    <div className="rounded-xl border border-line-subtle p-3">
      <div className="flex items-start justify-between gap-3">
        <div className="text-sm font-medium text-fg-primary line-clamp-2">{feedback.content}</div>
        <StatusBadge
          status={feedback.severity}
          tone={
            feedback.severity === 'high'
              ? 'danger'
              : feedback.severity === 'medium'
                ? 'warning'
                : 'neutral'
          }
        />
      </div>
      <div className="mt-1 text-xs text-fg-dim">
        {formatDate(feedback.createdAt)} · {feedbackTypeLabel(feedback.feedbackType, t)}
      </div>
    </div>
  )
})

// ── Main page ──────────────────────────────────────────────────────────────────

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
  const attendance = useMemo(() => overviewQuery.data?.attendance ?? [], [overviewQuery.data?.attendance])
  const feedbacks = useMemo(() => overviewQuery.data?.feedbacks ?? [], [overviewQuery.data?.feedbacks])
  const memberTotal = overviewQuery.data?.memberTotal ?? 0
  const loading = overviewQuery.isLoading
  const error = overviewQuery.error ? getApiError(overviewQuery.error, tCommon('error.loadFailed')) : null

  const pendingFeedback = useMemo(() => feedbacks.filter((f) => f.status === 'open'), [feedbacks])
  const visibleAttendance = useMemo(() => attendance.slice(0, 8), [attendance])
  const visiblePendingFeedback = useMemo(() => pendingFeedback.slice(0, 6), [pendingFeedback])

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
          <div className="grid grid-cols-2 gap-4 xl:grid-cols-[1fr_1fr_1fr_1.5fr]">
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
              hint={pendingFeedback.length > 0 ? t('dashboard.urgentHandle') : t('dashboard.allHandled')}
              to="/staff/feedback"
            />
            <StaffAttendanceWidget
              openLog={openLog}
              todayLogs={todayStaffLogs}
              actionLoading={attendanceActionLoading}
              onCheckIn={handleCheckIn}
              onCheckOut={handleCheckOut}
            />
          </div>

          {/* Bottom row: check-in list + feedback list */}
          <div className="grid gap-5 xl:grid-cols-[1.4fr_1fr]">
            <section className="rogym-card rogym-card--compact p-6">
              <div className="mb-5 flex items-center justify-between">
                <h2 className="text-lg font-bold text-fg-primary">{t('dashboard.memberCheckIns')}</h2>
                <Link
                  className="text-action-accent hover:underline text-sm"
                  to="/staff/check-in"
                >
                  {t('dashboard.viewAll')}
                </Link>
              </div>
              {attendance.length === 0 ? (
                <PageEmptyState title={t('dashboard.noCheckIns')} />
              ) : (
                <div className="space-y-2">
                  {visibleAttendance.map((log) => (
                    <MemberCheckInRow key={log.attendanceId} log={log} />
                  ))}
                </div>
              )}
            </section>

            <section className="rogym-card rogym-card--compact p-6">
              <div className="mb-5 flex items-center justify-between">
                <h2 className="text-lg font-bold text-fg-primary">{t('dashboard.pendingFeedbackSection')}</h2>
                <Link
                  className="text-action-accent hover:underline text-sm"
                  to="/staff/feedback"
                >
                  {t('dashboard.viewAll')}
                </Link>
              </div>
              {pendingFeedback.length === 0 ? (
                <PageEmptyState title={t('dashboard.noFeedback')} />
              ) : (
                <div className="space-y-2">
                  {visiblePendingFeedback.map((fb) => (
                    <PendingFeedbackRow key={fb.feedbackId} feedback={fb} />
                  ))}
                </div>
              )}
            </section>
          </div>
        </>
      )}
    </Page>
  )
}

function feedbackTypeLabel(type: string, t: TFunction<'staff'>) {
  if (type === 'staff') return t('feedback.staff')
  if (type === 'equipment') return t('feedback.equipment')
  return t('feedback.service')
}
