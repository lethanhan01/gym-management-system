import { AlertTriangle } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { formatDate } from '@/utils/date'
import type { Equipment, MaintenanceLog } from '@/types/facility'
import { Button } from '@/components/ui/actions'
import { StatusBadge } from '@/components/ui/data-display'
import { Box, Flex } from '@/components/ui/layout'
import { Modal } from '@/components/ui/overlay'

function InfoPair({ label, value }: Readonly<{ label: string; value: string }>) {
  return (
    <Box className="rounded-xl border border-line-subtle bg-surface-sunken p-3">
      <dt className="text-xs text-fg-dim">{label}</dt>
      <dd className="mt-1 text-sm font-medium text-fg-primary">{value}</dd>
    </Box>
  )
}

interface EquipmentDetailModalProps {
  selected: Equipment | null
  logs: MaintenanceLog[]
  logsLoading: boolean
  updatingLogId: string | null
  updatingStatus: boolean
  equipmentStatusLabel: (status: string) => string
  onClose: () => void
  onOpenReport: () => void
  onStartRepair: () => void
  onFinishRepair: () => void
  onRetireFromRepairing: () => void
}

export function EquipmentDetailModal({
  selected,
  logs,
  logsLoading,
  updatingLogId,
  updatingStatus,
  equipmentStatusLabel,
  onClose,
  onOpenReport,
  onStartRepair,
  onFinishRepair,
  onRetireFromRepairing,
}: Readonly<EquipmentDetailModalProps>) {
  const { t } = useTranslation('staff')

  return (
    <Modal
      open={!!selected}
      title={selected?.name ?? t('equipment.detailTitle')}
      onClose={onClose}
      footer={
        selected ? (
          <>
            <Button variant="outline-white" onClick={onClose}>
              {t('equipment.close')}
            </Button>

            {selected.status === 'active' && (
              <Button variant="danger" onClick={onOpenReport}>
                <AlertTriangle size={15} /> {t('equipment.reportIncident')}
              </Button>
            )}

            {selected.status === 'broken' && (
              <Button
                variant="outline-white"
                disabled={!!updatingLogId || logsLoading}
                onClick={onStartRepair}
              >
                {updatingLogId ? t('equipment.processing') : t('equipment.startRepair')}
              </Button>
            )}

            {selected.status === 'repairing' && (
              <>
                <Button
                  variant="outline-white"
                  disabled={updatingStatus || logsLoading}
                  onClick={onRetireFromRepairing}
                >
                  {updatingStatus ? t('equipment.processing') : t('equipment.retire')}
                </Button>
                <Button
                  variant="primary"
                  disabled={!!updatingLogId || logsLoading}
                  onClick={onFinishRepair}
                >
                  {updatingLogId ? t('equipment.processing') : t('equipment.finishRepair')}
                </Button>
              </>
            )}
          </>
        ) : null
      }
    >
      {selected && (
        <Box className="space-y-5">
          <dl className="grid grid-cols-2 gap-3 text-sm">
            <InfoPair label={t('equipment.deviceCode')} value={selected.equipmentCode} />
            <InfoPair
              label={t('equipment.room')}
              value={selected.roomName ?? t('equipment.notAssigned')}
            />
            <InfoPair label={t('equipment.importDate')} value={formatDate(selected.importDate)} />
            <InfoPair
              label={t('equipment.warrantyUntil')}
              value={formatDate(selected.warrantyUntil)}
            />
            <Flex
              align="center"
              justify="between"
              className="col-span-2 rounded-xl border border-line-subtle bg-surface-sunken p-3"
            >
              <dt className="text-fg-dim">{t('equipment.colStatus')}</dt>
              <dd>
                <StatusBadge status={selected.status} label={equipmentStatusLabel(selected.status)} />
              </dd>
            </Flex>
          </dl>

          <section>
            <h3 className="mb-3 text-sm font-bold text-fg-primary">
              {t('equipment.maintenanceHistory')}
            </h3>
            {logsLoading ? (
              <Box className="h-16 animate-pulse rounded-xl bg-surface-sunken" />
            ) : logs.length === 0 ? (
              <p className="text-sm text-fg-dim">{t('equipment.noMaintenance')}</p>
            ) : (
              <ul className="space-y-2">
                {logs.map((log) => (
                  <li
                    key={log.maintenanceId}
                    className="rounded-xl border border-line-subtle bg-surface-sunken p-3 text-sm"
                  >
                    <Flex align="start" justify="between" gap={3}>
                      <p className="font-medium text-fg-primary">{log.description}</p>
                      <StatusBadge status={log.status} />
                    </Flex>
                    <p className="mt-1 text-xs text-fg-dim">
                      {formatDate(log.reportedAt)} ·{' '}
                      {log.reportedByStaff?.fullName ?? t('equipment.unknownStaff')}
                      {log.resolvedAt &&
                        ` · ${t('equipment.resolvedAt', { date: formatDate(log.resolvedAt) })}`}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </Box>
      )}
    </Modal>
  )
}
