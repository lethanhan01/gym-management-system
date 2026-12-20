import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useAttendanceLogsQuery } from '@/hooks/queries/useAttendanceLogsQuery'
import { Box, Page, PageHeader } from '@/components/ui/layout'
import { getApiError } from '@/lib/api-error'
import { useAuthStore } from '@/stores/authStore'
import { toISODate } from './attendance-utils'
import { CalendarSectionContent } from './attendance-calendar'
import { AttendanceListSidebar, AttendanceMobileList } from './attendance-sidebar'

export default function AttendancePage() {
  const { t, i18n } = useTranslation('member')
  const memberId = useAuthStore((s) => s.user?.memberId) ?? ''

  const [calMonth, setCalMonth] = useState(() => {
    const d = new Date()
    d.setDate(1)
    d.setHours(0, 0, 0, 0)
    return d
  })

  const fromISO = toISODate(new Date(calMonth.getFullYear(), calMonth.getMonth(), 1))
  const toISO = toISODate(new Date(calMonth.getFullYear(), calMonth.getMonth() + 1, 0))

  const {
    data: calLogsData,
    isLoading: calLoading,
    error: calErrorObj,
    refetch: refetchCalLogs,
  } = useAttendanceLogsQuery({
    memberId,
    from: fromISO,
    to: toISO,
    pageSize: 100,
  })
  const calLogs = calLogsData?.data ?? []
  const calError = calErrorObj ? getApiError(calErrorObj, t('attendance.errorCalendar')) : null

  const [from, setFrom] = useState(() => {
    const d = new Date()
    d.setDate(1)
    return toISODate(d)
  })
  const [to, setTo] = useState(() => toISODate(new Date()))

  const {
    data: listLogsData,
    isLoading: listLoading,
    error: listErrorObj,
  } = useAttendanceLogsQuery({
    memberId,
    from,
    to,
    pageSize: 100,
  })

  const listLogs = useMemo(() => {
    const raw = listLogsData?.data ?? []
    return [...raw].sort(
      (a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime()
    )
  }, [listLogsData?.data])
  const listError = listErrorObj ? getApiError(listErrorObj, t('attendance.errorList')) : null

  function prevMonth() {
    setCalMonth((m) => new Date(m.getFullYear(), m.getMonth() - 1, 1))
  }
  function nextMonth() {
    setCalMonth((m) => new Date(m.getFullYear(), m.getMonth() + 1, 1))
  }

  return (
    <Page>
      <PageHeader
        eyebrow={t('attendance.eyebrow')}
        title={t('attendance.title')}
        description={t('attendance.description')}
      />

      <main className="space-y-6 lg:space-y-0 lg:grid lg:gap-5 lg:grid-cols-[65fr_35fr]">
        <section aria-label="Calendar View" className="space-y-5">
          <CalendarSectionContent
            loading={calLoading}
            error={calError}
            logs={calLogs}
            month={calMonth}
            locale={i18n.language}
            onPrevMonth={prevMonth}
            onNextMonth={nextMonth}
            onRetry={() => refetchCalLogs()}
          />

          {!calLoading && !calError && (
            <section aria-label="Attendance List" className="lg:hidden">
              <AttendanceMobileList
                logs={calLogs}
                locale={i18n.language}
                noDataTitle={t('attendance.noData')}
              />
            </section>
          )}
        </section>

        <Box className="hidden lg:block">
          <AttendanceListSidebar
            logs={listLogs}
            from={from}
            to={to}
            onFromChange={setFrom}
            onToChange={setTo}
            loading={listLoading}
            error={listError}
          />
        </Box>
      </main>
    </Page>
  )
}
