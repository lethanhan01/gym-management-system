import { type FormEvent, useCallback, useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { getApiError } from '@/lib/api-error'
import { localDateTimeInputToIso, toDateTimeLocalInput } from '@/utils/date'
import { facilityService } from '@/services/facility.service'
import type { GymRoom } from '@/types/facility'
import { trainingSessionService } from '@/services/training-session.service'
import type { TrainingSessionDetail } from '@/types/training-session'
import { Modal } from '@/components/ui/overlay'
import type {
  ModalMode,
  SessionDetailModalProps,
  SessionStatusTarget,
} from './session-detail.types'
import { resolveModalParts } from './session-modal-parts'

export function SessionDetailModal({
  sessionId,
  onClose,
  onUpdate,
}: Readonly<SessionDetailModalProps>) {
  const { t } = useTranslation('trainer')
  const [session, setSession] = useState<TrainingSessionDetail | null>(null)
  const [fetchLoading, setFetchLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [mode, setMode] = useState<ModalMode>('view')

  // Edit state
  const [rooms, setRooms] = useState<GymRoom[]>([])
  const [editRoomId, setEditRoomId] = useState('')
  const [editStartTime, setEditStartTime] = useState('')
  const [editDuration, setEditDuration] = useState(60)
  const [saving, setSaving] = useState(false)

  // Cancel state
  const [cancelReason, setCancelReason] = useState('')
  const [cancelling, setCancelling] = useState(false)

  // Status confirm state
  const [statusTarget, setStatusTarget] = useState<SessionStatusTarget>(null)
  const [updatingStatus, setUpdatingStatus] = useState(false)

  const load = useCallback(async () => {
    if (!sessionId) return
    setFetchLoading(true)
    setError(null)
    setMode('view')
    setCancelReason('')
    setStatusTarget(null)
    try {
      const data = await trainingSessionService.getSession(sessionId)
      setSession(data)
    } catch (err) {
      setError(getApiError(err, t('sessionModal.error.loadFailed')))
    } finally {
      setFetchLoading(false)
    }
  }, [sessionId, t])

  useEffect(() => {
    setSession(null)
    void load()
  }, [load])

  function enterEdit() {
    if (!session) return
    setEditRoomId(session.roomId ?? '')
    setEditStartTime(toDateTimeLocalInput(session.startTime))
    const mins = Math.round(
      (new Date(session.endTime).getTime() - new Date(session.startTime).getTime()) / 60000,
    )
    setEditDuration(Math.max(1, mins))
    setError(null)
    if (rooms.length === 0) {
      facilityService.listRooms().then(setRooms).catch(() => setRooms([]))
    }
    setMode('edit')
  }

  const editEndTime = useMemo(() => {
    if (!editStartTime || !Number.isFinite(editDuration) || editDuration <= 0) return ''
    const startIso = localDateTimeInputToIso(editStartTime)
    if (!startIso) return ''
    const start = new Date(startIso)
    return new Date(start.getTime() + editDuration * 60000).toISOString()
  }, [editStartTime, editDuration])

  async function handleSaveEdit(e: FormEvent) {
    e.preventDefault()
    const startIso = localDateTimeInputToIso(editStartTime)
    if (!sessionId || !editRoomId || !startIso || !editEndTime) return
    setSaving(true)
    setError(null)
    try {
      await trainingSessionService.updateSession(sessionId, {
        roomId: editRoomId,
        startTime: startIso,
        endTime: editEndTime,
      })
      onUpdate?.()
      await load()
    } catch (err) {
      setError(getApiError(err, t('sessionModal.error.saveFailed')))
      setSaving(false)
    }
  }

  async function handleCancel() {
    if (!sessionId) return
    setCancelling(true)
    setError(null)
    try {
      await trainingSessionService.cancelSession(sessionId, cancelReason.trim() || undefined)
      onUpdate?.()
      await load()
    } catch (err) {
      setError(getApiError(err, t('sessionModal.error.cancelFailed')))
      setCancelling(false)
    }
  }

  async function handleStatusUpdate() {
    if (!sessionId || !statusTarget) return
    setUpdatingStatus(true)
    setError(null)
    try {
      await trainingSessionService.updateSessionStatus(sessionId, statusTarget)
      onUpdate?.()
      await load()
    } catch (err) {
      setError(getApiError(err, t('sessionModal.error.statusFailed')))
    } finally {
      setUpdatingStatus(false)
    }
  }

  if (!sessionId) return null

  const editable =
    session?.status === 'scheduled' &&
    new Date(session.startTime) > new Date()
  const canStart = session?.status === 'scheduled'
  const canComplete = session?.status === 'scheduled' || session?.status === 'in_progress'

  const { title, body, footer } = resolveModalParts({
    t: (k, opt) => t(k as any, opt as any),
    mode,
    session,
    fetchLoading,
    error,
    statusTarget,
    updatingStatus,
    onDiscardStatus: () => {
      setStatusTarget(null)
      setMode('view')
      setError(null)
    },
    onConfirmStatus: () => {
      void handleStatusUpdate()
    },
    cancelReason,
    setCancelReason,
    cancelling,
    onKeepSchedule: () => {
      setMode('view')
      setError(null)
    },
    onConfirmCancel: () => {
      void handleCancel()
    },
    rooms,
    editRoomId,
    setEditRoomId,
    editStartTime,
    setEditStartTime,
    editDuration,
    setEditDuration,
    editEndTime,
    handleSaveEdit,
    saving,
    onCancelEdit: () => {
      setMode('view')
      setError(null)
    },
    editable,
    canStart,
    canComplete,
    onStartSession: () => {
      setStatusTarget('in_progress')
      setMode('status-confirm')
    },
    onCompleteSession: () => {
      setStatusTarget('completed')
      setMode('status-confirm')
    },
    enterEdit,
    onOpenCancel: () => {
      setMode('cancel')
      setError(null)
    },
  })

  return (
    <Modal
      open={Boolean(sessionId)}
      onClose={onClose}
      title={title}
      footer={footer}
      size="lg"
    >
      {body}
    </Modal>
  )
}
