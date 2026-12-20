import { useTranslation } from 'react-i18next'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/data-display'
import { Box, PageSkeleton } from '@/components/ui/layout'
import { Modal } from '@/components/ui/overlay'
import { Text } from '@/components/ui/typography'
import { formatTime } from '@/utils/date'
import type { EmployeePerformanceDetail } from '@/types/report'
import { minutesToHours } from './performance-helpers'

interface PerformanceDetailModalProps {
  open: boolean
  loading: boolean
  error: string | null
  detailData: EmployeePerformanceDetail | null
  onClose: () => void
}

export function PerformanceDetailModal({
  open,
  loading,
  error,
  detailData,
  onClose,
}: Readonly<PerformanceDetailModalProps>) {
  const { t } = useTranslation('owner')

  const shiftLabel: Record<string, string> = {
    morning: t('reports.performance.shifts.morning'),
    afternoon: t('reports.performance.shifts.afternoon'),
    evening: t('reports.performance.shifts.evening'),
    night: t('reports.performance.shifts.night'),
  }

  const detailStaffName = detailData?.fullName ?? '...'

  return (
    <Modal
      open={open}
      title={t('reports.performance.detailModal', { name: detailStaffName })}
      onClose={onClose}
      size="2xl"
    >
      {loading ? (
        <PageSkeleton rows={5} />
      ) : error ? (
        <p className="text-sm text-status-danger-fg">{error}</p>
      ) : detailData ? (
        <Box className="space-y-6">
          <section>
            <h3 className="mb-3 text-sm font-semibold text-fg-primary">
              {t('reports.performance.attendanceSectionTitle')}
            </h3>
            {detailData.attendanceLogs.length === 0 ? (
              <p className="text-xs text-fg-dim">{t('reports.performance.noAttendance')}</p>
            ) : (
              <Box className="overflow-x-auto rounded-xl border border-line-subtle">
                <Table variant="compact" className="w-full text-xs">
                  <TableHeader>
                    <TableRow className="border-b border-line-subtle text-left text-fg-dim">
                      <TableHead className="px-4 py-2.5 font-medium">
                        {t('reports.performance.attendanceTable.date')}
                      </TableHead>
                      <TableHead className="px-4 py-2.5 font-medium">
                        {t('reports.performance.attendanceTable.checkIn')}
                      </TableHead>
                      <TableHead className="px-4 py-2.5 font-medium">
                        {t('reports.performance.attendanceTable.checkOut')}
                      </TableHead>
                      <TableHead className="px-4 py-2.5 font-medium text-right">
                        {t('reports.performance.attendanceTable.hours')}
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody className="divide-y divide-line-subtle">
                    {detailData.attendanceLogs.map((log) => (
                      <TableRow key={log.logId} className="hover:bg-surface-card-hover">
                        <TableCell className="px-4 py-2.5 text-fg-primary">{log.date}</TableCell>
                        <TableCell className="px-4 py-2.5 text-fg-secondary">
                          {formatTime(log.checkIn)}
                        </TableCell>
                        <TableCell className="px-4 py-2.5 text-fg-secondary">
                          {log.checkOut ? (
                            formatTime(log.checkOut)
                          ) : (
                            <Text className="text-fg-dim">—</Text>
                          )}
                        </TableCell>
                        <TableCell className="px-4 py-2.5 text-right text-fg-primary">
                          {log.durationMinutes != null ? (
                            minutesToHours(log.durationMinutes)
                          ) : (
                            <Text className="text-fg-dim">—</Text>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Box>
            )}
          </section>

          <section>
            <h3 className="mb-3 text-sm font-semibold text-fg-primary">
              {t('reports.performance.scheduleSectionTitle')}
            </h3>
            {detailData.schedules.length === 0 ? (
              <p className="text-xs text-fg-dim">{t('reports.performance.noSchedule')}</p>
            ) : (
              <Box className="overflow-x-auto rounded-xl border border-line-subtle">
                <Table variant="compact" className="w-full text-xs">
                  <TableHeader>
                    <TableRow className="border-b border-line-subtle text-left text-fg-dim">
                      <TableHead className="px-4 py-2.5 font-medium">
                        {t('reports.performance.scheduleTable.date')}
                      </TableHead>
                      <TableHead className="px-4 py-2.5 font-medium">
                        {t('reports.performance.scheduleTable.shift')}
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody className="divide-y divide-line-subtle">
                    {detailData.schedules.map((s) => (
                      <TableRow key={s.scheduleId} className="hover:bg-surface-card-hover">
                        <TableCell className="px-4 py-2.5 text-fg-primary">{s.workDate}</TableCell>
                        <TableCell className="px-4 py-2.5 text-fg-secondary">
                          {shiftLabel[s.shift] ?? s.shift}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Box>
            )}
          </section>
        </Box>
      ) : null}
    </Modal>
  )
}
