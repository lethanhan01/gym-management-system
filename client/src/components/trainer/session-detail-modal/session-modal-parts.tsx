import { LoaderCircle } from 'lucide-react'
import { Badge } from '@/components/ui/data-display'
import { Flex } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'
import type { ResolveModalPartsParams } from './session-detail.types'
import { SessionCancelBody } from './SessionCancelBody'
import { SessionEditBody } from './SessionEditBody'
import {
  CancelFooter,
  EditFooter,
  StatusConfirmFooter,
  ViewFooter,
} from './SessionModalFooters'
import { SessionStatusConfirmBody } from './SessionStatusConfirmBody'
import { SessionViewBody } from './SessionViewBody'

export function resolveModalParts(p: ResolveModalPartsParams) {
  if (p.fetchLoading || !p.session) {
    return {
      title: p.fetchLoading ? p.t('sessionModal.titleLoading') : (p.error ?? p.t('sessionModal.titleError')),
      body: p.fetchLoading ? (
        <Flex justify="center" className="py-10">
          <LoaderCircle size={26} className="animate-spin text-action-accent" aria-hidden="true" />
        </Flex>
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
      <Text as="span" className="flex flex-wrap items-center gap-2">
        {p.session.memberName}
        <Badge status={p.session.status} domain="session" />
      </Text>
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
