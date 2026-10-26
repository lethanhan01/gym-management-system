import { FormEvent, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { QRCodeCanvas } from 'qrcode.react'
import { CheckCircle2, LogIn, QrCode, RefreshCcw } from 'lucide-react'
import { getApiError, getApiErrorCode } from '@/lib/api-error'
import { formatDate, formatTime, todayInput, startOfLocalDayIso, endOfLocalDayIso } from '@/utils/date'
import { attendanceService } from '@/services/attendance.service'
import type { AttendanceLog, QrTokenResponse } from '@/types/attendance'
import { Button, SubmitButton } from '@/components/ui/actions'
import { StatusBadge } from '@/components/ui/data-display'
import { Form, SearchInput } from '@/components/ui/forms'
import { Page, PageEmptyState, PageErrorState, PageHeader, PageSkeleton } from '@/components/ui/layout'
import { toast } from '@/lib/toast'

export default function CheckInPage() {
  const { t } = useTranslation('staff')
  const [memberCode, setMemberCode] = useState('')
  const [checking, setChecking] = useState(false)
  const [lastCheckedIn, setLastCheckedIn] = useState<AttendanceLog | null>(null)
  const [todayLogs, setTodayLogs] = useState<AttendanceLog[]>([])
  const [logTotal, setLogTotal] = useState(0)
  const [loadingLogs, setLoadingLogs] = useState(true)
  const [logsError, setLogsError] = useState<string | null>(null)
  const [qrToken, setQrToken] = useState<QrTokenResponse | null>(null)
  const [loadingQr, setLoadingQr] = useState(true)
  const [qrError, setQrError] = useState<string | null>(null)
  const [now, setNow] = useState(() => Date.now())

  function loadTodayLogs() {
    const today = todayInput()
    setLoadingLogs(true)
    setLogsError(null)
attendanceService
      .getAttendance({
        from: startOfLocalDayIso(today),
        to: endOfLocalDayIso(today),
        pageSize: 50,
      })
      .then((result) => {
        setTodayLogs(result.data)
        setLogTotal(result.total)
      })
      .catch((err) => setLogsError(getApiError(err, t('checkIn.loadFailed'))))
      .finally(() => setLoadingLogs(false))
  }

  useEffect(() => {
    loadTodayLogs()
    loadQrToken()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  function loadQrToken() {
    setLoadingQr(true)
    setQrError(null)
        attendanceService
      .getQrToken()
      .then(setQrToken)
      .catch((err) => setQrError(getApiError(err, t('checkIn.qrLoadFailed'))))
      .finally(() => setLoadingQr(false))
  }

  function getCountdown() {
    if (!qrToken) return '--:--:--'
    const remaining = Math.max(0, new Date(qrToken.expiresAt).getTime() - now)
    const hours = Math.floor(remaining / 3_600_000)
    const minutes = Math.floor((remaining % 3_600_000) / 60_000)
    const seconds = Math.floor((remaining % 60_000) / 1000)
    return [hours, minutes, seconds].map((value) => String(value).padStart(2, '0')).join(':')
  }

  async function handleCheckin(event: FormEvent) {
    event.preventDefault()
    if (!memberCode.trim()) return
    setChecking(true)
    setLastCheckedIn(null)
    try {
    const log = await attendanceService.manualCheckin({
        memberCode: memberCode.trim().toUpperCase(),
        occurredAt: new Date().toISOString(),
      })
      setLastCheckedIn(log)
      setMemberCode('')
      toast.success(t('checkIn.checkInSuccess', { defaultValue: 'Check-in thành công!' }))
      loadTodayLogs()
    } catch (err) {
      const code = getApiErrorCode(err)
      const message =
        code === 'MEMBER_NOT_FOUND'
          ? t('checkIn.errorNotFound')
          : code === 'MEMBER_NO_ACTIVE_SUBSCRIPTION'
            ? t('checkIn.errorNoSub')
            : getApiError(err, t('checkIn.errorDefault'))
      toast.error(message, {
        action: { label: t('common.retry', { defaultValue: 'Thử lại' }), onClick: () => handleCheckin(event) },
      })
    } finally {
      setChecking(false)
    }
  }

  let qrContent: React.ReactNode = null
  if (loadingQr) {
    qrContent = <PageSkeleton rows={3} />
  } else if (qrError) {
    qrContent = <PageErrorState message={qrError} onRetry={loadQrToken} />
  } else if (qrToken) {
    qrContent = (
      <div className="space-y-4">
        <div className="flex justify-center">
          <div className="inline-flex rounded-2xl bg-[var(--primitive-white)] p-4 shadow-sm">
            <QRCodeCanvas value={qrToken.token} size={256} className="block h-[256px] w-[256px]" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="rounded-xl border border-line-subtle bg-surface-sunken p-3">
            <div className="text-fg-dim">{t('checkIn.qrValidDate')}</div>
            <div className="mt-1 font-semibold text-fg-primary">
              {formatDate(`${qrToken.validDate}T00:00:00+07:00`)}
            </div>
          </div>
          <div className="rounded-xl border border-line-subtle bg-surface-sunken p-3">
            <div className="text-fg-dim">{t('checkIn.qrExpiresIn')}</div>
            <div className="mt-1 font-semibold text-fg-primary">{getCountdown()}</div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <Page>
      <PageHeader
        eyebrow={t('checkIn.eyebrow')}
        title={t('checkIn.title')}
        description={t('checkIn.description')}
      />

      <div className="grid gap-5 xl:grid-cols-[420px_1fr]">
        <div className="space-y-5">
          <section className="rogym-card rogym-card--compact p-6">
            <h2 className="mb-5 text-base font-bold text-fg-primary">{t('checkIn.enterCode')}</h2>
            <Form className="space-y-4" noValidate onSubmit={handleCheckin}>
              <label className="block space-y-2">
                <span className="rogym-field-label">{t('checkIn.memberCode')}</span>
                <SearchInput
                  value={memberCode}
                  onChange={(val) => setMemberCode(val.toUpperCase())}
                  placeholder={t('checkIn.memberCodePlaceholder')}
                  debounceMs={0}
                  autoFocus
                />
              </label>
              <SubmitButton loading={checking} disabled={!memberCode.trim()}>
                <LogIn size={16} /> Check-in
              </SubmitButton>
            </Form>
          </section>

          <section className="rogym-card rogym-card--compact p-6">
            <div className="mb-5 flex items-center justify-between gap-4">
              <div>
                <h2 className="flex items-center gap-2 text-base font-bold text-fg-primary">
                  <QrCode size={18} />
                  {t('checkIn.qrTitle')}
                </h2>
                <p className="mt-1 text-sm text-fg-dim">{t('checkIn.qrDescription')}</p>
              </div>
              <Button
                type="button"
                variant="icon"
                size="compact"
                className="h-10 w-10 shrink-0 rounded-xl border border-line-subtle text-fg-primary hover:bg-surface-card-hover disabled:cursor-not-allowed disabled:opacity-60"
                onClick={loadQrToken}
                disabled={loadingQr}
                aria-label={t('checkIn.qrRefresh')}
                title={t('checkIn.qrRefresh')}
              >
                <RefreshCcw size={17} className={loadingQr ? 'animate-spin' : ''} />
              </Button>
            </div>

            {qrContent}
          </section>

          {lastCheckedIn && (
            <section className="rogym-card rogym-card--compact border-action-primary-soft-border p-6">
              <div className="mb-3 flex items-center gap-3 text-action-accent">
                <CheckCircle2 size={22} />
                <span className="font-bold">{t('checkIn.checkInSuccess')}</span>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-fg-dim">{t('checkIn.member')}</span>
                  <span className="font-semibold text-fg-primary">{lastCheckedIn.memberName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-fg-dim">{t('checkIn.code')}</span>
                  <span className="text-fg-primary">{lastCheckedIn.memberCode}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-fg-dim">{t('checkIn.checkedInAt')}</span>
                  <span className="text-fg-primary">{formatTime(lastCheckedIn.startTime)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-fg-dim">{t('checkIn.method')}</span>
                  <StatusBadge
                    status={lastCheckedIn.method}
                    tone="neutral"
                  />
                </div>
              </div>
            </section>
          )}
        </div>

        <section className="rogym-card rogym-card--compact p-6">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-base font-bold text-fg-primary">
              {t('checkIn.todayCheckins')}
              {logTotal > 0 && (
                <span className="ml-2 text-sm font-normal text-fg-dim">
                  ({logTotal})
                </span>
              )}
            </h2>
            <Button
              type="button"
              variant="text-accent"
              size="compact"
              onClick={loadTodayLogs}
            >
              {t('checkIn.refresh')}
            </Button>
          </div>

          {loadingLogs ? (
            <PageSkeleton rows={5} />
          ) : logsError ? (
            <PageErrorState message={logsError} onRetry={loadTodayLogs} />
          ) : todayLogs.length === 0 ? (
            <PageEmptyState title={t('checkIn.noCheckIns')} />
          ) : (
            <div className="space-y-2">
              {todayLogs.map((log) => (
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
      </div>
    </Page>
  )
}
