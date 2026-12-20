import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { LogIn, LogOut, Timer } from 'lucide-react'
import type { StaffAttendanceLog } from '@/types/staff-attendance'
import { Button } from '@/components/ui/actions'
import { Box, Flex } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'
import { fmtTime } from './attendance.utils'

interface ShiftClockCardProps {
  readonly openLog: StaffAttendanceLog | null
  readonly loading: boolean
  readonly onCheckIn: () => void
  readonly onCheckOut: () => void
}

export function ShiftClockCard({
  openLog,
  loading,
  onCheckIn,
  onCheckOut,
}: ShiftClockCardProps) {
  const { t } = useTranslation('staff')
  const [tickElapsed, setTickElapsed] = useState('')

  useEffect(() => {
    if (!openLog) return
    const checkInMs = new Date(openLog.checkIn).getTime()
    function update() {
      const diff = Math.max(0, Math.floor((Date.now() - checkInMs) / 1000))
      const h = Math.floor(diff / 3600)
      const m = Math.floor((diff % 3600) / 60)
      const s = diff % 60
      setTickElapsed(
        `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
      )
    }
    update()
    const id = setInterval(update, 1000)
    return () => clearInterval(id)
  }, [openLog])

  const elapsed = openLog ? tickElapsed : ''

  return (
    <section className="rogym-card rogym-card--compact p-6 space-y-5">
      <h2 className="text-base font-bold text-fg-primary">{t('attendance.title')}</h2>

      {openLog ? (
        <Box className="space-y-4">
          <Box className="rounded-xl bg-surface-sunken border border-line-subtle p-4 space-y-2">
            <Flex align="center" className="gap-2 text-action-accent">
              <Box className="h-2 w-2 rounded-full bg-status-success-solid animate-pulse" aria-hidden="true" />
              <Text className="text-sm font-semibold">{t('attendance.working')}</Text>
            </Flex>
            <Flex align="center" className="gap-2 text-fg-dim text-sm">
              <LogIn size={14} />
              <Text>{t('attendance.checkedInAt', { time: fmtTime(openLog.checkIn) })}</Text>
            </Flex>
            {elapsed && (
              <Flex align="center" className="gap-2 text-sm text-fg-primary">
                <Timer size={14} className="text-action-accent" />
                <time className="font-mono font-semibold">{elapsed}</time>
              </Flex>
            )}
          </Box>

          <Button
            type="button"
            variant="danger"
            onClick={onCheckOut}
            disabled={loading}
            loading={loading}
            leftIcon={<LogOut size={16} />}
            className="w-full flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {t('attendance.clockOut')}
          </Button>
        </Box>
      ) : (
        <Box className="space-y-4">
          <Box className="rounded-xl bg-surface-sunken border border-line-subtle p-4">
            <Flex align="center" className="gap-2 text-fg-dim">
              <Box className="h-2 w-2 rounded-full bg-line-strong" aria-hidden="true" />
              <Text className="text-sm">{t('attendance.notCheckedIn')}</Text>
            </Flex>
          </Box>

          <Button
            type="button"
            variant="primary"
            onClick={onCheckIn}
            disabled={loading}
            loading={loading}
            leftIcon={<LogIn size={16} />}
            className="w-full flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {t('attendance.clockIn')}
          </Button>
        </Box>
      )}
    </section>
  )
}
