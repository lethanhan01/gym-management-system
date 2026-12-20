import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { TrendingUp, UserRound } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useTrainerStudentsQuery } from '@/hooks/queries/useTrainerStudentsQuery'
import { getApiError } from '@/lib/api-error'
import { formatDate } from '@/utils/date'
import type { TrainerStudentSummary } from '@/types/member'
import { ButtonLink } from '@/components/ui/actions'
import { Card, type ColumnDef, ResponsiveTable, StatusBadge } from '@/components/ui/data-display'
import { FilterDropdown, SearchToolbar, Select } from '@/components/ui/forms'
import { Box, Flex, Page, PageHeader } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'

export default function StudentsListPage() {
  const { t } = useTranslation('trainer')
  const [searchParams, setSearchParams] = useSearchParams()
  const page = Number(searchParams.get('page') ?? 1)
  const status = searchParams.get('status') ?? ''
  const [search, setSearch] = useState(searchParams.get('search') ?? '')
  const [filterOpen, setFilterOpen] = useState(false)
  const [draftStatus, setDraftStatus] = useState<string>('')

  const {
    data: studentsResponse,
    isLoading: loading,
    error: queryError,
    refetch: reload,
  } = useTrainerStudentsQuery({
    page,
    pageSize: 12,
    search: searchParams.get('search') ?? undefined,
    status: status || undefined,
  })
  const data = studentsResponse?.data ?? []
  const total = studentsResponse?.total ?? 0
  const totalPages = studentsResponse?.totalPages ?? 1
  const error = queryError ? getApiError(queryError, 'Không thể tải danh sách học viên.') : null

  function handleSearchChange(searchVal: string) {
    setSearch(searchVal)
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

  const columns: ColumnDef<TrainerStudentSummary>[] = [
    {
      key: 'student',
      header: t('students.list.colStudent'),
      render: (student) => (
        <Box>
          <p className="font-semibold text-fg-primary">{student.fullName}</p>
          <p className="mt-1 text-xs text-fg-dim">{student.memberCode}</p>
        </Box>
      ),
    },
    {
      key: 'package',
      header: t('students.list.colPackage'),
      render: (student) => (
        <Text as="span" className="text-fg-secondary">
          {student.activeSubscription?.packageName ?? t('students.list.noPackage')}
        </Text>
      ),
    },
    {
      key: 'expiry',
      header: t('students.list.colExpiry'),
      render: (student) => (
        <Text as="span" className="text-fg-secondary">
          {formatDate(student.activeSubscription?.endDate)}
        </Text>
      ),
    },
    {
      key: 'status',
      header: t('students.list.colStatus'),
      render: (student) => (
        <StatusBadge status={student.activeSubscription?.status ?? 'inactive'} />
      ),
    },
    {
      key: 'actions',
      header: t('students.list.colAction'),
      align: 'right',
      render: (student) => (
        <Flex justify="end" gap={3}>
          <ButtonLink
            variant="link"
            tone="accent"
            size="sm"
            to={`/trainer/students/${student.memberId}`}
          >
            {t('students.list.actionDetail')}
          </ButtonLink>
          <ButtonLink
            variant="link"
            size="sm"
            to={`/trainer/students/${student.memberId}/progress`}
          >
            {t('students.list.actionProgress')}
          </ButtonLink>
        </Flex>
      ),
    },
  ]

  return (
    <Page>
      <PageHeader
        eyebrow={t('students.list.eyebrow')}
        title={t('students.list.title')}
        description={t('students.list.description', { total })}
      />

      <SearchToolbar
        value={search}
        onChange={handleSearchChange}
        placeholder={t('students.list.searchPlaceholder')}
        layout="row"
        filters={
          <FilterDropdown
            open={filterOpen}
            onOpenChange={(open) => {
              if (open) {
                setDraftStatus(status)
                setFilterOpen(true)
              } else {
                setFilterOpen(false)
              }
            }}
            activeCount={status ? 1 : 0}
            onApply={() => {
              updateParam('status', draftStatus)
              setFilterOpen(false)
            }}
            title={t('students.list.filterTitle', 'Bộ lọc')}
          >
            <Box>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-fg-secondary">
                {t('students.list.colStatus')}
              </p>
              <Select
                id="trainer-students-status-filter"
                ariaLabel={t('students.list.colStatus')}
                value={draftStatus}
                onValueChange={setDraftStatus}
                options={[
                  { value: '', label: t('students.list.allStatuses') },
                  { value: 'active', label: t('students.list.statusActive') },
                  { value: 'pending_verification', label: t('students.list.statusPending') },
                  { value: 'locked', label: t('students.list.statusLocked') },
                ]}
              />
            </Box>
          </FilterDropdown>
        }
      />

      <ResponsiveTable
        columns={columns}
        data={data}
        keyExtractor={(item) => item.memberId}
        loading={loading}
        error={error}
        onRetry={reload}
        emptyTitle={t('students.list.notFound')}
        emptyDescription={t('students.list.notFoundDesc')}
        renderMobileCard={(student) => (
          <Card variant="compact">
            <Flex align="start" justify="between" gap={3}>
              <Flex gap={3}>
                <Flex
                  align="center"
                  justify="center"
                  className="h-10 w-10 shrink-0 rounded-xl bg-action-accent-soft text-action-accent"
                >
                  <UserRound size={19} />
                </Flex>
                <Box>
                  <p className="font-semibold text-fg-primary">{student.fullName}</p>
                  <p className="text-xs text-fg-dim">{student.memberCode}</p>
                </Box>
              </Flex>
              <StatusBadge status={student.activeSubscription?.status ?? 'inactive'} />
            </Flex>
            <p className="mt-4 text-sm text-fg-secondary">
              {student.activeSubscription?.packageName ?? t('students.list.noPackageActive')}
            </p>
            <Flex gap={3} className="mt-4">
              <ButtonLink
                variant="outline"
                className="flex-1"
                to={`/trainer/students/${student.memberId}`}
              >
                {t('students.list.actionDetail')}
              </ButtonLink>
              <ButtonLink
                variant="primary"
                className="flex-1"
                to={`/trainer/students/${student.memberId}/progress`}
              >
                <TrendingUp size={15} /> {t('students.list.progressLink')}
              </ButtonLink>
            </Flex>
          </Card>
        )}
        pagination={
          totalPages > 1
            ? {
                page,
                totalPages,
                onPageChange: (p) => updateParam('page', String(p)),
                totalItems: total,
                pageSize: 12,
                showItemCount: true,
              }
            : undefined
        }
      />
    </Page>
  )
}
