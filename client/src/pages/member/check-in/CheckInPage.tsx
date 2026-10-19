import { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { IScannerControls } from '@zxing/browser'
import { CheckCircle2, History, RefreshCcw, Loader2 } from 'lucide-react'
import {
  Box,
  Button,
  ButtonLink,
  Card,
  DescriptionList,
  HStack,
  Modal,
  Page,
  PageErrorState,
  PageHeader,
  Text,
  VStack,
} from '@/components/ui'
import { formatTime } from '@/lib/date'
import { attendanceService, type AttendanceLog } from '@/services/attendance.service'
import { getScanStatusLabel, resolveQrErrorMessage, type ScanState } from './checkInHelpers'

export default function CheckInPage() {
  const { t } = useTranslation('member')
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const activeVideoRef = useRef<HTMLVideoElement | null>(null)
  const controlsRef = useRef<IScannerControls | null>(null)
  const submittedRef = useRef(false)
  const checkingRef = useRef(false)
  const [scanState, setScanState] = useState<ScanState>('idle')
  const [checking, setChecking] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [lastLog, setLastLog] = useState<AttendanceLog | null>(null)
  const [successOverlayOpen, setSuccessOverlayOpen] = useState(false)
  const isMountedRef = useRef(true)

  const releaseCameraStream = useCallback(() => {
    controlsRef.current?.stop()
    controlsRef.current = null
    const video = videoRef.current || activeVideoRef.current
    if (video?.srcObject) {
      const stream = video.srcObject as MediaStream
      if (stream && typeof stream.getTracks === 'function') {
        stream.getTracks().forEach((track) => track.stop())
      }
      video.srcObject = null
    }
  }, [])

  useEffect(() => {
    isMountedRef.current = true
    return () => {
      isMountedRef.current = false
      releaseCameraStream()
    }
  }, [releaseCameraStream])

  useEffect(() => {
    checkingRef.current = checking
  }, [checking])

  const stopScanner = useCallback(() => {
    releaseCameraStream()
    setScanState((state) => (state === 'scanning' || state === 'starting' ? 'stopped' : state))
  }, [releaseCameraStream])

  const closeSuccessOverlay = useCallback(() => {
    setSuccessOverlayOpen(false)
  }, [])

  const submitToken = useCallback(
    async (token: string) => {
      const normalized = token.trim()
      if (!normalized || checkingRef.current || submittedRef.current) return
      submittedRef.current = true
      setChecking(true)
      setError(null)
      setLastLog(null)
      setSuccessOverlayOpen(false)
      stopScanner()
      try {
        const log = await attendanceService.qrCheckin(normalized)
        setLastLog(log)
        setSuccessOverlayOpen(true)
      } catch (err) {
        setSuccessOverlayOpen(false)
        const message = resolveQrErrorMessage(err, {
          expired: t('qrCheckIn.errorExpired'),
          invalid: t('qrCheckIn.errorInvalid'),
          alreadyCheckedIn: t('qrCheckIn.errorAlreadyCheckedIn'),
          noSub: t('qrCheckIn.errorNoSub'),
          defaultError: t('qrCheckIn.errorDefault'),
        })
        setError(message)
        submittedRef.current = false
      } finally {
        setChecking(false)
      }
    },
    [stopScanner, t]
  )

  const startScanner = useCallback(async () => {
    if (!videoRef.current || checkingRef.current) return
    submittedRef.current = false
    setLastLog(null)
    setSuccessOverlayOpen(false)
    setError(null)
    setScanState('starting')

    try {
      const { BrowserQRCodeReader } = await import('@zxing/browser')
      if (!isMountedRef.current) return

      const reader = new BrowserQRCodeReader()
      const controls = await reader.decodeFromVideoDevice(undefined, videoRef.current, (result) => {
        const text = result?.getText()
        if (text) void submitToken(text)
      })

      if (!isMountedRef.current) {
        controlsRef.current = controls
        releaseCameraStream()
        return
      }

      controlsRef.current = controls
      setScanState('scanning')
    } catch {
      if (isMountedRef.current) {
        setSuccessOverlayOpen(false)
        setScanState('blocked')
        setError(t('qrCheckIn.errorCamera'))
      }
    }
  }, [releaseCameraStream, submitToken, t])

  useEffect(() => {
    if (!lastLog || !successOverlayOpen) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeSuccessOverlay()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [closeSuccessOverlay, lastLog, successOverlayOpen])

  useEffect(() => {
    void startScanner()
    return () => {
      controlsRef.current?.stop()
      controlsRef.current = null
    }
  }, [startScanner])

  function handleScanAgain() {
    submittedRef.current = false
    setSuccessOverlayOpen(false)
    setLastLog(null)
    setError(null)
    void startScanner()
  }

  const scanStatusLabel = getScanStatusLabel(scanState, {
    starting: t('qrCheckIn.statusStarting'),
    scanning: t('qrCheckIn.statusScanning'),
    blocked: t('qrCheckIn.statusBlocked'),
    stopped: t('qrCheckIn.statusStopped'),
  })

  return (
    <Page>
      <PageHeader
        eyebrow={t('qrCheckIn.eyebrow')}
        title={t('qrCheckIn.title')}
        description={t('qrCheckIn.description')}
      />

      <main className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
        <Card as="article" variant="compact" padding="none" className="overflow-hidden">
          <Box className="relative aspect-[4/3] min-h-[280px] overflow-hidden bg-surface-base">
            <video
              ref={(el) => {
                videoRef.current = el
                if (el) activeVideoRef.current = el
              }}
              className="absolute inset-0 h-full w-full object-cover"
              muted
              playsInline
              aria-label={t('qrCheckIn.cameraLabel')}
            />
            <Box className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <Box className="relative z-10 aspect-square w-[min(64%,224px)] max-w-[calc(100%-72px)] rounded-[28px] border-2 border-accent shadow-[0_0_0_9999px_var(--primitive-black-overlay)]" />
            </Box>
            <Text
              size="xs"
              weight="semibold"
              className="absolute left-4 top-4 z-20 rounded-full border border-line-subtle bg-surface-overlay backdrop-blur-xs px-3 py-1 text-fg-primary block"
            >
              {scanStatusLabel}
            </Text>

            {scanState === 'starting' && (
              <VStack
                data-testid="camera-starting-loader"
                align="center"
                justify="center"
                gap={3}
                className="absolute inset-0 z-15 bg-surface-overlay backdrop-blur-xs text-fg-primary"
              >
                <Loader2 className="h-8 w-8 animate-spin text-action-accent" />
                <Text size="xs" weight="medium" tone="muted">
                  {t('qrCheckIn.statusStarting')}
                </Text>
              </VStack>
            )}
          </Box>

          <HStack as="footer" wrap="wrap" gap={3} className="p-5">
            <Button
              type="button"
              variant="primary"
              onClick={handleScanAgain}
              disabled={checking}
              leftIcon={<RefreshCcw size={16} />}
            >
              {t('qrCheckIn.scanAgain')}
            </Button>
            <ButtonLink
              variant="text-accent"
              className="text-sm"
              to="/member/attendance"
              leftIcon={<History size={15} />}
            >
              {t('qrCheckIn.viewHistory')}
            </ButtonLink>
          </HStack>
        </Card>

        <aside className="space-y-5">
          {lastLog && (
            <Card as="article" variant="compact" className="hidden border-primary/30 p-6 md:block">
              <HStack align="center" gap={3} className="mb-4 text-action-accent">
                <CheckCircle2 size={24} />
                <Text weight="bold" tone="accent">
                  {t('qrCheckIn.successTitle')}
                </Text>
              </HStack>
              <DescriptionList
                layout="horizontal"
                size="sm"
                items={[
                  { term: t('qrCheckIn.member'), details: lastLog.memberName },
                  { term: t('qrCheckIn.checkedInAt'), details: formatTime(lastLog.startTime) },
                ]}
              />
            </Card>
          )}

          {error && <PageErrorState message={error} onRetry={handleScanAgain} />}
        </aside>
      </main>

      {lastLog && (
        <Modal
          open={successOverlayOpen}
          onClose={closeSuccessOverlay}
          title={t('qrCheckIn.successTitle')}
          size="sm"
          footer={
            <Button
              type="button"
              variant="primary"
              onClick={handleScanAgain}
              fullWidth
              leftIcon={<RefreshCcw size={16} />}
            >
              {t('qrCheckIn.scanAgain')}
            </Button>
          }
        >
          <Box className="py-2">
            <DescriptionList
              layout="horizontal"
              size="sm"
              items={[
                { term: t('qrCheckIn.member'), details: lastLog.memberName },
                { term: t('qrCheckIn.checkedInAt'), details: formatTime(lastLog.startTime) },
              ]}
            />
          </Box>
        </Modal>
      )}
    </Page>
  )
}
