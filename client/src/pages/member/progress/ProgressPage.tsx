import { lazy, Suspense, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import type { TFunction } from 'i18next'
import { useTranslation } from 'react-i18next'
import { Scale, Activity, Dumbbell, Play } from 'lucide-react'
import {
  Alert,
  Badge,
  Box,
  Button,
  Card,
  Flex,
  Form,
  FormField,
  Grid,
  Heading,
  HStack,
  Input,
  Page,
  PageErrorState,
  PageHeader,
  PageSkeleton,
  ProgressBar,
  StatCard,
  Text,
  VStack,
} from '@/components/ui'
import { memberProgressService, type MemberProgress } from '@/services/member-progress.service'
import { memberService } from '@/services/member.service'
import workoutService, { type WorkoutAssignmentSummary } from '@/services/workout.service'
import { useAuthStore } from '@/stores/authStore'
import { getApiError } from '@/lib/api-error'
import { PageLoader } from '@/components/shared/Spinner'
import { cn } from '@/lib/utils'

const MemberWeightChart = lazy(() => import('@/components/charts/MemberWeightChart'))

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}

function fmtDateShort(iso: string) {
  const d = new Date(iso)
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`
}

function bmiLabel(bmi: number, t: TFunction<'member'>): string {
  if (bmi < 18.5) return t('progress.bmiLabel.underweight')
  if (bmi < 25) return t('progress.bmiLabel.normal')
  if (bmi < 30) return t('progress.bmiLabel.overweight')
  return t('progress.bmiLabel.obese')
}

function bmiTone(bmi: number): 'warning' | 'success' | 'danger' {
  if (bmi < 18.5) return 'warning'
  if (bmi < 25) return 'success'
  if (bmi < 30) return 'warning'
  return 'danger'
}

const BMI_TONE_CLASS: Record<'warning' | 'success' | 'danger', string> = {
  warning: 'text-status-warning-fg',
  success: 'text-status-success-fg',
  danger: 'text-status-danger-fg',
}

function computeBmi(weightKg: number, heightCm: number): number {
  const hm = heightCm / 100
  return Math.round((weightKg / (hm * hm)) * 10) / 10
}

function SelfReportForm({ onSuccess, t }: Readonly<{ onSuccess: () => void; t: TFunction<'member'> }>) {
  const [weight, setWeight] = useState('')
  const [height, setHeight] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const weightNum = Number.parseFloat(weight)
  const heightNum = Number.parseFloat(height)
  const previewBmi =
    !Number.isNaN(weightNum) && weightNum > 0 && !Number.isNaN(heightNum) && heightNum > 0
      ? computeBmi(weightNum, heightNum)
      : null

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (Number.isNaN(weightNum) || weightNum <= 0) {
      setError(t('progress.errorInvalidWeight'))
      return
    }
    setError(null)
    setSubmitting(true)
    try {
      await memberService.recordSelfProgress({
        weight: weightNum,
        height: !Number.isNaN(heightNum) && heightNum > 0 ? heightNum : undefined,
      })
      setWeight('')
      setHeight('')
      onSuccess()
    } catch (err) {
      setError(getApiError(err, t('progress.errorSave')))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Card as="article" variant="compact" className="p-5">
      <Heading as="h3" size="xs" className="text-sm font-semibold mb-4">
        {t('progress.form.title')}
      </Heading>
      <Form onSubmit={handleSubmit} noValidate aria-label={t('progress.form.title', 'Ghi nhận chỉ số cơ thể')} className="flex flex-col gap-4">
        {/* trên mobile hiển thị 1 cột, từ sm trở lên 2 cột */}
        <Grid cols={1} gap={3} className="sm:grid-cols-2">
          <FormField label={t('progress.form.fieldWeight')} required>
            <Input
              type="number"
              step="0.1"
              min="1"
              max="500"
              placeholder="Vd: 65.5"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              required
            />
          </FormField>
          <FormField label={t('progress.form.fieldHeight')}>
            <Input
              type="number"
              step="0.1"
              min="50"
              max="300"
              placeholder="Vd: 170"
              value={height}
              onChange={(e) => setHeight(e.target.value)}
            />
          </FormField>
        </Grid>

        {previewBmi != null && (
          <HStack align="center" gap={2} className="text-sm">
            <Text as="span" tone="dim">{t('progress.form.bmiPreview')}</Text>
            <Text as="span" weight="semibold" className={BMI_TONE_CLASS[bmiTone(previewBmi)]}>
              {previewBmi.toFixed(1)} — {bmiLabel(previewBmi, t)}
            </Text>
          </HStack>
        )}

        {error && <Alert tone="danger" description={error} />}

        <Button
          type="submit"
          disabled={submitting}
          loading={submitting}
          variant="primary"
          size="sm"
          className="self-start"
        >
          {t('progress.form.buttonSave')}
        </Button>
      </Form>
    </Card>
  )
}

function WorkoutPlanProgressCard({
  activeAssignment,
  navigate,
  t,
}: Readonly<{
  activeAssignment: WorkoutAssignmentSummary
  navigate: (path: string) => void
  t: TFunction<'member'>
}>) {
  const { progress, plan } = activeAssignment
  if (!progress) return null

  return (
    <Card as="article" variant="compact" className="p-5 border-action-primary/20">
      <Flex direction="column" gap={4} className="sm:flex-row sm:items-center sm:justify-between">
        <HStack align="start" gap={3} className="min-w-0 flex-1">
          <Box className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-action-primary-soft text-action-primary">
            <Dumbbell size={20} />
          </Box>
          <Box className="min-w-0 flex-1">
            <HStack align="center" gap={2} wrap="wrap">
              <Badge tone={activeAssignment.assignedByStaffId ? 'success' : 'accent'} size="xs">
                {activeAssignment.assignedByStaffId
                  ? t('workout.myPlan.sourceTrainer')
                  : t('workout.myPlan.sourcePersonal')}
              </Badge>
              <Heading as="h3" size="xs" className="text-base truncate">
                {plan?.name ?? t('progress.activePlanTitle')}
              </Heading>
            </HStack>
            <Text size="xs" tone="dim" className="mt-1">
              {t('progress.planProgressSection')}
            </Text>
          </Box>
        </HStack>

        <HStack align="center" gap={2} wrap="wrap" className="shrink-0">
          <Button
            variant="outline-white"
            size="xs"
            onClick={() => navigate('/member/workout/plan')}
          >
            {t('progress.buttonGoToPlan')}
          </Button>
          <Button
            variant="primary"
            size="xs"
            leftIcon={<Play size={13} />}
            onClick={() => navigate('/member/workout/create-session')}
          >
            {t('progress.buttonStartWorkout')}
          </Button>
        </HStack>
      </Flex>

      <Box className="mt-4 pt-3 border-t border-line-subtle">
        <Flex align="center" justify="between" className="text-xs mb-2">
          <Text as="span" size="xs" weight="medium" tone="muted">{t('workout.myPlan.progressLabel')}</Text>
          <Text as="span" size="sm" weight="bold" className="text-action-primary">
            {progress.percentage}%
          </Text>
        </Flex>
        <ProgressBar
          value={progress.percentage}
          tone="accent"
          size="md"
        />

        <Grid cols={3} gap={2} className="mt-3 text-center text-xs">
          <Box className="rounded-lg bg-surface-sunken p-2">
            <Text size="xs" tone="dim" className="text-[11px]">{t('workout.myPlan.unitExercises')}</Text>
            <Text size="xs" weight="bold" className="mt-0.5">
              {t('progress.progressSets', {
                completed: progress.completedSets,
                total: progress.totalTargetSets,
              })}
            </Text>
          </Box>
          <Box className="rounded-lg bg-surface-sunken p-2">
            <Text size="xs" tone="dim" className="text-[11px]">{t('workout.myPlan.unitDays')}</Text>
            <Text size="xs" weight="bold" className="mt-0.5">
              {t('progress.progressDays', {
                completed: progress.completedDays,
                total: progress.totalDays,
              })}
            </Text>
          </Box>
          <Box className="rounded-lg bg-surface-sunken p-2">
            <Text size="xs" tone="dim" className="text-[11px]">Sessions</Text>
            <Text size="xs" weight="bold" className="mt-0.5">
              {t('progress.progressSessions', {
                count: progress.totalSessionsLogged,
              })}
            </Text>
          </Box>
        </Grid>
      </Box>
    </Card>
  )
}

function ProgressStatsSection({
  latest,
  t,
}: Readonly<{
  latest?: MemberProgress
  t: TFunction<'member'>
}>) {
  return (
    <Grid as="section" aria-label="Body stats" cols={1} gap={4} className="sm:grid-cols-2">
      <StatCard
        icon={<Scale size={20} />}
        label={t('progress.statCurrentWeight')}
        value={latest?.weight != null ? `${latest.weight} kg` : '—'}
        hint={latest?.recordedAt ? t('progress.recordedAt', { date: fmtDate(latest.recordedAt) }) : undefined}
      />
      <StatCard
        icon={<Activity size={20} />}
        label={t('progress.statCurrentBmi')}
        value={latest?.bmi != null ? latest.bmi.toFixed(1) : '—'}
        hint={latest?.bmi != null ? bmiLabel(latest.bmi, t) : undefined}
      />
    </Grid>
  )
}

function ProgressChartCard({
  chartData,
  ranges,
  rangeIdx,
  onSelectRange,
  t,
}: Readonly<{
  chartData: Array<{ date: string; weight: number }>
  ranges: Array<{ label: string; days: number | null }>
  rangeIdx: number
  onSelectRange: (idx: number) => void
  t: TFunction<'member'>
}>) {
  return (
    <Card as="article" variant="compact" className="p-5">
      <Flex as="header" align="center" justify="between" className="mb-4">
        <Heading as="h3" size="xs" className="text-sm font-semibold">
          {t('progress.chartTitle')}
        </Heading>
        <HStack gap={1}>
          {ranges.map((r, i) => (
            <Button
              variant="plain"
              size="compact"
              key={r.label}
              type="button"
              onClick={() => onSelectRange(i)}
              className={cn(
                'rounded-full px-3 py-1 text-xs font-medium transition-colors border',
                rangeIdx === i
                  ? 'border-status-success-border bg-status-success-bg text-action-primary'
                  : 'border-line-subtle bg-transparent text-fg-secondary'
              )}
            >
              {r.label}
            </Button>
          ))}
        </HStack>
      </Flex>
      {chartData.length < 2 ? (
        <Text size="sm" tone="muted" className="py-8 text-center">
          {t('progress.chartNeedMoreData')}
        </Text>
      ) : (
        <Suspense fallback={<PageLoader minHeight="220px" />}>
          <MemberWeightChart data={chartData} />
        </Suspense>
      )}
    </Card>
  )
}

function ProgressHistoryCard({
  filtered,
  t,
}: Readonly<{
  filtered: MemberProgress[]
  t: TFunction<'member'>
}>) {
  return (
    <Card as="article" variant="compact" className="p-5">
      <Box as="header" className="mb-4">
        <Heading as="h3" size="xs" className="text-sm font-semibold">
          {t('progress.historyTitle')}
        </Heading>
      </Box>
      <VStack gap={0} className="divide-y divide-line-subtle">
        {filtered.map((entry) => (
          <Flex
            key={entry.progressId}
            align="start"
            justify="between"
            className="py-3"
          >
            <Box className="flex-1 min-w-0">
              <Text size="xs" weight="medium" tone="muted">
                {fmtDate(entry.recordedAt)}
              </Text>
              {entry.goal && <Text size="sm" className="mt-0.5">{entry.goal}</Text>}
              {entry.notes && (
                <Text size="xs" tone="muted" className="mt-0.5">
                  {entry.notes}
                </Text>
              )}
            </Box>
            <Box className="ml-4 text-right shrink-0">
              {entry.weight != null && (
                <Text size="sm" weight="semibold">{entry.weight} kg</Text>
              )}
              {entry.height != null && (
                <Text size="xs" tone="muted" className="mt-0.5">{entry.height} cm</Text>
              )}
              {entry.bmi != null && (
                <Text size="xs" weight="medium" className={cn('mt-0.5', BMI_TONE_CLASS[bmiTone(entry.bmi)])}>
                  BMI {entry.bmi.toFixed(1)}
                </Text>
              )}
            </Box>
          </Flex>
        ))}
      </VStack>
    </Card>
  )
}

export default function ProgressPage() {
  const { t } = useTranslation('member')
  const navigate = useNavigate()
  const memberId = useAuthStore((state) => state.user?.memberId)

  const RANGES = useMemo(
    () => [
      { label: '1T', days: 30 },
      { label: '3T', days: 90 },
      { label: '6T', days: 180 },
      { label: t('progress.rangeAll'), days: null as number | null },
    ],
    [t]
  )
  const [data, setData] = useState<MemberProgress[]>([])
  const [activeAssignment, setActiveAssignment] = useState<WorkoutAssignmentSummary | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [rangeIdx, setRangeIdx] = useState(3)
  const [showForm, setShowForm] = useState(false)

  const loadProgress = useCallback(async () => {
    if (!memberId) {
      setLoading(false)
      return
    }
    setLoading(true)
    setError(null)
    try {
      const [progressData, assignmentData] = await Promise.all([
        memberProgressService.listProgress(String(memberId)),
        workoutService.getAssignments(String(memberId), { status: 'active' }).catch(() => []),
      ])
      setData(progressData)
      const ptAssigned = assignmentData.find((a) => a.status === 'active' && !!a.assignedByStaffId)
      const active = ptAssigned || assignmentData.find((a) => a.status === 'active') || null
      setActiveAssignment(active)
    } catch (err) {
      setError(getApiError(err, t('progress.errorLoad')))
    } finally {
      setLoading(false)
    }
  }, [memberId, t])

  useEffect(() => {
    void loadProgress()
  }, [loadProgress])

  const filtered = useMemo(() => {
    const days = RANGES[rangeIdx].days
    if (!days) return data
    const cutoff = new Date()
    cutoff.setDate(cutoff.getDate() - days)
    return data.filter((d) => new Date(d.recordedAt) >= cutoff)
  }, [RANGES, data, rangeIdx])

  function handleFormSuccess() {
    setShowForm(false)
    void loadProgress()
  }

  const latest = data[0]
  const chartData = useMemo(
    () =>
      filtered
        .filter((entry): entry is MemberProgress & { weight: number } => entry.weight != null)
        .map((entry) => ({ date: fmtDateShort(entry.recordedAt), weight: entry.weight }))
        .reverse(),
    [filtered]
  )

  let mainContent: ReactNode
  if (loading) {
    mainContent = <PageSkeleton rows={4} />
  } else if (error) {
    mainContent = <PageErrorState message={error} onRetry={loadProgress} />
  } else if (data.length === 0 && !activeAssignment) {
    mainContent = !showForm ? <SelfReportForm onSuccess={handleFormSuccess} t={t} /> : null
  } else {
    mainContent = (
      <VStack as="main" gap={5}>
        <WorkoutPlanProgressCard
          activeAssignment={activeAssignment!}
          navigate={navigate}
          t={t}
        />
        <ProgressStatsSection latest={latest} t={t} />
        <ProgressChartCard
          chartData={chartData}
          ranges={RANGES}
          rangeIdx={rangeIdx}
          onSelectRange={setRangeIdx}
          t={t}
        />
        <ProgressHistoryCard filtered={filtered} t={t} />
      </VStack>
    )
  }

  return (
    <Page>
      <PageHeader
        eyebrow={t('progress.eyebrow')}
        title={t('progress.pageTitle')}
        description={t('progress.description')}
        actions={
          <Button
            variant="primary"
            size="sm"
            onClick={() => setShowForm((v) => !v)}
            className="shrink-0 mt-1"
          >
            {showForm ? t('progress.buttonClose') : t('progress.buttonRecord')}
          </Button>
        }
      />

      {showForm && <SelfReportForm onSuccess={handleFormSuccess} t={t} />}

      {mainContent}
    </Page>
  )
}


