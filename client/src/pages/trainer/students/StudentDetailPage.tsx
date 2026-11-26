import { FormEvent, lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react'
import { SessionDetailModal } from '@/components/trainer/SessionDetailModal'
import { useParams, useSearchParams } from 'react-router-dom'
import { Button, ButtonLink, SubmitButton } from '@/components/ui/actions'
import { Badge, Card, CardTitle, StatusBadge, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/data-display'
import { ProgressBar } from '@/components/ui/feedback'
import { DatePickerInput, Form, FormField, Select, Textarea } from '@/components/ui/forms'
import { Page, PageEmptyState, PageErrorState, PageHeader, PageSkeleton } from '@/components/ui/layout'
import { TabsBar } from '@/components/ui/navigation'
import { Modal } from '@/components/ui/overlay'
import { ArrowLeft, CalendarPlus, ClipboardList, MessageSquare, Plus, TrendingUp } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { getApiError } from '@/lib/api-error'
import { formatDate, formatDateTime, todayInput } from '@/utils/date'
import { memberService } from '@/services/member.service'
import type { MemberProgress, TrainerStudentDetail } from '@/types/member'
import { trainingSessionService } from '@/services/training-session.service'
import type { TrainingSession } from '@/types/training-session'
import workoutService from '@/services/workout.service'
import type { WorkoutAssignmentSummary, WorkoutPlan } from '@/types/workout'
import { PageLoader } from '@/components/shared/spinner/Spinner'

type Tab = 'overview' | 'sessions' | 'workout'

const StudentProgressChart = lazy(() => import('@/components/charts/StudentProgressChart'))

export default function StudentDetailPage() {
  const { t } = useTranslation('trainer')
  const { t: tChat } = useTranslation('chat')
  const { id = '' } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()
  const tab = (searchParams.get('tab') as Tab) || 'overview'
  const [student, setStudent] = useState<TrainerStudentDetail | null>(null)
  const [sessions, setSessions] = useState<TrainingSession[]>([])
  const [progress, setProgress] = useState<MemberProgress[]>([])
  const [assignments, setAssignments] = useState<WorkoutAssignmentSummary[]>([])
  const [activePlan, setActivePlan] = useState<WorkoutPlan | null>(null)
  const [plans, setPlans] = useState<WorkoutPlan[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [assignOpen, setAssignOpen] = useState(false)
  const [assignPlanId, setAssignPlanId] = useState('')
  const [assignDate, setAssignDate] = useState(todayInput())
  const [assignNotes, setAssignNotes] = useState('')
  const [assigning, setAssigning] = useState(false)
  const [unassignOpen, setUnassignOpen] = useState(false)
  const [openedSessionId, setOpenedSessionId] = useState<string | null>(null)
  const [unassigning, setUnassigning] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [studentData, sessionResult, progressData, assignmentData, planData] =
        await Promise.all([
          memberService.getById({ memberId: id }),
trainingSessionService.getSessions({ memberId: id, pageSize: 100, sort: 'start_time:desc' }),
          memberService.getProgress({ memberId: id, limit: 100 }),
          workoutService.getAssignments({ memberId: id, limit: 20 }),
          workoutService.getPlans(),
        ])
      setStudent(studentData)
      setSessions(sessionResult.data)
      setProgress(progressData)
      setAssignments(assignmentData)
      setPlans(planData.filter((plan) => plan.status === 'active'))
      const firstActive = assignmentData.find((item) => item.status === 'active')
      setActivePlan(firstActive ? await workoutService.getPlan({ id: firstActive.planId }) : null)
    } catch (err) {
      setError(getApiError(err, t('students.detail.error.loadFailed')))
    } finally {
      setLoading(false)
    }
  }, [id, t])

  useEffect(() => {
    void load()
  }, [load])

  const chartData = useMemo(
    () =>
      [...progress].reverse().map((item) => ({
        date: formatDate(item.recordedAt),
        weight: item.weight ? Number(item.weight) : null,
        bmi: item.bmi ? Number(item.bmi) : null,
      })),
    [progress]
  )
  const activeSubscription = useMemo(
    () => student?.subscriptions.find((item) => item.status === 'active') ?? null,
    [student?.subscriptions]
  )
  const upcomingSession = useMemo(() => {
    const now = Date.now()
    return sessions.reduce<TrainingSession | undefined>((next, item) => {
      if (item.status !== 'scheduled') return next
      const startTime = new Date(item.startTime).getTime()
      if (startTime <= now) return next
      if (!next || startTime < new Date(next.startTime).getTime()) return item
      return next
    }, undefined)
  }, [sessions])
  const assignmentHistory = useMemo(
    () => assignments.filter((item) => item.status !== 'active'),
    [assignments]
  )
  const activeAssignments = useMemo(
    () => assignments.filter((item) => item.status === 'active'),
    [assignments]
  )
  const latestProgress = progress[0]

  function selectTab(nextTab: Tab) {
    const next = new URLSearchParams(searchParams)
    next.set('tab', nextTab)
    setSearchParams(next)
  }

  async function handleAssign(event: FormEvent) {
    event.preventDefault()
    if (!assignPlanId) return
    setAssigning(true)
    setError(null)
    try {
      await workoutService.assignPlan(id, {
        planId: Number(assignPlanId),
        startDate: assignDate,
        notes: assignNotes.trim() || undefined,
      })
      setAssignOpen(false)
      setAssignNotes('')
      await load()
      selectTab('workout')
    } catch (err) {
      setError(getApiError(err, t('students.detail.error.assignFailed')))
    } finally {
      setAssigning(false)
    }
  }

  async function handleUnassign() {
    const target = activeAssignments[0]
    if (!target) return
    setUnassigning(true)
    try {
      await workoutService.unassignMember(target.assignmentId)
      setUnassignOpen(false)
      await load()
    } catch (err) {
      setError(getApiError(err, t('students.detail.error.unassignFailed')))
    } finally {
      setUnassigning(false)
    }
  }

  if (loading)
    return (
      <Page>
        <PageSkeleton rows={6} />
      </Page>
    )
  if (error && !student)
    return (
      <Page>
        <PageErrorState message={error} onRetry={load} />
      </Page>
    )
  if (!student) return null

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
        eyebrow={student.memberCode}
        title={student.fullName}
        description={`${student.email} · ${student.phone ?? t('students.detail.profile.noPhone')}`}
        actions={
          <>
            <ButtonLink
              variant="outline-green"
              to={`/trainer/chat?memberId=${id}`}
            >
              <MessageSquare size={16} /> {tChat('title', 'Nhắn tin')}
            </ButtonLink>
            <ButtonLink
              variant="outline-white"
              to={`/trainer/sessions/create?memberId=${id}`}
            >
              <CalendarPlus size={16} /> {t('students.detail.createSession')}
            </ButtonLink>
            <ButtonLink variant="primary" to={`/trainer/students/${id}/progress`}>
              <TrendingUp size={16} /> {t('students.detail.recordProgress')}
            </ButtonLink>
          </>
        }
      />
      {error && <PageErrorState message={error} onRetry={load} />}

      <TabsBar
        items={[
          { value: 'overview', label: t('students.detail.tabs.overview') },
          { value: 'sessions', label: t('students.detail.tabs.sessions') },
          { value: 'workout', label: t('students.detail.tabs.workout') },
        ]}
        value={tab}
        onChange={(v) => selectTab(v as Tab)}
        variant="pills"
        aria-label={t('students.detail.tabs.overview')}
      />

      {tab === 'overview' && (
        <div className="grid gap-5 lg:grid-cols-2">
          <Card as="section" variant="compact" padding="md">
            <CardTitle as="h2" size="md" className="mb-5">{t('students.detail.profile.title')}</CardTitle>
            <Info label={t('students.detail.profile.memberCode')} value={student.memberCode} />
            <Info label={t('students.detail.profile.email')} value={student.email} />
            <Info label={t('students.detail.profile.phone')} value={student.phone ?? t('students.detail.profile.noPhone')} />
            <Info label={t('students.detail.profile.dob')} value={formatDate(student.dateOfBirth)} />
            <Info label={t('students.detail.profile.address')} value={student.address ?? t('students.detail.profile.noAddress')} />
          </Card>

          <Card as="section" variant="compact" padding="md">
            <CardTitle as="h2" size="md" className="mb-5">{t('students.detail.training.title')}</CardTitle>
            <Info
              label={t('students.detail.training.currentPackage')}
              value={activeSubscription?.packageName ?? t('students.detail.training.noPackage')}
            />
            <Info label={t('students.detail.training.expiry')} value={formatDate(activeSubscription?.endDate)} />
            <Info label={t('students.detail.training.nextSession')} value={formatDateTime(upcomingSession?.startTime)} />
            <Info
              label={t('students.detail.training.latestWeight')}
              value={
                latestProgress?.weight
                  ? `${Number(latestProgress.weight).toFixed(1)} kg`
                  : t('students.detail.training.noWeight')
              }
            />
            <Info label={t('students.detail.training.goal')} value={latestProgress?.goal ?? t('students.detail.training.noGoal')} />
          </Card>

          {activeAssignments.map((assignment) => (
            <Card
              as="section"
              key={assignment.assignmentId}
              variant="compact"
              tone={assignment.assignedByStaffId ? 'accent' : undefined}
              padding="md"
              className="relative lg:col-span-2"
            >
              <span
                className={`absolute right-5 top-5 rounded-full border px-3 py-1 text-xs font-medium ${
                  assignment.assignedByStaffId
                    ? 'border-action-accent-soft bg-action-accent-soft text-action-accent'
                    : 'border-status-warning-border bg-status-warning-bg text-status-warning-fg'
                }`}
              >
                {assignment.assignedByStaffId
                  ? t('students.detail.plan.ptAssigned')
                  : t('students.detail.plan.personal')}
              </span>
              <CardTitle as="h2" size="md" className="mb-2 pr-28">
                {assignment.plan?.name ?? t('students.detail.plan.notFound')}
              </CardTitle>
              <p className="mb-4 text-sm text-fg-secondary">
                {assignment.plan?.description ?? t('students.detail.plan.noDescription')}
              </p>

              {assignment.progress && (
                <div className="mb-4 rounded-xl border border-line-subtle bg-surface-sunken p-3.5">
                  <ProgressBar
                    value={assignment.progress.percentage}
                    label={t('students.detail.plan.progressLabel')}
                    showValue
                    tone="accent"
                    size="sm"
                  />
                  <div className="mt-2 flex items-center justify-between text-[11px] text-fg-dim">
                    <span>
                      {t('students.detail.plan.progressSets', {
                        completed: assignment.progress.completedSets,
                        total: assignment.progress.totalTargetSets,
                      })}
                    </span>
                    <span>
                      {t('students.detail.plan.progressDays', {
                        completed: assignment.progress.completedDays,
                        total: assignment.progress.totalDays,
                      })}
                    </span>
                  </div>
                </div>
              )}

              <Button
                variant="text"
                className="text-xs"
                onClick={() => selectTab('workout')}
              >
                {t('students.detail.workout.detail')}
              </Button>
            </Card>
          ))}

          <Card as="section" variant="compact" padding="md" className="lg:col-span-2">
            <div className="mb-4 flex items-center justify-between">
              <CardTitle as="h2" size="md">{t('students.detail.progress.title')}</CardTitle>
              <ButtonLink
                variant="primary"
                to={`/trainer/students/${id}/progress`}
              >
                <Plus size={15} /> {t('students.detail.progress.addNew')}
              </ButtonLink>
            </div>
            {progress.length === 0 ? (
              <p className="text-sm text-fg-secondary">{t('students.detail.progress.noData')}</p>
            ) : (
              <div className="h-64">
                <Suspense fallback={<PageLoader minHeight="100%" />}>
                  <StudentProgressChart data={chartData} />
                </Suspense>
              </div>
            )}
          </Card>

          {progress.length > 0 && (
            <Card as="section" variant="compact" padding="md" className="lg:col-span-2">
              <CardTitle as="h2" size="md" className="mb-4">{t('students.detail.progress.historyTitle')}</CardTitle>
              <div className="overflow-x-auto">
                <Table className="w-full text-sm">
                  <TableHeader>
                    <TableRow className="border-b border-line-subtle">
                      <TableHead className="pb-2 text-left text-xs font-medium text-fg-dim">{t('students.detail.progress.colDate')}</TableHead>
                      <TableHead className="pb-2 text-right text-xs font-medium text-fg-dim">{t('students.detail.progress.colWeight')}</TableHead>
                      <TableHead className="pb-2 text-right text-xs font-medium text-fg-dim">{t('students.detail.progress.colBmi')}</TableHead>
                      <TableHead className="pb-2 pl-4 text-left text-xs font-medium text-fg-dim">{t('students.detail.progress.colGoal')}</TableHead>
                      <TableHead className="pb-2 pl-4 text-left text-xs font-medium text-fg-dim">{t('students.detail.progress.colNotes')}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {progress.map((item) => (
                      <TableRow key={item.progressId} className="border-b border-line-subtle last:border-0">
                        <TableCell className="py-2.5 text-fg-primary">{formatDate(item.recordedAt)}</TableCell>
                        <TableCell className="py-2.5 text-right text-fg-primary">
                          {item.weight ? `${Number(item.weight).toFixed(1)} kg` : '—'}
                        </TableCell>
                        <TableCell className="py-2.5 text-right text-fg-primary">
                          {item.bmi ? Number(item.bmi).toFixed(1) : '—'}
                        </TableCell>
                        <TableCell className="py-2.5 pl-4 text-fg-secondary">
                          {item.goal ?? '—'}
                        </TableCell>
                        <TableCell className="py-2.5 pl-4 text-fg-secondary">
                          {item.notes ?? '—'}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </Card>
          )}
        </div>
      )}

      {tab === 'sessions' &&
        (sessions.length === 0 ? (
          <PageEmptyState
            title={t('students.detail.sessions.noSessions')}
            action={
              <ButtonLink
                variant="primary"
                to={`/trainer/sessions/create?memberId=${id}`}
              >
                {t('students.detail.sessions.createFirst')}
              </ButtonLink>
            }
          />
        ) : (
          <div className="grid gap-3">
            {sessions.map((session) => (
              <Button
                variant="plain"
                key={session.sessionId}
                type="button"
                onClick={() => setOpenedSessionId(session.sessionId)}
                className="flex w-full items-center justify-between gap-4 rounded-2xl border border-border-default bg-surface-card p-5 text-left transition-colors hover:border-line-accent-subtle"
              >
                <div>
                  <div className="font-semibold text-fg-primary">
                    {formatDateTime(session.startTime)}
                  </div>
                  <div className="mt-1 text-sm text-fg-secondary">
                    {session.roomName ?? t('students.detail.sessions.noRoom')}
                  </div>
                </div>
                <Badge status={session.status} domain="session" />
              </Button>
            ))}
          </div>
        ))}

      {tab === 'workout' && (
        <div className="space-y-5">
          <div className="flex justify-end">
            <Button
              variant="primary"
              onClick={() => setAssignOpen(true)}
            >
              <ClipboardList size={16} /> {t('students.detail.workout.assignNew')}
            </Button>
          </div>
          {!activePlan ? (
            <PageEmptyState
              title={t('students.detail.workout.noActivePlan')}
              description={t('students.detail.workout.noActivePlanDesc')}
            />
          ) : (
            <section className="rounded-2xl border border-border-default bg-surface-card p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-fg-primary">{activePlan.name}</h2>
                  <p className="mt-2 text-sm text-fg-secondary">
                    {activePlan.description ?? t('students.detail.plan.noDescription')}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  {activeAssignments[0] && (
                    <span
                      className={`rounded-full border px-3 py-1 text-xs font-medium ${
                        activeAssignments[0].assignedByStaffId
                          ? 'border-action-accent-soft bg-action-accent-soft text-action-accent'
                          : 'border-status-warning-border bg-status-warning-bg text-status-warning-fg'
                      }`}
                    >
                      {activeAssignments[0].assignedByStaffId
                        ? t('students.detail.plan.ptAssigned')
                        : t('students.detail.plan.personal')}
                    </span>
                  )}
                  {activeAssignments[0]?.assignedByStaffId && (
                    <Button
                      variant="danger"
                      className="rounded-full"
                      onClick={() => setUnassignOpen(true)}
                    >
                      {t('students.detail.workout.unassign')}
                    </Button>
                  )}
                </div>
              </div>

              {activeAssignments[0]?.progress && (
                <div className="mt-5 rounded-2xl border border-line-subtle bg-surface-sunken p-4">
                  <ProgressBar
                    value={activeAssignments[0].progress.percentage}
                    label={t('students.detail.workout.progressTitle')}
                    showValue
                    tone="accent"
                    size="md"
                  />
                  <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
                    <div className="rounded-lg border border-line-subtle/50 bg-surface-sunken p-2">
                      <p className="text-[11px] text-fg-dim">Sets</p>
                      <p className="mt-0.5 font-bold text-fg-primary">
                        {t('students.detail.workout.progressSets', {
                          completed: activeAssignments[0].progress.completedSets,
                          total: activeAssignments[0].progress.totalTargetSets,
                        })}
                      </p>
                    </div>
                    <div className="rounded-lg border border-line-subtle/50 bg-surface-sunken p-2">
                      <p className="text-[11px] text-fg-dim">Days</p>
                      <p className="mt-0.5 font-bold text-fg-primary">
                        {t('students.detail.workout.progressDays', {
                          completed: activeAssignments[0].progress.completedDays,
                          total: activeAssignments[0].progress.totalDays,
                        })}
                      </p>
                    </div>
                    <div className="rounded-lg border border-line-subtle/50 bg-surface-sunken p-2">
                      <p className="text-[11px] text-fg-dim">Sessions</p>
                      <p className="mt-0.5 font-bold text-fg-primary">
                        {t('students.detail.workout.progressSessions', {
                          count: activeAssignments[0].progress.totalSessionsLogged,
                        })}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div className="mt-6 grid gap-4 lg:grid-cols-2">
                {activePlan.days?.map((day) => (
                  <div
                    key={day.planDayId}
                    className="rounded-2xl border border-line-subtle bg-surface-sunken p-4"
                  >
                    <div className="font-semibold text-fg-primary">
                      {day.dayNumber}. {day.name}
                    </div>
                    <div className="mt-3 space-y-2">
                      {day.exercises?.map((item) => (
                        <div
                          key={item.planExerciseId}
                          className="rounded-xl border border-line-subtle/40 bg-surface-sunken p-3 text-sm"
                        >
                          <div className="font-medium text-fg-primary">
                            {item.exercise?.name ?? t('plans.builder.editExerciseModal.defaultName')}
                          </div>
                          <div className="mt-1 text-xs text-fg-dim">
                            {item.targetSets} sets ·{' '}
                            {item.targetReps
                              ? `${item.targetReps} reps`
                              : `${item.targetDurationSec ?? 0}s`}
                            {item.targetWeightKg ? ` · ${Number(item.targetWeightKg)}kg` : ''}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
          {assignmentHistory.length > 0 && (
            <section className="rounded-2xl border border-border-default bg-surface-card p-6">
              <h2 className="mb-4 text-lg font-bold text-fg-primary">{t('students.detail.workout.historyTitle')}</h2>
              <div className="space-y-3">
                {assignmentHistory.map((item) => (
                  <div
                    key={item.assignmentId}
                    className="flex items-center justify-between gap-4 rounded-xl border border-line-subtle p-3"
                  >
                    <div>
                      <div className="text-sm font-medium text-fg-primary">
                        {item.plan?.name ?? t('students.detail.plan.notFound')}
                      </div>
                      <div className="text-xs text-fg-dim">
                        {t('students.detail.workout.startedOn', { date: formatDate(item.startDate) })}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                          item.assignedByStaffId
                            ? 'border-action-accent-soft bg-action-accent-soft text-action-accent'
                            : 'border-status-warning-border bg-status-warning-bg text-status-warning-fg'
                        }`}
                      >
                        {item.assignedByStaffId
                          ? t('students.detail.plan.ptAssigned')
                          : t('students.detail.plan.personal')}
                      </span>
                      <StatusBadge status={item.status} />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      <Modal
        open={assignOpen}
        title={t('students.detail.assignModal.title')}
        onClose={() => setAssignOpen(false)}
        footer={
          <>
            <Button
              variant="outline-white"
              onClick={() => setAssignOpen(false)}
            >
              {t('students.detail.assignModal.cancel')}
            </Button>
            <SubmitButton form="assign-plan-form" loading={assigning} disabled={!assignPlanId}>
              {t('students.detail.assignModal.submit')}
            </SubmitButton>
          </>
        }
      >
        <Form id="assign-plan-form" className="space-y-4" noValidate onSubmit={handleAssign}>
          <FormField label={t('students.detail.assignModal.fieldPlan')} htmlFor="assign-plan-select" required>
            <Select
              id="assign-plan-select"
              value={assignPlanId}
              onValueChange={setAssignPlanId}
              required
              options={[
                { value: '', label: t('students.detail.assignModal.selectPlan') },
                ...plans.map((plan) => ({
                  value: plan.planId,
                  label: plan.name,
                })),
              ]}
            />
          </FormField>
          <FormField label={t('students.detail.assignModal.fieldStartDate')}>
            <DatePickerInput value={assignDate} onChange={(value) => setAssignDate(value)} />
          </FormField>
          <FormField label={t('students.detail.assignModal.fieldNotes')} htmlFor="assign-plan-notes">
            <Textarea
              id="assign-plan-notes"
              className="min-h-24"
              value={assignNotes}
              onChange={(event) => setAssignNotes(event.target.value)}
            />
          </FormField>
          <p className="text-xs leading-5 text-status-warning-fg">
            {t('students.detail.assignModal.warning')}
          </p>
          <Button type="submit" variant="plain" className="hidden" aria-hidden="true" tabIndex={-1} />
        </Form>
      </Modal>

      <Modal
        open={unassignOpen}
        title={t('students.detail.unassignModal.title')}
        onClose={() => setUnassignOpen(false)}
        footer={
          <>
            <Button
              variant="outline-white"
              onClick={() => setUnassignOpen(false)}
              disabled={unassigning}
            >
              {t('students.detail.unassignModal.cancel')}
            </Button>
            <Button
              variant="danger"
              onClick={handleUnassign}
              disabled={unassigning}
            >
              {unassigning
                ? t('students.detail.unassignModal.submitting')
                : t('students.detail.unassignModal.submit')}
            </Button>
          </>
        }
      >
        <p className="text-sm text-fg-secondary">
          {t('students.detail.unassignModal.confirm', { name: activePlan?.name ?? '' })}
        </p>
      </Modal>

      <SessionDetailModal
        sessionId={openedSessionId}
        onClose={() => setOpenedSessionId(null)}
        onUpdate={load}
      />
    </Page>
  )
}

function Info({ label, value }: Readonly<{ label: string; value: string }>) {
  return (
    <div className="flex items-start justify-between gap-5 border-b border-line-subtle py-3 last:border-0">
      <span className="text-sm text-fg-dim">{label}</span>
      <span className="text-right text-sm font-medium text-fg-primary">{value}</span>
    </div>
  )
}
