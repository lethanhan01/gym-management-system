import type { FormEvent } from 'react'
import type { GymRoom } from '@/services/facility.service'
import type { TrainingSessionDetail } from '@/services/training-session.service'

export type ModalMode = 'view' | 'edit' | 'cancel' | 'status-confirm'
export type SessionStatusTarget = 'in_progress' | 'completed' | null

export interface SessionDetailModalProps {
  sessionId: string | null
  onClose: () => void
  onUpdate?: () => void
}

export interface SessionViewBodyProps {
  session: TrainingSessionDetail
  error: string | null
}

export interface SessionEditBodyProps {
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

export interface SessionCancelBodyProps {
  error: string | null
  cancelReason: string
  setCancelReason: (reason: string) => void
}

export interface SessionStatusConfirmBodyProps {
  memberName: string
  statusTarget: SessionStatusTarget
}

export interface StatusConfirmFooterProps {
  updatingStatus: boolean
  statusTarget: SessionStatusTarget
  onDiscard: () => void
  onConfirm: () => void
}

export interface CancelFooterProps {
  cancelling: boolean
  onKeep: () => void
  onConfirm: () => void
}

export interface EditFooterProps {
  saving: boolean
  canSubmit: boolean
  onCancel: () => void
}

export interface ViewFooterProps {
  editable: boolean
  canStart: boolean
  canComplete: boolean
  onStart: () => void
  onComplete: () => void
  onEdit: () => void
  onCancel: () => void
}

export interface ResolveModalPartsParams {
  t: (key: string, options?: unknown) => string
  mode: ModalMode
  session: TrainingSessionDetail | null
  fetchLoading: boolean
  error: string | null
  statusTarget: SessionStatusTarget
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
