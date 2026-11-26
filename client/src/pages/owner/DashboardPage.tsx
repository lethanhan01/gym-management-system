import { memo, type ReactNode } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { TrendingUp } from 'lucide-react'
import { getApiError } from '@/lib/api-error'
import { queryKeys } from '@/lib/query-keys'
import { useAuthStore } from '@/stores/authStore'
import { feedbackService } from '@/services/feedback.service'
import { memberService } from '@/services/member.service'
import packageService from '@/services/package.service'
import { facilityService } from '@/services/facility.service'
import { ButtonLink } from '@/components/ui/actions'
import { Grid, Page, PageErrorState, PageHeader, PageSkeleton } from '@/components/ui/layout'
import { OwnerKpiGrid } from './dashboard/OwnerKpiGrid'
import {
  EquipmentAlert,
  MemberPackageSummary,
  OpenFeedbackSection,
  OwnerQuickLinks,
} from './dashboard/OwnerAlertsSection'

const OwnerReportAction = memo(function OwnerReportAction() {
  const { t } = useTranslation('owner')
  return (
    <ButtonLink variant="primary" leftIcon={<TrendingUp size={16} />} to="/owner/revenue">
      {t('dashboard.viewReports')}
    </ButtonLink>
  )
})

export default function OwnerDashboardPage() {
  const { t } = useTranslation('owner')
  const { t: tCommon } = useTranslation('common')
  const user = useAuthStore((s) => s.user)

  const dashboardQuery = useQuery({
    queryKey: [...queryKeys.members.all, 'owner-dashboard'] as const,
    queryFn: async ({ signal }) => {
      const [members, feedbacks, packages, brokenEq, repairingEq] = await Promise.all([
        memberService.list({ pageSize: 1, signal }),
        feedbackService.list({ status: 'open', pageSize: 100, signal }),
        packageService.list({ pageSize: 1, status: 'active', signal }),
        facilityService.listEquipment({ status: 'broken', pageSize: 1, signal }),
        facilityService.listEquipment({ status: 'repairing', pageSize: 1, signal }),
      ])
      return {
        memberTotal: members.total,
        openFeedbacks: feedbacks.data.slice(0, 5),
        openFeedbackCount: feedbacks.total,
        totalPackages: packages.meta?.total ?? 0,
        equipmentBroken: brokenEq.total,
        equipmentRepairing: repairingEq.total,
      }
    },
  })

  const memberTotal = dashboardQuery.data?.memberTotal ?? 0
  const openFeedbacks = dashboardQuery.data?.openFeedbacks ?? []
  const openFeedbackCount = dashboardQuery.data?.openFeedbackCount ?? 0
  const totalPackages = dashboardQuery.data?.totalPackages ?? 0
  const equipmentBroken = dashboardQuery.data?.equipmentBroken ?? 0
  const equipmentRepairing = dashboardQuery.data?.equipmentRepairing ?? 0
  const loading = dashboardQuery.isLoading
  const error = dashboardQuery.error
    ? getApiError(dashboardQuery.error, tCommon('error.loadFailed'))
    : null

  let content: ReactNode
  if (loading) {
    content = <PageSkeleton rows={6} />
  } else if (error) {
    content = <PageErrorState message={error} />
  } else {
    content = (
      <>
        <OwnerKpiGrid
          memberTotal={memberTotal}
          totalPackages={totalPackages}
          openFeedbackCount={openFeedbackCount}
          equipmentBroken={equipmentBroken}
          equipmentRepairing={equipmentRepairing}
        />

        {(equipmentBroken > 0 || equipmentRepairing > 0) && (
          <EquipmentAlert
            equipmentBroken={equipmentBroken}
            equipmentRepairing={equipmentRepairing}
          />
        )}

        <Grid gap={5} className="xl:grid-cols-[1.4fr_1fr]">
          <MemberPackageSummary memberTotal={memberTotal} totalPackages={totalPackages} />
          <OpenFeedbackSection openFeedbacks={openFeedbacks} />
        </Grid>

        <OwnerQuickLinks />
      </>
    )
  }

  return (
    <Page>
      <PageHeader
        eyebrow={t('dashboard.title')}
        title={t('dashboard.greeting', { name: user?.fullName ?? 'Owner' })}
        description={t('dashboard.subtitle')}
        actions={<OwnerReportAction />}
      />

      {content}
    </Page>
  )
}
