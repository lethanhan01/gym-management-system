import { memo, useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  Dumbbell,
  CheckSquare,
  Scale,
  Activity,
  Calendar,
  CalendarX,
  ClipboardList,
  MessageSquare,
  MessageSquareOff,
  User,
  Phone,
  Mail,
} from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'
import { useSubscriptionStore } from '@/stores/subscriptionStore'
import subscriptionService, { type Subscription } from '@/services/subscription.service'
import packageService from '@/services/package.service'
import { attendanceService } from '@/services/attendance.service'
import { trainingSessionService, type TrainingSession } from '@/services/training-session.service'
import { memberService, type MemberProgress, type MemberProfile } from '@/services/member.service'
import { feedbackService, type Feedback } from '@/services/feedback.service'
import api from '@/services/api'
import {
  Alert,
  Avatar,
  Badge,
  Button,
  Card,
  Page,
  PageHeader,
  ProgressBar,
  Skeleton,
  StatCard,
  StatusBadge,
  type BadgeTone,
} from '@/components/ui'
import { hasActiveSubscription, isSubscriptionActive } from '@/lib/subscription'
import { getApiError } from '@/lib/api-error'
import { toast } from '@/lib/toast'

const T = '#42e09e'

function todayYYYYMM() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

function fmtDate(iso: string, locale: string) {
  return new Date(iso).toLocaleDateString(locale, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}

function fmtDatetime(iso: string, locale: string) {
  return new Date(iso).toLocaleDateString(locale, {
    weekday: 'short',
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function todayFull(locale: string) {
  return new Date().toLocaleDateString(locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

const ErrorWidget = memo(function ErrorWidget({
  message,
}: {
  message?: string
}) {
  const { t } = useTranslation('member')
  return (
    <Alert
      tone="danger"
      description={message ?? t('dashboard.errorLoad')}
      className="py-3 px-3.5"
    />
  )
})

const SUB_STATUS_TONE: Record<string, BadgeTone> = {
  active: 'success',
  pending: 'warning',
  expired: 'danger',
  cancelled: 'neutral',
}
const SESSION_STATUS_TONE: Record<string, BadgeTone> = {
  scheduled: 'info',
  in_progress: 'warning',
  completed: 'success',
  cancelled: 'danger',
}
const FEEDBACK_TYPE_TONE: Record<string, BadgeTone> = {
  staff: 'accent',
  equipment: 'warning',
  service: 'info',
}
const FEEDBACK_STATUS_TONE: Record<string, BadgeTone> = {
  resolved: 'success',
  rejected: 'neutral',
  in_progress: 'warning',
}

function resolveFeedbackStatusTone(status: string): BadgeTone {
  return FEEDBACK_STATUS_TONE[status] ?? 'info'
}
const STAT_SKELETON_KEYS = [0, 1, 2, 3] as const

/* ── PT Info Card ── */
const PtInfoCard = memo(function PtInfoCard({
  trainerName,
  trainerPhone,
  trainerEmail,
  activePlanIncludesPt,
  loading,
  onChooseTrainer,
  onRemoveTrainer,
  onChat,
}: {
  trainerName: string | null
  trainerPhone?: string | null
  trainerEmail?: string | null
  activePlanIncludesPt: boolean | null
  loading: boolean
  onChooseTrainer: () => void
  onRemoveTrainer: () => void
  onChat: () => void
}) {
  const { t } = useTranslation('member')
  const { t: tChat } = useTranslation('chat')

  if (loading) return <Skeleton height={200} rounded="2xl" />

  if (activePlanIncludesPt === false) {
    return (
      <Card as="article" variant="compact" padding="sm" className="flex flex-col items-center gap-3 text-center">
        <Avatar size="xl" fallback={<User size={24} />} tone="neutral" />
        <p className="text-sm font-medium text-white">{t('dashboard.pt.sectionTitle')}</p>
        <p className="text-xs text-fg-secondary">{t('dashboard.pt.noPackagePt')}</p>
      </Card>
    )
  }

  if (!trainerName) {
    return (
      <Card as="article" variant="compact" padding="sm" className="flex flex-col items-center gap-3 text-center">
        <Avatar size="xl" fallback={<User size={24} />} tone="neutral" />
        <div>
          <p className="text-sm font-medium text-white">{t('dashboard.pt.sectionTitle')}</p>
          <p className="mt-1 text-xs text-fg-secondary">{t('dashboard.pt.noTrainerAssigned')}</p>
        </div>
        <Button
          variant="outline-white"
          className="w-full text-sm"
          onClick={onChooseTrainer}
        >
          {t('dashboard.pt.chooseTrainer')}
        </Button>
      </Card>
    )
  }

  return (
    <Card as="article" variant="compact" padding="sm" className="flex flex-col gap-4">
      <div className="rogym-eyebrow">{t('dashboard.pt.sectionTitle')}</div>
      {/* Avatar */}
      <div className="flex flex-col items-center gap-3 pt-1">
        <Avatar name={trainerName} size="xl" status="online" />
        <div className="text-center">
          <h3 className="text-base font-bold text-white">{trainerName}</h3>
          <p className="mt-1 text-xs text-fg-secondary">{t('dashboard.pt.trainerIncluded')}</p>
        </div>
      </div>

      {/* Contact info */}
      {(trainerPhone || trainerEmail) && (
        <div className="space-y-2 pt-1 border-t border-white/5">
          {trainerPhone && (
            <div className="flex items-center gap-2.5 text-sm text-fg-secondary">
              <Phone size={14} className="shrink-0 text-action-accent" />
              <span>{trainerPhone}</span>
            </div>
          )}
          {trainerEmail && (
            <div className="flex items-center gap-2.5 text-sm text-fg-secondary">
              <Mail size={14} className="shrink-0 text-action-accent" />
              <span className="truncate">{trainerEmail}</span>
            </div>
          )}
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-col gap-2 pt-1 border-t border-white/5">
        <Button
          variant="primary"
          className="w-full text-sm flex items-center justify-center gap-2"
          onClick={onChat}
        >
          <MessageSquare size={16} />
          {tChat('title', 'Nhắn tin')}
        </Button>
        <Button
          variant="outline-white"
          className="w-full text-sm"
          onClick={onChooseTrainer}
        >
          {t('dashboard.pt.changeTrainer')}
        </Button>
        <Button variant="danger" className="w-full text-sm" onClick={onRemoveTrainer}>
          {t('dashboard.pt.cancelTrainer')}
        </Button>
      </div>
    </Card>
  )
})

/* ── Subscription card ── */
const SubscriptionCard = memo(function SubscriptionCard({
  subscription,
  packageName,
  durationDays,
  loading,
  error,
}: {
  subscription: Subscription | null
  packageName: string
  durationDays: number
  loading: boolean
  error: boolean
}) {
  const { t, i18n } = useTranslation('member')
  const navigate = useNavigate()
  if (loading) return <Skeleton height={140} rounded="2xl" />
  if (error) return <ErrorWidget />

  if (!subscription) {
    return (
      <Card as="article" variant="compact" padding="md" className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <span className="text-base font-bold text-white">{t('dashboard.subscription.sectionTitle')}</span>
          <Badge tone="neutral">{t('dashboard.subscription.noPackage')}</Badge>
        </div>
        <p className="text-sm text-fg-secondary">
          {t('dashboard.subscription.noPackageDesc')}
        </p>
        <Button
          variant="primary"
          className="self-start"
          onClick={() => navigate('/member/subscription/setup')}
        >
          {t('dashboard.subscription.choosePlan')}
        </Button>
      </Card>
    )
  }

  const endMs = new Date(subscription.endDate).getTime()
  const startMs = new Date(subscription.startDate).getTime()
  const isExpired = subscription.status === 'expired' || Date.now() > endMs
  const daysLeft = subscription.daysLeft ?? Math.max(0, Math.ceil((endMs - Date.now()) / 86400000))
  const spanDays = Math.round((endMs - startMs) / 86400000)
  const totalDays = spanDays > 0 ? spanDays : durationDays || 1
  const daysUsed = Math.max(0, totalDays - daysLeft)
  const pct = Math.min(100, Math.max(0, Math.round((daysUsed / totalDays) * 100)))

  return (
    <Card as="article" variant="compact" padding="md" className="flex flex-col gap-4">
      <div className="flex items-center gap-3 flex-wrap">
        <span className="font-heading text-xl text-fg-primary tracking-wider">
          {packageName || subscription.packageName || t('dashboard.subscription.sectionTitle')}
        </span>
        <StatusBadge
          status={subscription.status}
          label={t('dashboard.subStatusLabel.' + subscription.status, subscription.status)}
          tone={SUB_STATUS_TONE[subscription.status]}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <ProgressBar
          value={pct}
          tone={isExpired ? 'danger' : 'accent'}
          size="md"
        />

        <div className="flex justify-between text-xs text-fg-secondary">
          <span>
            {daysUsed}/{totalDays} {t('dashboard.subscription.daysUsed')}
          </span>
          <span className={`font-semibold ${isExpired ? 'text-status-danger-fg' : 'text-action-accent'}`}>
            {isExpired ? t('dashboard.subscription.expired') : t('dashboard.subscription.daysLeft', { count: daysLeft })}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-4 flex-wrap text-sm text-fg-secondary">
        <span>
          {t('dashboard.subscription.startDate')} <strong className="text-white font-semibold">{fmtDate(subscription.startDate, i18n.language)}</strong>
        </span>
        <span>
          {t('dashboard.subscription.endDate')}{' '}
          <strong className={isExpired ? 'text-red-400 font-semibold' : 'text-white font-semibold'}>
            {fmtDate(subscription.endDate, i18n.language)}
          </strong>
        </span>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        {isExpired ? (
          <Button
            variant="primary"
            className="self-start"
            onClick={() => navigate('/member/subscription/renew')}
          >
            {t('dashboard.subscription.renew')}
          </Button>
        ) : null}
        <Button
          variant="outline-white"
          className="self-start"
          onClick={() => navigate('/member/subscription/current')}
        >
          {t('dashboard.subscription.viewDetail')}
        </Button>
      </div>
    </Card>
  )
})

/* ── Upcoming sessions widget ── */
const SessionsWidget = memo(function SessionsWidget({
  sessions,
  loading,
  error,
}: {
  sessions: TrainingSession[]
  loading: boolean
  error: boolean
}) {
  const { t, i18n } = useTranslation('member')
  const navigate = useNavigate()
  if (loading) return <Skeleton height={120} rounded="2xl" />
  if (error) return <ErrorWidget />

  return (
    <Card as="article" variant="compact" padding="sm" className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="text-base font-bold text-white">{t('dashboard.sessions.widgetTitle')}</span>
        <Button
          variant="text-accent"
          className="text-xs"
          onClick={() => navigate('/member/workout/sessions')}
        >
          {t('dashboard.viewAll')}
        </Button>
      </div>
      {sessions.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-6">
          <CalendarX size={32} className="text-fg-secondary" />
          <span className="text-sm text-fg-secondary">{t('workout.schedule.noUpcoming')}</span>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {sessions.map((s) => (
            <Button
              variant="plain"
              size="compact"
              type="button"
              key={s.sessionId}
              className="w-full text-left flex items-center justify-between py-2.5 px-3 rounded-xl bg-white/[0.04] cursor-pointer hover:bg-white/[0.08] transition-colors"
              onClick={() => navigate(`/member/workout/sessions?sessionId=${s.sessionId}`)}
            >
              <div className="flex items-center gap-2.5">
                <Calendar size={14} color={T} />
                <div>
                  <p className="text-sm font-semibold text-white">{fmtDatetime(s.startTime, i18n.language)}</p>
                  {s.trainerName && (
                    <p className="text-xs text-fg-secondary">
                      {t('dashboard.trainerPrefix')}: {s.trainerName}
                      {s.roomName ? ` · ${s.roomName}` : ''}
                    </p>
                  )}
                </div>
              </div>
              <StatusBadge
                status={s.status}
                label={t('dashboard.sessionStatusLabel.' + s.status, s.status)}
                tone={SESSION_STATUS_TONE[s.status]}
              />
            </Button>
          ))}
        </div>
      )}
    </Card>
  )
})

/* ── Workout plan widget ── */
const WorkoutWidget = memo(function WorkoutWidget({
  plan,
  loading,
  error,
}: {
  plan: { name: string } | null
  loading: boolean
  error: boolean
}) {
  const { t } = useTranslation('member')
  const navigate = useNavigate()
  if (loading) return <Skeleton height={100} rounded="2xl" />
  if (error) return <ErrorWidget />

  return (
    <Card as="article" variant="compact" padding="sm" className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="text-base font-bold text-white">{t('dashboard.workoutPlan.widgetTitle')}</span>
        <Button
          variant="text-accent"
          className="text-xs"
          onClick={() => navigate('/member/workout/plan')}
        >
          {t('dashboard.viewDetail')}
        </Button>
      </div>
      {plan ? (
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-white">{plan.name}</p>
            <p className="text-xs text-fg-secondary mt-0.5">{t('dashboard.subStatusLabel.active')}</p>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ClipboardList size={16} className="text-fg-secondary" />
            <span className="text-sm text-fg-secondary">{t('workout.myPlan.emptyTitle')}</span>
          </div>
        </div>
      )}
    </Card>
  )
})

/* ── Feedback widget ── */
const FeedbackWidget = memo(function FeedbackWidget({
  feedbacks,
  loading,
  error,
}: {
  feedbacks: Feedback[]
  loading: boolean
  error: boolean
}) {
  const { t } = useTranslation('member')
  const navigate = useNavigate()
  if (loading) return <Skeleton height={100} rounded="2xl" />
  if (error) return <ErrorWidget />

  return (
    <Card as="article" variant="compact" padding="sm" className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="text-base font-bold text-white">{t('dashboard.feedbackWidget.widgetTitle')}</span>
        <Button
          variant="text-accent"
          className="text-xs"
          onClick={() => navigate('/member/feedback')}
        >
          {t('dashboard.viewAll')}
        </Button>
      </div>
      {feedbacks.length === 0 ? (
        <div className="flex items-center gap-2 py-2">
          <MessageSquareOff size={16} className="text-fg-secondary" />
          <span className="text-sm text-fg-secondary">{t('feedback.list.emptyNone')}</span>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {feedbacks.map((fb) => (
            <div
              key={fb.feedbackId}
              className="flex items-start gap-3 py-2.5 px-3 rounded-xl bg-white/[0.04]"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <Badge tone={FEEDBACK_TYPE_TONE[fb.feedbackType]}>
                    {t('dashboard.feedbackTypeLabel.' + fb.feedbackType, fb.feedbackType)}
                  </Badge>
                  <Badge tone={resolveFeedbackStatusTone(fb.status)}>
                    {t('dashboard.feedbackStatusLabel.' + fb.status, fb.status)}
                  </Badge>
                </div>
                <p className="text-xs text-fg-secondary line-clamp-1">{fb.content}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  )
})

/* ── Main page ── */
export default function MemberDashboardPage() {
  const { t, i18n } = useTranslation('member')
  const navigate = useNavigate()
  const location = useLocation()
  const user = useAuthStore(state => state.user)
  const clearAuth = useAuthStore(state => state.clearAuth)
  const setResolvedStatus = useSubscriptionStore((s) => s.setResolvedStatus)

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

  const todayDescription = useMemo(() => todayFull(i18n.language), [i18n.language])
  const handleChooseTrainer = useCallback(() => navigate('/member/choose-trainer'), [navigate])
  const handleChat = useCallback(() => navigate('/member/chat'), [navigate])
  const handleRemoveTrainer = useCallback(async () => {
    try {
      await memberService.selfAssignTrainer(null)
      if (user?.memberId) {
        const updatedProfile = await memberService.getProfile(user.memberId)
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
      memberService.getProgress(memberId, { limit: 1 }),
      attendanceService.getAttendance({ memberId, month: todayYYYYMM() }),
      api.get(`/workout-plans/members/${memberId}/assignments`, {
        params: { status: 'active', limit: 1 },
      }),
      feedbackService.list({ pageSize: 2, sort: 'created_at:desc' }),
      memberService.getProfile(memberId),
    ]).then(
      async ([subsR, sessionsR, progressR, attendanceR, workoutR, feedbackR, profileR]) => {
        let activePackageId: string | undefined

        /* Subscription */
        if (subsR.status === 'fulfilled') {
          const subs = subsR.value
          const validActive = subs.find((s) => isSubscriptionActive(s))
          const active = validActive ?? subs.find((s) => s.status === 'active') ?? subs[0] ?? null
          setSubscription(active)
          setResolvedStatus(hasActiveSubscription(subs), memberId)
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

        /* Tất cả loading state về false cùng lúc → tất cả component hiện ra trong 1 render */
        setLoadingSub(false)
        setLoadingSessions(false)
        setLoadingProgress(false)
        setLoadingPlan(false)
        setLoadingFeedbacks(false)
        setLoadingProfile(false)

        /* Package detail — non-blocking, update card sau khi skeleton đã lift */
        if (activePackageId) {
          try {
            const pkg = await packageService.get(activePackageId)
            setPackageName(pkg.name)
            setDurationDays(pkg.durationDays)
            setActivePlanIncludesPt(pkg.includesPt ?? false)
          } catch {
            /* use packageName from subscription */
          }
        }
      },
    )

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.memberId])

  return (
    <Page>
      <PageHeader
        eyebrow="Member workspace"
        title={t('dashboard.greeting', { name: user?.fullName ?? t('dashboard.greetingFallback') })}
        description={todayDescription}
      />

      <main className="grid gap-6 xl:grid-cols-[1fr_300px]">
        {/* ── LEFT: main content ── */}
        <section className="flex flex-col gap-6 min-w-0">
          {/* Subscription card */}
          <SubscriptionCard
            subscription={subscription}
            packageName={packageName}
            durationDays={durationDays}
            loading={loadingSub}
            error={errorSub}
          />

          {/* Stats row */}
          <section aria-label="Quick Stats" className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {loadingProgress ? (
              <>
                {STAT_SKELETON_KEYS.map((i) => (
                  <Skeleton key={i} height={88} rounded="2xl" />
                ))}
              </>
            ) : (
              <>
                <StatCard
                  icon={<Dumbbell size={18} />}
                  label={t('dashboard.stats.sessionsThisMonth')}
                  value={sessionsThisMonth}
                  hint={t('dashboard.stats.unitSession')}
                  to="/member/workout/sessions"
                />
                <StatCard
                  icon={<CheckSquare size={18} />}
                  label={t('dashboard.stats.checkInsThisMonth')}
                  value={sessionsThisMonth}
                  hint={t('dashboard.stats.unitTimes')}
                  to="/member/attendance"
                />
                <StatCard
                  icon={<Scale size={18} />}
                  label={t('dashboard.stats.currentWeight')}
                  value={progress?.weight ? `${Number(progress.weight).toFixed(1)} kg` : '—'}
                  to="/member/progress"
                />
                <StatCard
                  icon={<Activity size={18} />}
                  label="BMI"
                  value={progress?.bmi ? Number(progress.bmi).toFixed(1) : '—'}
                  to="/member/progress"
                />
              </>
            )}
          </section>

          {/* Bottom 3 widgets */}
          <section aria-label="Recent Activities" className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <SessionsWidget sessions={sessions} loading={loadingSessions} error={errorSessions} />
            <WorkoutWidget plan={workoutPlan} loading={loadingPlan} error={errorPlan} />
            <FeedbackWidget
              feedbacks={feedbacks}
              loading={loadingFeedbacks}
              error={errorFeedbacks}
            />
          </section>
        </section>

        {/* ── RIGHT: PT info card (sticky) ── */}
        <aside className="xl:sticky xl:top-6 xl:self-start">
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
        </aside>
      </main>
    </Page>
  )
}

