import { lazy, Suspense } from 'react'
import { useTranslation } from 'react-i18next'
import { Plus } from 'lucide-react'
import { Button, ButtonLink } from '@/components/ui/actions'
import {
  Card,
  CardTitle,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/data-display'
import { ProgressBar } from '@/components/ui/feedback'
import { Box, Flex, Grid } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'
import { PageLoader } from '@/components/shared/spinner/Spinner'
import { formatDate, formatDateTime } from '@/utils/date'
import type {
  ActiveSubscriptionSummary,
  MemberProgress,
  TrainerStudentDetail,
} from '@/types/member'
import type { TrainingSession } from '@/types/training-session'
import type { WorkoutAssignmentSummary } from '@/types/workout'

const StudentProgressChart = lazy(() => import('@/components/charts/StudentProgressChart'))

interface StudentOverviewTabProps {
  id: string
  student: TrainerStudentDetail
  activeSubscription: ActiveSubscriptionSummary | null
  upcomingSession: TrainingSession | undefined
  latestProgress: MemberProgress | undefined
  activeAssignments: WorkoutAssignmentSummary[]
  progress: MemberProgress[]
  chartData: Array<{ date: string; weight: number | null; bmi: number | null }>
  onOpenWorkoutTab: () => void
}

function Info({ label, value }: Readonly<{ label: string; value: string }>) {
  return (
    <Flex align="start" justify="between" gap={5} className="border-b border-line-subtle py-3 last:border-0">
      <Text as="span" className="text-sm text-fg-dim">{label}</Text>
      <Text as="span" className="text-right text-sm font-medium text-fg-primary">{value}</Text>
    </Flex>
  )
}

export function StudentOverviewTab({
  id,
  student,
  activeSubscription,
  upcomingSession,
  latestProgress,
  activeAssignments,
  progress,
  chartData,
  onOpenWorkoutTab,
}: Readonly<StudentOverviewTabProps>) {
  const { t } = useTranslation('trainer')

  return (
    <Grid lgCols={2} gap={5}>
      <Card as="section" variant="compact" padding="md">
        <CardTitle as="h2" size="md" className="mb-5">
          {t('students.detail.profile.title')}
        </CardTitle>
        <Info label={t('students.detail.profile.memberCode')} value={student.memberCode} />
        <Info label={t('students.detail.profile.email')} value={student.email} />
        <Info
          label={t('students.detail.profile.phone')}
          value={student.phone ?? t('students.detail.profile.noPhone')}
        />
        <Info label={t('students.detail.profile.dob')} value={formatDate(student.dateOfBirth)} />
        <Info
          label={t('students.detail.profile.address')}
          value={student.address ?? t('students.detail.profile.noAddress')}
        />
      </Card>

      <Card as="section" variant="compact" padding="md">
        <CardTitle as="h2" size="md" className="mb-5">
          {t('students.detail.training.title')}
        </CardTitle>
        <Info
          label={t('students.detail.training.currentPackage')}
          value={activeSubscription?.packageName ?? t('students.detail.training.noPackage')}
        />
        <Info
          label={t('students.detail.training.expiry')}
          value={formatDate(activeSubscription?.endDate)}
        />
        <Info
          label={t('students.detail.training.nextSession')}
          value={formatDateTime(upcomingSession?.startTime)}
        />
        <Info
          label={t('students.detail.training.latestWeight')}
          value={
            latestProgress?.weight
              ? `${Number(latestProgress.weight).toFixed(1)} kg`
              : t('students.detail.training.noWeight')
          }
        />
        <Info
          label={t('students.detail.training.goal')}
          value={latestProgress?.goal ?? t('students.detail.training.noGoal')}
        />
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
          <Text
            as="span"
            className={`absolute right-5 top-5 rounded-full border px-3 py-1 text-xs font-medium ${
              assignment.assignedByStaffId
                ? 'border-action-accent-soft bg-action-accent-soft text-action-accent'
                : 'border-status-warning-border bg-status-warning-bg text-status-warning-fg'
            }`}
          >
            {assignment.assignedByStaffId
              ? t('students.detail.plan.ptAssigned')
              : t('students.detail.plan.personal')}
          </Text>
          <CardTitle as="h2" size="md" className="mb-2 pr-28">
            {assignment.plan?.name ?? t('students.detail.plan.notFound')}
          </CardTitle>
          <p className="mb-4 text-sm text-fg-secondary">
            {assignment.plan?.description ?? t('students.detail.plan.noDescription')}
          </p>

          {assignment.progress && (
            <Box className="mb-4 rounded-xl border border-line-subtle bg-surface-sunken p-3.5">
              <ProgressBar
                value={assignment.progress.percentage}
                label={t('students.detail.plan.progressLabel')}
                showValue
                tone="accent"
                size="sm"
              />
              <Flex align="center" justify="between" className="mt-2 text-[11px] text-fg-dim">
                <Text as="span">
                  {t('students.detail.plan.progressSets', {
                    completed: assignment.progress.completedSets,
                    total: assignment.progress.totalTargetSets,
                  })}
                </Text>
                <Text as="span">
                  {t('students.detail.plan.progressDays', {
                    completed: assignment.progress.completedDays,
                    total: assignment.progress.totalDays,
                  })}
                </Text>
              </Flex>
            </Box>
          )}

          <Button variant="text" className="text-xs" onClick={onOpenWorkoutTab}>
            {t('students.detail.workout.detail')}
          </Button>
        </Card>
      ))}

      <Card as="section" variant="compact" padding="md" className="lg:col-span-2">
        <Flex as="header" align="center" justify="between" className="mb-4">
          <CardTitle as="h2" size="md">
            {t('students.detail.progress.title')}
          </CardTitle>
          <ButtonLink variant="primary" to={`/trainer/students/${id}/progress`}>
            <Plus size={15} /> {t('students.detail.progress.addNew')}
          </ButtonLink>
        </Flex>
        {progress.length === 0 ? (
          <p className="text-sm text-fg-secondary">{t('students.detail.progress.noData')}</p>
        ) : (
          <Box className="h-64">
            <Suspense fallback={<PageLoader minHeight="100%" />}>
              <StudentProgressChart data={chartData} />
            </Suspense>
          </Box>
        )}
      </Card>

      {progress.length > 0 && (
        <Card as="section" variant="compact" padding="md" className="lg:col-span-2">
          <CardTitle as="h2" size="md" className="mb-4">
            {t('students.detail.progress.historyTitle')}
          </CardTitle>
          <Box className="overflow-x-auto">
            <Table className="w-full text-sm">
              <TableHeader>
                <TableRow className="border-b border-line-subtle">
                  <TableHead className="pb-2 text-left text-xs font-medium text-fg-dim">
                    {t('students.detail.progress.colDate')}
                  </TableHead>
                  <TableHead className="pb-2 text-right text-xs font-medium text-fg-dim">
                    {t('students.detail.progress.colWeight')}
                  </TableHead>
                  <TableHead className="pb-2 text-right text-xs font-medium text-fg-dim">
                    {t('students.detail.progress.colBmi')}
                  </TableHead>
                  <TableHead className="pb-2 pl-4 text-left text-xs font-medium text-fg-dim">
                    {t('students.detail.progress.colGoal')}
                  </TableHead>
                  <TableHead className="pb-2 pl-4 text-left text-xs font-medium text-fg-dim">
                    {t('students.detail.progress.colNotes')}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {progress.map((item) => (
                  <TableRow
                    key={item.progressId}
                    className="border-b border-line-subtle last:border-0"
                  >
                    <TableCell className="py-2.5 text-fg-primary">
                      {formatDate(item.recordedAt)}
                    </TableCell>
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
          </Box>
        </Card>
      )}
    </Grid>
  )
}
