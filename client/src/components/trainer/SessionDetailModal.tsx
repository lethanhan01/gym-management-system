import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  CalendarClock,
  CheckCircle,
  Clock3,
  LoaderCircle,
  MapPin,
  Pencil,
  Play,
  UserRound,
  XCircle,
} from 'lucide-react'
import { getApiError } from '@/lib/api-error'
import { formatDateTime, localDateTimeInputToIso, toDateTimeLocalInput } from '@/lib/date'
import { facilityService, type GymRoom } from '@/services/facility.service'
import { trainingSessionService, type TrainingSessionDetail } from '@/services/training-session.service'
import { DateTimePickerInput, Button, Form, Modal } from '@/components/ui'
import { TrainerSelect } from '@/components/TrainerUI'
import { SessionStatusBadge } from '@/components/shared/SessionStatusBadge'

type ModalMode = 'view' | 'edit' | 'cancel' | 'status-confirm'

interface Props {
  sessionId: string | null
  onClose: () => void
  onUpdate?: () => void
}

function DetailRow({
  icon,
  label,
  value,
}: Readonly<{
  icon: React.ReactNode
  label: string
  value: string
}>) {
  return (
    <div className="flex gap-3 border-b border-line-subtle py-3 last:border-0">
      <div className="mt-0.5 shrink-0 text-action-accent">{icon}</div>
      <div>
        <div className="text-xs uppercase tracking-wider text-fg-dim">{label}</div>
        <div className="mt-0.5 font-medium text-fg-primary">{value}</div>
      </div>
    </div>
  )
}

interface SessionViewBodyProps {
  session: TrainingSessionDetail
  error: string | null
}

function SessionViewBody({ session, error }: Readonly<SessionViewBodyProps>) {
  const { t } = useTranslation('trainer')
  return (
    <div>
      {error && (
        <div className="mb-3 rounded-xl border border-status-danger-border bg-status-danger-bg px-4 py-3 text-sm text-status-danger-fg">
          {error}
        </div>
      )}
      <DetailRow icon={<UserRound size={16} />} label={t('sessionModal.labelStudent')} value={session.memberName} />
      <DetailRow
        icon={<CalendarClock size={16} />}
        label={t('sessionModal.labelStart')}
        value={formatDateTime(session.startTime)}
      />
      <DetailRow
        icon={<CalendarClock size={16} />}
        label={t('sessionModal.labelEnd')}
        value={formatDateTime(session.endTime)}
      />
      <DetailRow
        icon={<MapPin size={16} />}
        label={t('sessionModal.labelRoom')}
        value={session.roomName ?? t('sessionModal.noRoom')}
      />
    </div>
  )
}

interface SessionEditBodyProps {
  error: string | null
  rooms: GymRoom[]
  editRoomId: string
  setEditRoomId: (id: string) => void
  editStartTime: string
  setEditStartTime: (time: string) => void
  editDuration: number
  setEditDuration: (duration: number) => void
  editEndTime: string
  handleSaveEdit: (e: FormEvent) => void
}

function SessionEditBody({
  error,
  rooms,
  editRoomId,
  setEditRoomId,
  editStartTime,
  setEditStartTime,
  editDuration,
  setEditDuration,
  editEndTime,
  handleSaveEdit,
}: Readonly<SessionEditBodyProps>) {
  const { t } = useTranslation('trainer')
  return (
    <Form
      id="session-edit-form"
      onSubmit={handleSaveEdit}
      className="space-y-4"
    >
      {error && (
        <div className="rounded-xl border border-status-danger-border bg-status-danger-bg px-4 py-3 text-sm text-status-danger-fg">
          {error}
        </div>
      )}
      <label className="block space-y-2">
        <span className="rogym-field-label">{t('sessionModal.fieldRoom')}</span>
        <TrainerSelect value={editRoomId} onValueChange={setEditRoomId} required>
          <option value="">{t('sessionModal.selectRoom')}</option>
          {rooms.map((room) => (
            <option key={room.roomId} value={room.roomId}>
              {room.roomCode} - {room.name} ({room.capacity} {t('sessionModal.capacityUnit')})
            </option>
          ))}
        </TrainerSelect>
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <span className="block rogym-field-label">{t('sessionModal.fieldStartTime')}</span>
          <DateTimePickerInput
            value={editStartTime}
            onChange={setEditStartTime}
            aria-label={t('sessionModal.fieldStartTime')}
          />
        </div>
        <label className="block space-y-2">
          <span className="rogym-field-label">{t('sessionModal.fieldDuration')}</span>
          <input
            className="rogym-input"
            type="number"
            min={15}
            max={360}
            step={15}
            value={editDuration}
            onChange={(e) => setEditDuration(Number(e.target.value))}
            required
          />
        </label>
      </div>
      <div className="flex items-center gap-2 rounded-xl border border-line-subtle bg-surface-sunken p-3 text-sm text-fg-secondary">
        <Clock3 size={15} className="shrink-0 text-action-accent" />
        {t('sessionModal.endTimePrefix')}{' '}
        {editEndTime ? toDateTimeLocalInput(editEndTime).replace('T', ' ') : t('sessionModal.endTimeUnknown')}
      </div>
    </Form>
  )
}

interface SessionCancelBodyProps {
  error: string | null
  cancelReason: string
  setCancelReason: (reason: string) => void
}

function SessionCancelBody({
  error,
  cancelReason,
  setCancelReason,
}: Readonly<SessionCancelBodyProps>) {
  const { t } = useTranslation('trainer')
  return (
    <div className="space-y-4">
      {error && (
        <div className="rounded-xl border border-status-danger-border bg-status-danger-bg px-4 py-3 text-sm text-status-danger-fg">
          {error}
        </div>
      )}
      <label className="block space-y-2">
        <span className="rogym-field-label">{t('sessionModal.cancelReasonLabel')}</span>
        <textarea
          className="rogym-input min-h-24"
          value={cancelReason}
          onChange={(e) => setCancelReason(e.target.value)}
        />
      </label>
    </div>
  )
}

interface SessionStatusConfirmBodyProps {
  memberName: string
  statusTarget: 'in_progress' | 'completed' | null
}

function SessionStatusConfirmBody({ memberName, statusTarget }: Readonly<SessionStatusConfirmBodyProps>) {
  const { t } = useTranslation('trainer')
  return (
    <p className="text-sm leading-6 text-fg-secondary">
      {statusTarget === 'in_progress'
        ? t('sessionModal.confirmStartBody', { name: memberName })
        : t('sessionModal.confirmCompleteBody', { name: memberName })}
    </p>
  )
}

interface StatusConfirmFooterProps {
  updatingStatus: boolean
  statusTarget: 'in_progress' | 'completed' | null
  onDiscard: () => void
  onConfirm: () => void
}

function StatusConfirmFooter({
  updatingStatus,
  statusTarget,
  onDiscard,
  onConfirm,
}: Readonly<StatusConfirmFooterProps>) {
  const { t } = useTranslation('trainer')
  return (
    <>
      <Button
        type="button"
        variant="outline-white"
        onClick={onDiscard}
        disabled={updatingStatus}
      >
        {t('sessionModal.btnDiscard')}
      </Button>
      <Button
        type="button"
        variant="primary"
        onClick={onConfirm}
        disabled={updatingStatus}
      >
        {updatingStatus && <LoaderCircle size={14} className="animate-spin" />}
        {statusTarget === 'in_progress'
          ? t('sessionModal.btnConfirmStart')
          : t('sessionModal.btnConfirmComplete')}
      </Button>
    </>
  )
}

interface CancelFooterProps {
  cancelling: boolean
  onKeep: () => void
  onConfirm: () => void
}

function CancelFooter({ cancelling, onKeep, onConfirm }: Readonly<CancelFooterProps>) {
  const { t } = useTranslation('trainer')
  return (
    <>
      <Button
        type="button"
        variant="outline-white"
        onClick={onKeep}
        disabled={cancelling}
      >
        {t('sessionModal.btnKeepSchedule')}
      </Button>
      <Button
        type="button"
        variant="danger"
        onClick={onConfirm}
        disabled={cancelling}
      >
        {cancelling ? (
          <LoaderCircle size={14} className="animate-spin" />
        ) : (
          <XCircle size={14} />
        )}
        {t('sessionModal.btnConfirmCancel')}
      </Button>
    </>
  )
}

interface EditFooterProps {
  saving: boolean
  canSubmit: boolean
  onCancel: () => void
}

function EditFooter({ saving, canSubmit, onCancel }: Readonly<EditFooterProps>) {
  const { t } = useTranslation('trainer')
  return (
    <>
      <Button
        type="button"
        variant="outline-white"
        onClick={onCancel}
        disabled={saving}
      >
        {t('sessionModal.btnCancel')}
      </Button>
      <Button
        type="submit"
        form="session-edit-form"
        variant="primary"
        disabled={!canSubmit || saving}
      >
        {saving && <LoaderCircle size={14} className="animate-spin" />}
        {t('sessionModal.btnSave')}
      </Button>
    </>
  )
}

interface ViewFooterProps {
  editable: boolean
  canStart: boolean
  canComplete: boolean
  onStart: () => void
  onComplete: () => void
  onEdit: () => void
  onCancel: () => void
}

function ViewFooter({
  editable,
  canStart,
  canComplete,
  onStart,
  onComplete,
  onEdit,
  onCancel,
}: Readonly<ViewFooterProps>) {
  const { t } = useTranslation('trainer')
  if (!editable && !canStart && !canComplete) return null
  return (
    <div className="flex flex-wrap gap-2">
      {canStart && (
        <Button type="button" variant="outline-white" onClick={onStart}>
          <Play size={14} /> {t('sessionModal.btnStart')}
        </Button>
      )}
      {canComplete && (
        <Button type="button" variant="primary" onClick={onComplete}>
          <CheckCircle size={14} /> {t('sessionModal.btnComplete')}
        </Button>
      )}
      {editable && (
        <Button type="button" variant="outline-white" onClick={onEdit}>
          <Pencil size={14} /> {t('sessionModal.btnEdit')}
        </Button>
      )}
      {editable && (
        <Button type="button" variant="danger" onClick={onCancel}>
          <XCircle size={14} /> {t('sessionModal.btnCancelSession')}
        </Button>
      )}
    </div>
  )
}

type TrainerTFunction = ReturnType<typeof useTranslation<'trainer'>>['t']

interface ResolveModalPartsParams {
  t: TrainerTFunction
  mode: ModalMode
  session: TrainingSessionDetail | null
  fetchLoading: boolean
  error: string | null
  statusTarget: 'in_progress' | 'completed' | null
  updatingStatus: boolean
  onDiscardStatus: () => void
  onConfirmStatus: () => void
  cancelReason: string
  setCancelReason: (reason: string) => void
  cancelling: boolean
  onKeepSchedule: () => void
  onConfirmCancel: () => void
  rooms: GymRoom[]
  editRoomId: string
  setEditRoomId: (id: string) => void
  editStartTime: string
  setEditStartTime: (time: string) => void
  editDuration: number
  setEditDuration: (duration: number) => void
  editEndTime: string
  handleSaveEdit: (e: FormEvent) => void
  saving: boolean
  onCancelEdit: () => void
  editable: boolean
  canStart: boolean
  canComplete: boolean
  onStartSession: () => void
  onCompleteSession: () => void
  enterEdit: () => void
  onOpenCancel: () => void
}

function resolveModalParts(p: ResolveModalPartsParams) {
  if (p.fetchLoading || !p.session) {
    return {
      title: p.fetchLoading ? p.t('sessionModal.titleLoading') : (p.error ?? p.t('sessionModal.titleError')),
      body: p.fetchLoading ? (
        <div className="flex justify-center py-10">
          <LoaderCircle size={26} className="animate-spin text-action-accent" />
        </div>
      ) : (
        <p className="text-sm text-fg-secondary">{p.error}</p>
      ),
      footer: null,
    }
  }

  if (p.mode === 'status-confirm') {
    return {
      title: p.statusTarget === 'in_progress'
        ? p.t('sessionModal.titleStartSession')
        : p.t('sessionModal.titleCompleteSession'),
      body: (
        <SessionStatusConfirmBody
          memberName={p.session.memberName}
          statusTarget={p.statusTarget}
        />
      ),
      footer: (
        <StatusConfirmFooter
          updatingStatus={p.updatingStatus}
          statusTarget={p.statusTarget}
          onDiscard={p.onDiscardStatus}
          onConfirm={p.onConfirmStatus}
        />
      ),
    }
  }

  if (p.mode === 'cancel') {
    return {
      title: p.t('sessionModal.titleCancelSession'),
      body: (
        <SessionCancelBody
          error={p.error}
          cancelReason={p.cancelReason}
          setCancelReason={p.setCancelReason}
        />
      ),
      footer: (
        <CancelFooter
          cancelling={p.cancelling}
          onKeep={p.onKeepSchedule}
          onConfirm={p.onConfirmCancel}
        />
      ),
    }
  }

  if (p.mode === 'edit') {
    const canSubmit = Boolean(
      p.editRoomId &&
      p.editEndTime &&
      Number.isFinite(p.editDuration) &&
      p.editDuration > 0,
    )
    return {
      title: p.t('sessionModal.titleEditSession'),
      body: (
        <SessionEditBody
          error={p.error}
          rooms={p.rooms}
          editRoomId={p.editRoomId}
          setEditRoomId={p.setEditRoomId}
          editStartTime={p.editStartTime}
          setEditStartTime={p.setEditStartTime}
          editDuration={p.editDuration}
          setEditDuration={p.setEditDuration}
          editEndTime={p.editEndTime}
          handleSaveEdit={p.handleSaveEdit}
        />
      ),
      footer: (
        <EditFooter
          saving={p.saving}
          canSubmit={canSubmit}
          onCancel={p.onCancelEdit}
        />
      ),
    }
  }

  return {
    title: (
      <span className="flex flex-wrap items-center gap-2">
        {p.session.memberName}
        <SessionStatusBadge status={p.session.status} />
      </span>
    ),
    body: <SessionViewBody session={p.session} error={p.error} />,
    footer: (
      <ViewFooter
        editable={p.editable}
        canStart={p.canStart}
        canComplete={p.canComplete}
        onStart={p.onStartSession}
        onComplete={p.onCompleteSession}
        onEdit={p.enterEdit}
        onCancel={p.onOpenCancel}
      />
    ),
  }
}

export function SessionDetailModal({ sessionId, onClose, onUpdate }: Readonly<Props>) {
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
  const [statusTarget, setStatusTarget] = useState<'in_progress' | 'completed' | null>(null)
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
    t,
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
