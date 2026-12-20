import { useTranslation } from 'react-i18next'
import { formatTime } from '@/utils/date'
import type { AttendanceLog } from '@/types/attendance'
import { Button } from '@/components/ui/actions'
import { Box, PageEmptyState, PageErrorState, PageSkeleton } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'

interface CheckInTodayListProps {
  readonly logs: AttendanceLog[]
  readonly total: number
  readonly loading: boolean
  readonly error: string | null
  readonly onRefresh: () => void
}

export function CheckInTodayList({
  logs,
  total,
  loading,
  error,
  onRefresh,
}: CheckInTodayListProps) {
  const { t } = useTranslation('staff')

  return (
    <section className="rogym-card rogym-card--compact p-6">
      <header className="mb-5 flex items-center justify-between">
        <h2 className="text-base font-bold text-fg-primary">
          {t('checkIn.todayCheckins')}
          {total > 0 && (
            <Text className="ml-2 text-sm font-normal text-fg-dim">
              ({total})
            </Text>
          )}
        </h2>
        <Button
          type="button"
          variant="text-accent"
          size="compact"
          onClick={onRefresh}
        >
          {t('checkIn.refresh')}
        </Button>
      </header>

      {loading ? (
        <PageSkeleton rows={5} />
      ) : error ? (
        <PageErrorState message={error} onRetry={onRefresh} />
      ) : logs.length === 0 ? (
        <PageEmptyState title={t('checkIn.noCheckIns')} />
      ) : (
        <ul className="space-y-2">
          {logs.map((log) => (
            <li
              key={log.attendanceId}
              className="flex items-center justify-between gap-4 rounded-xl border border-line-subtle bg-surface-sunken p-3"
            >
              <Box>
                <p className="text-sm font-semibold text-fg-primary">{log.memberName}</p>
                <p className="mt-0.5 text-xs text-fg-dim">
                  {log.memberCode}
                </p>
              </Box>
              <Box className="text-right">
                <p className="text-sm text-fg-primary">{formatTime(log.startTime)}</p>
                {log.endTime && (
                  <p className="text-xs text-fg-dim">
                    → {formatTime(log.endTime)}
                  </p>
                )}
              </Box>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
