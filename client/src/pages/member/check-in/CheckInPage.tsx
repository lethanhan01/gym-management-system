import { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { IScannerControls } from '@zxing/browser'
import { Page, PageErrorState, PageHeader } from '@/components/ui/layout'
import { attendanceService } from '@/services/attendance.service'
import type { AttendanceLog } from '@/types/attendance'
import { getScanStatusLabel, resolveQrErrorMessage, type ScanState } from './checkInHelpers'
import {
  CheckInSuccessCard,
  CheckInSuccessModal,
  CheckInViewfinder,
} from './check-in-subcomponents'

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

  const handleVideoRef = useCallback((el: HTMLVideoElement | null) => {
    videoRef.current = el
    if (el) activeVideoRef.current = el
  }, [])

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
        <CheckInViewfinder
          setVideoRef={handleVideoRef}
          scanState={scanState}
          scanStatusLabel={scanStatusLabel}
          checking={checking}
          cameraLabel={t('qrCheckIn.cameraLabel')}
          startingLabel={t('qrCheckIn.statusStarting')}
          scanAgainLabel={t('qrCheckIn.scanAgain')}
          viewHistoryLabel={t('qrCheckIn.viewHistory')}
          onScanAgain={handleScanAgain}
        />

        <aside className="space-y-5">
          {lastLog && (
            <CheckInSuccessCard
              lastLog={lastLog}
              title={t('qrCheckIn.successTitle')}
              memberLabel={t('qrCheckIn.member')}
              checkedInAtLabel={t('qrCheckIn.checkedInAt')}
            />
          )}

          {error && <PageErrorState message={error} onRetry={handleScanAgain} />}
        </aside>
      </main>

      <CheckInSuccessModal
        open={successOverlayOpen}
        onClose={closeSuccessOverlay}
        lastLog={lastLog}
        title={t('qrCheckIn.successTitle')}
        memberLabel={t('qrCheckIn.member')}
        checkedInAtLabel={t('qrCheckIn.checkedInAt')}
        scanAgainLabel={t('qrCheckIn.scanAgain')}
        onScanAgain={handleScanAgain}
      />
    </Page>
  )
}
