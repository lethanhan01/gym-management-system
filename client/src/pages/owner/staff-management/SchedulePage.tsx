import { useCallback, useEffect, useMemo, useState } from 'react'
import { Plus, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { staffService } from '@/services/staff.service'
import type { ScheduleWithStaff, StaffProfile } from '@/types/staff'
import { Button } from '@/components/ui/actions'
import { Box, Flex, Page, PageErrorState, PageHeader, PageSkeleton } from '@/components/ui/layout'
import { toast } from '@/lib/toast'
import { StaffScheduleCalendar } from '@/components/staff/StaffScheduleCalendar'
import { getScheduleMonthRange, type StaffScheduleShift } from '@/utils/staff-schedule-calendar'
import { getApiError } from '@/lib/api-error'
import { OwnerShiftModal } from './OwnerShiftModal'

export default function OwnerSchedulePage() {
  const { t } = useTranslation('owner')
  const { t: tCommon } = useTranslation('common')
  const [monthOffset, setMonthOffset] = useState(0)
  const [schedules, setSchedules] = useState<ScheduleWithStaff[]>([])
  const [staffList, setStaffList] = useState<StaffProfile[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedDate, setSelectedDate] = useState<string | null>(null)

  const [addOpen, setAddOpen] = useState(false)
  const [addStaffId, setAddStaffId] = useState('')
  const [addShift, setAddShift] = useState<StaffScheduleShift>('morning')
  const [adding, setAdding] = useState(false)
  const [addError, setAddError] = useState<string | null>(null)
  const [deleting, setDeleting] = useState<Set<string>>(new Set())

  const { targetYear, targetMonth, monthStart, monthEnd } = getScheduleMonthRange(monthOffset)

  const loadSchedules = useCallback(() => {
    setLoading(true)
    setError(null)
    staffService
      .getAllSchedules({ from: monthStart, to: monthEnd })
      .then(setSchedules)
      .catch((err) => setError(getApiError(err, t('staffManagement.schedule.loadFailed'))))
      .finally(() => setLoading(false))
  }, [monthStart, monthEnd, t])

  useEffect(() => {
    loadSchedules()
  }, [loadSchedules])

  useEffect(() => {
    if (staffList.length > 0) return
    void staffService
      .list({ pageSize: 200, position: 'staff' })
      .then((res) => setStaffList(res.data.filter((staff) => staff.position === 'staff')))
      .catch(() => {})
  }, [staffList.length])

  const assignedIdsForSelectedShift = useMemo(() => {
    if (!selectedDate) return new Set<string>()
    return new Set(
      schedules
        .filter((schedule) => schedule.workDate === selectedDate && schedule.shift === addShift)
        .map((schedule) => schedule.staffId)
    )
  }, [addShift, selectedDate, schedules])

  const availableStaff = useMemo(
    () => staffList.filter((staff) => !assignedIdsForSelectedShift.has(staff.staffId)),
    [assignedIdsForSelectedShift, staffList]
  )

  function openAdd() {
    setAddStaffId('')
    setAddShift('morning')
    setAddError(null)
    setAddOpen(true)
  }

  async function handleAdd() {
    if (!selectedDate || !addStaffId) return
    setAdding(true)
    setAddError(null)
    try {
      await staffService.createSchedules(addStaffId, [{ shift: addShift, workDate: selectedDate }])
      setAddOpen(false)
      loadSchedules()
    } catch (err) {
      setAddError(getApiError(err, t('staffManagement.schedule.saveFailed')))
    } finally {
      setAdding(false)
    }
  }

  async function handleDelete(schedule: ScheduleWithStaff) {
    setDeleting((prev) => new Set(prev).add(schedule.scheduleId))
    try {
      await staffService.deleteSchedule(schedule.staffId, schedule.scheduleId)
      setSchedules((prev) => prev.filter((item) => item.scheduleId !== schedule.scheduleId))
    } catch (err) {
      toast.error(getApiError(err, t('staffManagement.schedule.deleteFailed')))
    } finally {
      setDeleting((prev) => {
        const next = new Set(prev)
        next.delete(schedule.scheduleId)
        return next
      })
    }
  }

  if (loading) {
    return (
      <Page>
        <PageSkeleton />
      </Page>
    )
  }

  if (error) {
    return (
      <Page>
        <PageErrorState message={error} onRetry={loadSchedules} />
      </Page>
    )
  }

  return (
    <Page>
      <PageHeader
        eyebrow={t('staffManagement.schedule.eyebrow')}
        title={t('staffManagement.schedule.title')}
        description={t('staffManagement.schedule.description')}
      />

      <StaffScheduleCalendar
        schedules={schedules}
        targetYear={targetYear}
        targetMonth={targetMonth}
        selectedDate={selectedDate}
        onSelectedDateChange={setSelectedDate}
        onPreviousMonth={() => setMonthOffset((offset) => offset - 1)}
        onNextMonth={() => setMonthOffset((offset) => offset + 1)}
        detailEyebrow={t('staffManagement.schedule.detailEyebrow')}
        emptyDayMessage={t('staffManagement.schedule.emptyDayMessage')}
        emptyDayAction={
          <Button
            type="button"
            variant="outline-white"
            size="sm"
            className="text-xs"
            onClick={openAdd}
          >
            <Plus size={13} /> {t('staffManagement.schedule.addStaffBtn')}
          </Button>
        }
        emptyShiftMessage={t('staffManagement.schedule.emptyShiftMessage')}
        headerAction={
          <Button
            type="button"
            variant="primary"
            size="sm"
            className="text-xs"
            onClick={openAdd}
          >
            <Plus size={13} /> {tCommon('button.add')}
          </Button>
        }
        renderEntry={(schedule) => (
          <Flex
            align="center"
            justify="between"
            gap={2}
            className="group rounded-lg bg-brand-secondary/15 px-3 py-2"
          >
            <Box>
              <strong className="text-sm font-medium text-content-primary">
                {schedule.fullName}
              </strong>
              {schedule.staffCode && (
                <code className="ml-2 text-xs text-content-muted">{schedule.staffCode}</code>
              )}
            </Box>
            <Button
              variant="plain"
              type="button"
              onClick={() => {
                void handleDelete(schedule)
              }}
              disabled={deleting.has(schedule.scheduleId)}
              className="shrink-0 p-1 text-content-muted opacity-0 transition-opacity group-hover:opacity-100 hover:text-status-danger-fg disabled:opacity-50"
              aria-label={t('staffManagement.schedule.removeAriaLabel', {
                name: schedule.fullName,
              })}
            >
              <X size={13} />
            </Button>
          </Flex>
        )}
      />

      <OwnerShiftModal
        open={addOpen}
        selectedDate={selectedDate}
        addShift={addShift}
        addStaffId={addStaffId}
        adding={adding}
        addError={addError}
        availableStaff={availableStaff}
        onShiftChange={setAddShift}
        onStaffChange={setAddStaffId}
        onClose={() => setAddOpen(false)}
        onSubmit={handleAdd}
      />
    </Page>
  )
}
