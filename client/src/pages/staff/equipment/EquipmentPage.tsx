import { Eye, Wrench } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { formatDate } from '@/utils/date'
import type { Equipment } from '@/types/facility'
import { Button } from '@/components/ui/actions'
import { Card, type ColumnDef, ResponsiveTable, StatusBadge } from '@/components/ui/data-display'
import { Box, Flex, Page, PageHeader } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'
import { cn } from '@/utils/cn'
import { EquipmentDetailModal } from './EquipmentDetailModal'
import { EquipmentFiltersBar } from './EquipmentFiltersBar'
import { ReportBrokenModal } from './ReportBrokenModal'
import { useStaffEquipment } from './useStaffEquipment'

export default function EquipmentPage() {
  const { t } = useTranslation('staff')
  const { t: tCommon } = useTranslation('common')
  const {
    statusFilter,
    roomId,
    page,
    searchValue,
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
  } = useStaffEquipment()

  const columns: ColumnDef<Equipment>[] = [
    {
      key: 'device',
      header: t('equipment.colDevice'),
      render: (eq) => (
        <Box>
          <p className="font-semibold text-fg-primary">{eq.name}</p>
          <p className="text-xs text-fg-dim">{eq.equipmentCode}</p>
        </Box>
      ),
    },
    {
      key: 'room',
      header: t('equipment.colRoom'),
      render: (eq) => (
        <Text tone="muted">
          {eq.roomName ?? t('equipment.notAssignedRoom')}
        </Text>
      ),
    },
    {
      key: 'warranty',
      header: t('equipment.colWarranty'),
      render: (eq) => (
        <Text tone="muted">{formatDate(eq.warrantyUntil)}</Text>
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

      <EquipmentFiltersBar
        searchValue={searchValue}
        statusFilter={statusFilter}
        roomId={roomId}
        statusOptions={statusOptions}
        rooms={rooms}
        onSearchChange={handleSearchChange}
        onUpdateParam={updateParam}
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
          <Card variant="interactive" onClick={() => openDetail(eq)}>
            <Flex align="start" justify="between" gap={3}>
              <Flex gap={3}>
                <Flex
                  align="center"
                  justify="center"
                  className={cn(
                    'h-10 w-10 shrink-0 rounded-xl',
                    eq.status === 'broken'
                      ? 'bg-status-danger-bg text-status-danger-fg'
                      : 'bg-primary/10 text-primary'
                  )}
                >
                  <Wrench size={19} />
                </Flex>
                <Box>
                  <p className="font-semibold text-fg-primary">{eq.name}</p>
                  <p className="text-xs text-fg-dim">{eq.equipmentCode}</p>
                </Box>
              </Flex>
              <StatusBadge status={eq.status} label={equipmentStatusLabel(eq.status)} />
            </Flex>
            <p className="mt-2 text-sm text-fg-secondary">
              {eq.roomName ?? t('equipment.notAssignedRoom')}
            </p>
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

      <EquipmentDetailModal
        selected={selected}
        logs={logs}
        logsLoading={logsLoading}
        updatingLogId={updatingLogId}
        updatingStatus={updatingStatus}
        equipmentStatusLabel={equipmentStatusLabel}
        onClose={closeDetail}
        onOpenReport={openReport}
        onStartRepair={handleStartRepair}
        onFinishRepair={handleFinishRepair}
        onRetireFromRepairing={handleRetireFromRepairing}
      />

      <ReportBrokenModal
        open={reportOpen}
        equipmentName={selected?.name ?? ''}
        description={reportDesc}
        reporting={reporting}
        onDescriptionChange={setReportDesc}
        onClose={closeReport}
        onSubmit={handleReport}
      />
    </Page>
  )
}
