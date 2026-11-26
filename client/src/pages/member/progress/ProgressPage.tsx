import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/actions'
import { Page, PageErrorState, PageHeader, PageSkeleton, VStack } from '@/components/ui/layout'
import { memberProgressService } from '@/services/member-progress.service'
import type { MemberProgress } from '@/types/member-progress'
import workoutService from '@/services/workout.service'
import type { WorkoutAssignmentSummary } from '@/types/workout'
import { useAuthStore } from '@/stores/authStore'
import { getApiError } from '@/lib/api-error'
import { fmtDateShort } from './progress-utils'
import {
  SelfReportForm,
  WorkoutPlanProgressCard,
} from './progress-subcomponents'
import {
  ProgressChartCard,
  ProgressHistoryCard,
  ProgressStatsSection,
} from './progress-cards'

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
        memberProgressService.listProgress({ memberId: String(memberId) }),
        workoutService.getAssignments({ memberId: String(memberId), status: 'active' }).catch(() => []),
      ])
      setData(progressData)
      const ptAssigned = assignmentData.find((a) => a.status === 'active' && Boolean(a.assignedByStaffId))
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
        {activeAssignment && (
          <WorkoutPlanProgressCard
            activeAssignment={activeAssignment}
            navigate={navigate}
            t={t}
          />
        )}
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
