import { FormEvent, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useSearchParams } from 'react-router-dom'
import { AlertTriangle, Eye, Wrench } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { getApiError } from '@/lib/api-error'
import { queryKeys } from '@/lib/query-keys'
import { formatDate } from '@/utils/date'
import { facilityService } from '@/services/facility.service'
import type { Equipment, MaintenanceLog } from '@/types/facility'
import { Button } from '@/components/ui/actions'
import { Card, type ColumnDef, ResponsiveTable, StatusBadge } from '@/components/ui/data-display'
import { Form, FormField, SearchToolbar, Select, Textarea } from '@/components/ui/forms'
import { Page, PageHeader } from '@/components/ui/layout'
import { Modal } from '@/components/ui/overlay'
import { toast } from '@/lib/toast'
import { cn } from '@/utils/cn'

export default function EquipmentPage() {
  const { t } = useTranslation('staff')
  const { t: tCommon } = useTranslation('common')

  const STATUS_OPTIONS = [
    { value: '', label: t('equipment.statusAll') },
    { value: 'active', label: t('equipment.statusActive') },
    { value: 'repairing', label: t('equipment.statusRepairing') },
    { value: 'broken', label: t('equipment.statusBroken') },
    { value: 'retired', label: t('equipment.statusRetired') },
  ]

  function equipmentStatusLabel(status: string) {
    return STATUS_OPTIONS.find((o) => o.value === status)?.label ?? status
  }

  const [searchParams, setSearchParams] = useSearchParams()
  const statusFilter = searchParams.get('status') ?? ''
  const roomId = searchParams.get('roomId') ?? ''
  const page = Number(searchParams.get('page') ?? 1)

  const queryClient = useQueryClient()
  const search = searchParams.get('search') ?? undefined
  const equipmentParams = {
    status: statusFilter || undefined,
    roomId: roomId || undefined,
    search,
    page,
    pageSize: 15,
  }

  const roomsQuery = useQuery({
    queryKey: queryKeys.facilities.list(),
    queryFn: () => facilityService.listRooms(),
  })

  const equipmentQuery = useQuery({
    queryKey: queryKeys.equipment.list(equipmentParams),
    queryFn: () => facilityService.listEquipment(equipmentParams),
  })

  const rooms = roomsQuery.data ?? []
  const data = equipmentQuery.data?.data ?? []
  const total = equipmentQuery.data?.total ?? 0
  const totalPages = equipmentQuery.data?.totalPages ?? 1
  const loading = equipmentQuery.isLoading
  const error = equipmentQuery.error ? getApiError(equipmentQuery.error, t('equipment.loadFailed')) : null

  const [selected, setSelected] = useState<Equipment | null>(null)
  const [logs, setLogs] = useState<MaintenanceLog[]>([])
  const [logsLoading, setLogsLoading] = useState(false)
  const [updatingLogId, setUpdatingLogId] = useState<string | null>(null)
  const [reportOpen, setReportOpen] = useState(false)
  const [reportDesc, setReportDesc] = useState('')
  const [reporting, setReporting] = useState(false)

  const load = () => {
    void queryClient.invalidateQueries({ queryKey: queryKeys.equipment.all })
  }

  async function openDetail(eq: Equipment) {
    setSelected(eq)
    setLogsLoading(true)
    try {
      const logsData = await facilityService.listMaintenanceLogs({ equipmentId: eq.equipmentId })
      setLogs(logsData)
    } catch {
      setLogs([])
    } finally {
      setLogsLoading(false)
    }
  }

  function closeDetail() {
    setSelected(null)
    setLogs([])
  }

  function openReport() {
    setReportDesc('')
    setReportOpen(true)
  }

  function closeReport() {
    setReportOpen(false)
  }

  async function refreshDetail(equipmentId: string) {
    const [logsData, eq] = await Promise.all([
      facilityService.listMaintenanceLogs({ equipmentId }),
      facilityService.getEquipment({ equipmentId }),
    ])
    setLogs(logsData)
    setSelected(eq)
    load()
  }

  async function handleReport(event: FormEvent) {
    event.preventDefault()
    if (!selected || !reportDesc.trim()) return
    setReporting(true)
    try {
      await facilityService.createMaintenanceLog(selected.equipmentId, {
        description: reportDesc.trim(),
      })
      toast.success(t('equipment.reportSuccess', { defaultValue: 'Báo cáo sự cố thành công' }))
      closeReport()
      await refreshDetail(selected.equipmentId)
    } catch (err) {
      toast.error(getApiError(err, t('equipment.reportFailed')), {
        action: { label: t('common.retry', { defaultValue: 'Thử lại' }), onClick: () => handleReport(event) },
      })
    } finally {
      setReporting(false)
    }
  }

  const [updatingStatus, setUpdatingStatus] = useState(false)

  async function handleStartRepair() {
    if (!selected) return
    const log = logs.find((l) => l.status === 'reported')
    if (!log) return
    setUpdatingLogId(log.maintenanceId)
    try {
      await facilityService.resolveMaintenanceLog(log.maintenanceId, { status: 'repairing' })
      toast.success(t('equipment.repairStarted', { defaultValue: 'Đã bắt đầu sửa chữa' }))
      await refreshDetail(selected.equipmentId)
    } catch (err) {
      toast.error(getApiError(err, t('equipment.actionFailed', { defaultValue: 'Thao tác thất bại' })))
    } finally {
      setUpdatingLogId(null)
    }
  }

  async function handleFinishRepair() {
    if (!selected) return
    const log = logs.find((l) => l.status === 'repairing')
    if (!log) return
    setUpdatingLogId(log.maintenanceId)
    try {
      await facilityService.resolveMaintenanceLog(log.maintenanceId, { status: 'resolved' })
      toast.success(t('equipment.repairFinished', { defaultValue: 'Đã hoàn tất sửa chữa' }))
      await refreshDetail(selected.equipmentId)
    } catch (err) {
      toast.error(getApiError(err, t('equipment.actionFailed', { defaultValue: 'Thao tác thất bại' })))
    } finally {
      setUpdatingLogId(null)
    }
  }

  async function handleRetireFromRepairing() {
    if (!selected) return
    const log = logs.find((l) => l.status === 'repairing')
    if (!log) return
    setUpdatingStatus(true)
    try {
      await facilityService.resolveMaintenanceLog(log.maintenanceId, { status: 'failed' })
      toast.success(t('equipment.retireSuccess', { defaultValue: 'Đã thanh lý thiết bị' }))
      await refreshDetail(selected.equipmentId)
    } catch (err) {
      toast.error(getApiError(err, t('equipment.actionFailed', { defaultValue: 'Thao tác thất bại' })))
    } finally {
      setUpdatingStatus(false)
    }
  }

  function handleSearchChange(searchVal: string) {
    const next = new URLSearchParams(searchParams)
    searchVal ? next.set('search', searchVal) : next.delete('search')
    next.set('page', '1')
    setSearchParams(next)
  }

  function updateParam(key: string, value: string) {
    const next = new URLSearchParams(searchParams)
    value ? next.set(key, value) : next.delete(key)
    if (key !== 'page') next.set('page', '1')
    setSearchParams(next)
  }

  const columns: ColumnDef<Equipment>[] = [
    {
      key: 'device',
      header: t('equipment.colDevice'),
      render: (eq) => (
        <div>
          <div className="font-semibold text-fg-primary">{eq.name}</div>
          <div className="text-xs text-fg-dim">{eq.equipmentCode}</div>
        </div>
      ),
    },
    {
      key: 'room',
      header: t('equipment.colRoom'),
      render: (eq) => (
        <span className="text-fg-secondary">
          {eq.roomName ?? t('equipment.notAssignedRoom')}
        </span>
      ),
    },
    {
      key: 'warranty',
      header: t('equipment.colWarranty'),
      render: (eq) => (
        <span className="text-fg-secondary">
          {formatDate(eq.warrantyUntil)}
        </span>
      ),
    },
    {
      key: 'status',
      header: t('equipment.colStatus'),
      render: (eq) => (
        <StatusBadge status={eq.status} label={equipmentStatusLabel(eq.status)} />
      ),
    },
    {
      key: 'actions',
      header: t('equipment.colActions'),
      align: 'right',
      render: (eq) => (
        <Button
          variant="icon"
          size="compact"
          onClick={() => openDetail(eq)}
          aria-label={tCommon('button.viewDetail')}
        >
          <Eye size={15} />
        </Button>
      ),
    },
  ]

  return (
    <Page>
      <PageHeader
        eyebrow={t('equipment.eyebrow')}
        title={t('equipment.title')}
        description={t('equipment.descriptionWithTotal', { total })}
      />

      <SearchToolbar
        value={searchParams.get('search') ?? ''}
        onChange={handleSearchChange}
        placeholder={t('equipment.searchPlaceholder')}
        filters={
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <Select
              id="staff-equipment-filter-status"
              className="w-full sm:w-[180px]"
              value={statusFilter}
              onValueChange={(value) => updateParam('status', value)}
              ariaLabel={t('equipment.filterByStatus')}
              options={STATUS_OPTIONS}
            />
            <Select
              id="staff-equipment-filter-room"
              className="w-full sm:w-[180px]"
              value={roomId}
              onValueChange={(value) => updateParam('roomId', value)}
              ariaLabel={t('equipment.filterByRoom')}
              options={[
                { value: '', label: t('equipment.allRooms') },
                ...rooms.map((r) => ({ value: r.roomId, label: r.name })),
              ]}
            />
          </div>
        }
      />

      <ResponsiveTable
        columns={columns}
        data={data}
        keyExtractor={(item) => item.equipmentId}
        loading={loading}
        error={error}
        onRetry={load}
        emptyTitle={t('equipment.noEquipment')}
        emptyDescription={t('equipment.noEquipmentDesc')}
        renderMobileCard={(eq) => (
          <Card
            variant="interactive"
            onClick={() => openDetail(eq)}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex gap-3">
                <div
                  className={cn(
                    'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
                    eq.status === 'broken'
                      ? 'bg-status-danger-bg text-status-danger-fg'
                      : 'bg-primary/10 text-primary'
                  )}
                >
                  <Wrench size={19} />
                </div>
                <div>
                  <div className="font-semibold text-fg-primary">{eq.name}</div>
                  <div className="text-xs text-fg-dim">{eq.equipmentCode}</div>
                </div>
              </div>
              <StatusBadge status={eq.status} label={equipmentStatusLabel(eq.status)} />
            </div>
            <div className="mt-2 text-sm text-fg-secondary">
              {eq.roomName ?? t('equipment.notAssignedRoom')}
            </div>
          </Card>
        )}
        pagination={
          totalPages > 1
            ? {
                page,
                totalPages,
                onPageChange: (p) => updateParam('page', String(p)),
                totalItems: total,
                pageSize: 15,
                showItemCount: true,
              }
            : undefined
        }
      />

      {/* Modal chi tiết thiết bị */}
      <Modal
        open={!!selected}
        title={selected?.name ?? t('equipment.detailTitle')}
        onClose={closeDetail}
        footer={
          selected ? (
            <>
              <Button variant="outline-white" onClick={closeDetail}>
                {t('equipment.close')}
              </Button>

              {selected.status === 'active' && (
                <Button variant="danger" onClick={openReport}>
                  <AlertTriangle size={15} /> {t('equipment.reportIncident')}
                </Button>
              )}

              {selected.status === 'broken' && (
                <Button
                  variant="outline-white"
                  disabled={!!updatingLogId || logsLoading}
                  onClick={handleStartRepair}
                >
                  {updatingLogId ? t('equipment.processing') : t('equipment.startRepair')}
                </Button>
              )}

              {selected.status === 'repairing' && (
                <>
                  <Button
                    variant="outline-white"
                    disabled={updatingStatus || logsLoading}
                    onClick={handleRetireFromRepairing}
                  >
                    {updatingStatus ? t('equipment.processing') : t('equipment.retire')}
                  </Button>
                  <Button
                    variant="primary"
                    disabled={!!updatingLogId || logsLoading}
                    onClick={handleFinishRepair}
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
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-3 text-sm">
              <InfoPair label={t('equipment.deviceCode')} value={selected.equipmentCode} />
              <InfoPair label={t('equipment.room')} value={selected.roomName ?? t('equipment.notAssigned')} />
              <InfoPair label={t('equipment.importDate')} value={formatDate(selected.importDate)} />
              <InfoPair label={t('equipment.warrantyUntil')} value={formatDate(selected.warrantyUntil)} />
              <div className="col-span-2 flex items-center justify-between rounded-xl border border-line-subtle bg-surface-sunken p-3">
                <span className="text-fg-dim">{t('equipment.colStatus')}</span>
                <StatusBadge status={selected.status} label={equipmentStatusLabel(selected.status)} />
              </div>
            </div>

            <div>
              <h3 className="mb-3 text-sm font-bold text-fg-primary">{t('equipment.maintenanceHistory')}</h3>
              {logsLoading ? (
                <div className="h-16 animate-pulse rounded-xl bg-surface-sunken" />
              ) : logs.length === 0 ? (
                <p className="text-sm text-fg-dim">{t('equipment.noMaintenance')}</p>
              ) : (
                <div className="space-y-2">
                  {logs.map((log) => (
                    <div
                      key={log.maintenanceId}
                      className="rounded-xl border border-line-subtle bg-surface-sunken p-3 text-sm"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="font-medium text-fg-primary">{log.description}</div>
                        <StatusBadge status={log.status} />
                      </div>
                      <div className="mt-1 text-xs text-fg-dim">
                        {formatDate(log.reportedAt)} · {log.reportedByStaff?.fullName ?? t('equipment.unknownStaff')}
                        {log.resolvedAt && ` · ${t('equipment.resolvedAt', { date: formatDate(log.resolvedAt) })}`}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Modal báo cáo sự cố */}
      <Modal
        open={reportOpen}
        title={t('equipment.reportTitle', { name: selected?.name ?? '' })}
        onClose={closeReport}
        footer={
          <>
            <Button variant="outline-white" onClick={closeReport}>
              {t('equipment.cancel')}
            </Button>
            <Button
              variant="primary"
              type="submit"
              form="report-form"
              loading={reporting}
              disabled={!reportDesc.trim()}
            >
              {t('equipment.sendReport')}
            </Button>
          </>
        }
      >
        <Form id="report-form" className="space-y-4" onSubmit={handleReport}>
          <FormField label={t('equipment.incidentDesc')} htmlFor="equipment-incident-desc" required>
            <Textarea
              id="equipment-incident-desc"
              rows={4}
              value={reportDesc}
              onChange={(event) => setReportDesc(event.target.value)}
              placeholder={t('equipment.incidentPlaceholder')}
              required
            />
          </FormField>
        </Form>
      </Modal>
    </Page>
  )
}

function InfoPair({ label, value }: Readonly<{ label: string; value: string }>) {
  return (
    <div className="rounded-xl border border-line-subtle bg-surface-sunken p-3">
      <div className="text-xs text-fg-dim">{label}</div>
      <div className="mt-1 text-sm font-medium text-fg-primary">{value}</div>
    </div>
  )
}
