import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { StaffScheduleCalendar } from '@/components/staff/StaffScheduleCalendar'
import { Box, Page, PageErrorState, PageHeader, PageSkeleton } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'
import { getApiError } from '@/lib/api-error'
import { getScheduleMonthRange } from '@/utils/staff-schedule-calendar'
import { staffService } from '@/services/staff.service'
import type { StaffProfile, StaffSchedule } from '@/types/staff'

export default function StaffSchedulePage() {
  const { t } = useTranslation('staff')
  const [monthOffset, setMonthOffset] = useState(0)
  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const [profile, setProfile] = useState<StaffProfile | null>(null)
  const [schedules, setSchedules] = useState<StaffSchedule[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const { targetYear, targetMonth } = getScheduleMonthRange(monthOffset)

  const loadSchedules = useCallback(() => {
    setLoading(true)
    setError(null)
    staffService
      .getMe()
      .then(async (currentProfile) => {
        setProfile(currentProfile)
        const ownSchedules = await staffService.getSchedules({ staffId: currentProfile.staffId })
        setSchedules(
          ownSchedules.filter((schedule) => schedule.staffId === currentProfile.staffId)
        )
      })
      .catch((err) => setError(getApiError(err, t('schedule.loadFailed'))))
      .finally(() => setLoading(false))
  }, [t])

  useEffect(() => {
    loadSchedules()
  }, [loadSchedules])

  let scheduleContent: React.ReactNode
  if (loading) {
    scheduleContent = <PageSkeleton />
  } else if (error) {
    scheduleContent = <PageErrorState message={error} onRetry={loadSchedules} />
  } else {
    scheduleContent = (
      <StaffScheduleCalendar
        schedules={schedules}
        targetYear={targetYear}
        targetMonth={targetMonth}
        selectedDate={selectedDate}
        onSelectedDateChange={setSelectedDate}
        onPreviousMonth={() => setMonthOffset((offset) => offset - 1)}
        onNextMonth={() => setMonthOffset((offset) => offset + 1)}
        detailEyebrow={t('schedule.detailEyebrow')}
        emptySelectionTitle={t('schedule.emptySelectionTitle')}
        emptySelectionDescription={t('schedule.emptySelectionDescription')}
        emptyDayMessage={t('schedule.emptyDayMessage')}
        emptyShiftMessage={t('schedule.emptyShiftMessage')}
        renderEntry={() => (
          <Box className="rounded-lg bg-primary/10 border border-primary/20 px-3 py-2">
            <Text className="text-sm font-medium text-fg-primary">{t('schedule.myShift')}</Text>
            {profile?.staffCode && (
              <Text className="ml-2 text-xs text-fg-dim">{profile.staffCode}</Text>
            )}
          </Box>
        )}
      />
    )
  }

  return (
    <Page>
      <PageHeader
        eyebrow={t('schedule.eyebrow')}
        title={t('schedule.title')}
        description={t('schedule.description')}
      />

      {scheduleContent}
    </Page>
  )
}
