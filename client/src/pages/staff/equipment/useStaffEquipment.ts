import { type FormEvent, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { getApiError } from '@/lib/api-error'
import { queryKeys } from '@/lib/query-keys'
import { toast } from '@/lib/toast'
import { facilityService } from '@/services/facility.service'
import type { Equipment, MaintenanceLog } from '@/types/facility'

export function useStaffEquipment() {
  const { t } = useTranslation('staff')
  const [searchParams, setSearchParams] = useSearchParams()
  const statusFilter = searchParams.get('status') ?? ''
  const roomId = searchParams.get('roomId') ?? ''
  const page = Number(searchParams.get('page') ?? 1)
  const search = searchParams.get('search') ?? undefined

  const queryClient = useQueryClient()

  const statusOptions = [
    { value: '', label: t('equipment.statusAll') },
    { value: 'active', label: t('equipment.statusActive') },
    { value: 'repairing', label: t('equipment.statusRepairing') },
    { value: 'broken', label: t('equipment.statusBroken') },
    { value: 'retired', label: t('equipment.statusRetired') },
  ]

  function equipmentStatusLabel(status: string) {
    return statusOptions.find((o) => o.value === status)?.label ?? status
  }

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
  const error = equipmentQuery.error
    ? getApiError(equipmentQuery.error, t('equipment.loadFailed'))
    : null

  const [selected, setSelected] = useState<Equipment | null>(null)
  const [logs, setLogs] = useState<MaintenanceLog[]>([])
  const [logsLoading, setLogsLoading] = useState(false)
  const [updatingLogId, setUpdatingLogId] = useState<string | null>(null)
  const [updatingStatus, setUpdatingStatus] = useState(false)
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
        action: {
          label: t('common.retry', { defaultValue: 'Thử lại' }),
          onClick: () => handleReport(event),
        },
      })
    } finally {
      setReporting(false)
    }
  }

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
      toast.error(
        getApiError(err, t('equipment.actionFailed', { defaultValue: 'Thao tác thất bại' }))
      )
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
      toast.error(
        getApiError(err, t('equipment.actionFailed', { defaultValue: 'Thao tác thất bại' }))
      )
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
      toast.error(
        getApiError(err, t('equipment.actionFailed', { defaultValue: 'Thao tác thất bại' }))
      )
    } finally {
      setUpdatingStatus(false)
    }
  }

  function handleSearchChange(searchVal: string) {
    const next = new URLSearchParams(searchParams)
    if (searchVal) next.set('search', searchVal)
    else next.delete('search')
    next.set('page', '1')
    setSearchParams(next)
  }

  function updateParam(key: string, value: string) {
    const next = new URLSearchParams(searchParams)
    if (value) next.set(key, value)
    else next.delete(key)
    if (key !== 'page') next.set('page', '1')
    setSearchParams(next)
  }

  return {
    statusFilter,
    roomId,
    page,
    searchValue: searchParams.get('search') ?? '',
    statusOptions,
    equipmentStatusLabel,
    rooms,
    data,
    total,
    totalPages,
    loading,
    error,
    selected,
    logs,
    logsLoading,
    updatingLogId,
    updatingStatus,
    reportOpen,
    reportDesc,
    setReportDesc,
    reporting,
    load,
    openDetail,
    closeDetail,
    openReport,
    closeReport,
    handleReport,
    handleStartRepair,
    handleFinishRepair,
    handleRetireFromRepairing,
    handleSearchChange,
    updateParam,
  }
}
