import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useQueryClient } from '@tanstack/react-query'
import { useAuthStore } from '@/stores/authStore'
import subscriptionService from '@/services/subscription.service'
import type { Subscription } from '@/types/subscription'
import packageService from '@/services/package.service'
import { attendanceService } from '@/services/attendance.service'
import { trainingSessionService } from '@/services/training-session.service'
import type { TrainingSession } from '@/types/training-session'
import { memberService } from '@/services/member.service'
import type { MemberProgress, MemberProfile } from '@/types/member'
import { feedbackService } from '@/services/feedback.service'
import type { Feedback } from '@/types/feedback'
import api from '@/services/api'
import { hasActiveSubscription, isSubscriptionActive } from '@/utils/subscription'
import { queryKeys } from '@/lib/query-keys'
import { getApiError } from '@/lib/api-error'
import { toast } from '@/lib/toast'
import { todayYYYYMM } from './dashboard-utils'

export function useMemberDashboardData() {
  const { t } = useTranslation('member')
  const navigate = useNavigate()
  const location = useLocation()
  const queryClient = useQueryClient()
  const user = useAuthStore((state) => state.user)
  const clearAuth = useAuthStore((state) => state.clearAuth)

  const [subscription, setSubscription] = useState<Subscription | null>(null)
  const [packageName, setPackageName] = useState('')
  const [durationDays, setDurationDays] = useState(0)
  const [activePlanIncludesPt, setActivePlanIncludesPt] = useState<boolean | null>(null)
  const [sessions, setSessions] = useState<TrainingSession[]>([])
  const [progress, setProgress] = useState<MemberProgress | null>(null)
  const [workoutPlan, setWorkoutPlan] = useState<{ name: string } | null>(null)
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([])
  const [sessionsThisMonth, setSessionsThisMonth] = useState(0)
  const [profile, setProfile] = useState<MemberProfile | null>(null)

  const [loadingSub, setLoadingSub] = useState(true)
  const [loadingSessions, setLoadingSessions] = useState(true)
  const [loadingProgress, setLoadingProgress] = useState(true)
  const [loadingPlan, setLoadingPlan] = useState(true)
  const [loadingFeedbacks, setLoadingFeedbacks] = useState(true)
  const [loadingProfile, setLoadingProfile] = useState(true)

  const [errorSub, setErrorSub] = useState(false)
  const [errorSessions, setErrorSessions] = useState(false)
  const [errorPlan, setErrorPlan] = useState(false)
  const [errorFeedbacks, setErrorFeedbacks] = useState(false)

  const handleChooseTrainer = useCallback(() => navigate('/member/choose-trainer'), [navigate])
  const handleChat = useCallback(() => navigate('/member/chat'), [navigate])

  const handleRemoveTrainer = useCallback(async () => {
    try {
      await memberService.selfAssignTrainer(null)
      if (user?.memberId) {
        const updatedProfile = await memberService.getProfile({ memberId: user.memberId })
        setProfile(updatedProfile)
      }
      toast.success(t('dashboard.pt.success.removedTrainer', { defaultValue: 'Đã hủy PT thành công' }))
    } catch (err) {
      toast.error(getApiError(err, t('dashboard.pt.error.removeTrainerFailed', { defaultValue: 'Hủy PT thất bại' })))
    }
  }, [user?.memberId, t])

  useEffect(() => {
    if ((location.state as { paymentSuccess?: boolean } | null)?.paymentSuccess) {
      toast.success(t('dashboard.paymentSuccess'))
    }
  }, [location.state, t])

  useEffect(() => {
    const memberId = user?.memberId
    if (!memberId) {
      navigate('/login', { replace: true })
      return
    }
    const now = new Date()
    const nowIso = now.toISOString()

    void Promise.allSettled([
      subscriptionService.getByMember(memberId),
      trainingSessionService.getSessions({ status: 'scheduled', from: nowIso, pageSize: 3, sort: 'start_time:asc' }),
      memberService.getProgress({ memberId, limit: 1 }),
      attendanceService.getAttendance({ memberId, month: todayYYYYMM() }),
      api.get(`/workout-plans/members/${memberId}/assignments`, {
        params: { status: 'active', limit: 1 },
      }),
      feedbackService.list({ pageSize: 2, sort: 'created_at:desc' }),
      memberService.getProfile({ memberId }),
    ]).then(
      async ([subsR, sessionsR, progressR, attendanceR, workoutR, feedbackR, profileR]) => {
        let activePackageId: string | undefined

        /* Subscription */
        if (subsR.status === 'fulfilled') {
          const subs = subsR.value
          const validActive = subs.find((s) => isSubscriptionActive(s))
          const active = validActive ?? subs.find((s) => s.status === 'active') ?? subs[0] ?? null
          setSubscription(active)
          queryClient.setQueryData(queryKeys.subscription.member(memberId), {
            subscriptions: subs,
            hasActiveSub: hasActiveSubscription(subs),
          })
          activePackageId = active?.packageId ?? undefined
        } else {
          const err = subsR.reason
          if (err?.response?.status === 401) {
            clearAuth()
            navigate('/login')
            return
          }
          setErrorSub(true)
        }

        /* Upcoming sessions */
        if (sessionsR.status === 'fulfilled') {
          setSessions(
            sessionsR.value.data
              .filter((session) => new Date(session.startTime).getTime() > now.getTime())
              .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime())
          )
        } else {
          setErrorSessions(true)
        }

        /* Progress */
        if (progressR.status === 'fulfilled') {
          setProgress(progressR.value[0] ?? null)
        }

        /* Stats — attendance this month */
        if (attendanceR.status === 'fulfilled') {
          setSessionsThisMonth(attendanceR.value.total)
        }

        /* Active workout plan */
        if (workoutR.status === 'fulfilled') {
          const res = workoutR.value as {
            data: { data?: { plan?: { name: string }; notes?: string }[] }
          }
          const list = res.data?.data ?? []
          const latest = list[0] ?? null
          setWorkoutPlan(
            latest?.plan ?? (latest ? { name: latest.notes ?? t('dashboard.defaultPlanName') } : null),
          )
        } else {
          setWorkoutPlan(null)
          setErrorPlan(true)
        }

        /* Recent feedbacks */
        if (feedbackR.status === 'fulfilled') {
          setFeedbacks(feedbackR.value.data)
        } else {
          const err = feedbackR.reason as { response?: { status?: number } }
          if (err?.response?.status !== 403) setErrorFeedbacks(true)
        }

        /* Profile (for trainer name + includesPt) */
        if (profileR.status === 'fulfilled') {
          const p = profileR.value
          setProfile(p)
          const activeSub =
            p.subscriptions?.find((s) => isSubscriptionActive(s)) ??
            p.subscriptions?.find((s) => s.status === 'active') ??
            p.subscriptions?.[0]
          if (activeSub !== undefined) {
            setActivePlanIncludesPt(activeSub.includesPt)
          }
        }

        /* Loading flags lifted */
        setLoadingSub(false)
        setLoadingSessions(false)
        setLoadingProgress(false)
        setLoadingPlan(false)
        setLoadingFeedbacks(false)
        setLoadingProfile(false)

        /* Package detail */
        if (activePackageId) {
          try {
            const pkg = await packageService.get({ id: activePackageId })
            setPackageName(pkg.name)
            setDurationDays(pkg.durationDays)
            setActivePlanIncludesPt(pkg.includesPt ?? false)
          } catch {
            /* use packageName from subscription */
          }
        }
      },
    )
  }, [user?.memberId, clearAuth, navigate, queryClient, t])

  return {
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
  }
}
