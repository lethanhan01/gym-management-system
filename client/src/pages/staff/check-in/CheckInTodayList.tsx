import { useTranslation } from 'react-i18next'
import { formatTime } from '@/utils/date'
import type { AttendanceLog } from '@/types/attendance'
import { Button } from '@/components/ui/actions'
import { PageEmptyState, PageErrorState, PageSkeleton } from '@/components/ui/layout'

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
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-base font-bold text-fg-primary">
          {t('checkIn.todayCheckins')}
          {total > 0 && (
            <span className="ml-2 text-sm font-normal text-fg-dim">
              ({total})
            </span>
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
      </div>

      {loading ? (
        <PageSkeleton rows={5} />
      ) : error ? (
        <PageErrorState message={error} onRetry={onRefresh} />
      ) : logs.length === 0 ? (
        <PageEmptyState title={t('checkIn.noCheckIns')} />
      ) : (
        <div className="space-y-2">
          {logs.map((log) => (
            <div
              key={log.attendanceId}
              className="flex items-center justify-between gap-4 rounded-xl border border-line-subtle bg-surface-sunken p-3"
            >
              <div>
                <div className="text-sm font-semibold text-fg-primary">{log.memberName}</div>
                <div className="mt-0.5 text-xs text-fg-dim">
                  {log.memberCode}
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm text-fg-primary">{formatTime(log.startTime)}</div>
                {log.endTime && (
                  <div className="text-xs text-fg-dim">
                    → {formatTime(log.endTime)}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
