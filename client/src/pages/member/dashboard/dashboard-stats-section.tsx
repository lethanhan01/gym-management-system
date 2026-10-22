import { useTranslation } from 'react-i18next'
import {
  Dumbbell,
  CheckSquare,
  Scale,
  Activity,
} from 'lucide-react'
import { type MemberProgress } from '@/services/member.service'
import { StatCard } from '@/components/ui/data-display'
import { Skeleton } from '@/components/ui/feedback'
import { Box, Grid } from '@/components/ui/layout'
import { STAT_SKELETON_KEYS } from './dashboard-utils'

export function StatsSection({
  loadingProgress,
  sessionsThisMonth,
  progress,
}: {
  loadingProgress: boolean
  sessionsThisMonth: number
  progress: MemberProgress | null
}) {
  const { t } = useTranslation('member')

  return (
    <Box as="section" aria-label="Quick Stats">
      <Grid cols={2} gap={3} className="md:grid-cols-4">
        {loadingProgress ? (
          <>
            {STAT_SKELETON_KEYS.map((key) => (
              <Skeleton key={key} height={88} rounded="2xl" />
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
      </Grid>
    </Box>
  )
}
