import type { ReactNode } from 'react'
import { UserRound } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { formatDate } from '@/utils/date'
import type { TrainerStudentSummary } from '@/types/member'
import { Button } from '@/components/ui/actions'
import { Badge, Card, Table, TableBody, TableCell, TableContainer, TableHead, TableHeader, TableRow } from '@/components/ui/data-display'
import { SearchToolbar } from '@/components/ui/forms'
import { Box, Flex, Grid, PageEmptyState, PageErrorState, PageSkeleton } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'
import { useRenewalMemberLookup } from './useRenewalMemberLookup'

export function RenewalMemberLookup({
  onSelect,
}: Readonly<{ onSelect: (m: TrainerStudentSummary) => void }>) {
  const { t } = useTranslation('staff')
  const {
    search,
    setSearch,
    statusFilter,
    page,
    setPage,
    members,
    totalPages,
    loading,
    error,
    load,
    applySearch,
    changeStatus,
  } = useRenewalMemberLookup()

  const STATUS_FILTERS: { value: string; label: string }[] = [
    { value: '', label: t('renewal.filterAll') },
    { value: 'active', label: t('renewal.filterActive') },
    { value: 'pending_verification', label: t('renewal.filterPendingVerification') },
    { value: 'locked', label: t('renewal.filterLocked') },
  ]

  let memberListContent: ReactNode
  if (loading) {
    memberListContent = <PageSkeleton rows={5} />
  } else if (error) {
    memberListContent = <PageErrorState message={error} onRetry={load} />
  } else if (members.length === 0) {
    memberListContent = (
      <PageEmptyState title={t('renewal.noMembers')} description={t('renewal.noMembersDesc')} />
    )
  } else {
    memberListContent = (
      <>
        <TableContainer className="hidden overflow-hidden rounded-2xl border border-line-accent-subtle md:block" bordered={false}>
          <Table className="w-full border-collapse text-left text-sm">
            <TableHeader className="bg-surface-sunken text-xs uppercase tracking-wider text-fg-dim">
              <TableRow>
                <TableHead className="px-5 py-4">{t('renewal.colMember')}</TableHead>
                <TableHead className="px-5 py-4">{t('renewal.colPackage')}</TableHead>
                <TableHead className="px-5 py-4">{t('renewal.colExpiry')}</TableHead>
                <TableHead className="px-5 py-4">{t('renewal.colSubStatus')}</TableHead>
                <TableHead className="px-5 py-4 text-right">{t('renewal.colActions')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {members.map((m) => (
                <TableRow key={m.memberId} className="border-t border-line-subtle bg-surface-card">
                  <TableCell className="px-5 py-4">
                    <p className="font-semibold text-fg-primary">{m.fullName}</p>
                    <p className="mt-0.5 text-xs text-fg-dim">
                      {m.memberCode} · {m.email}
                    </p>
                  </TableCell>
                  <TableCell className="px-5 py-4 text-fg-secondary">
                    {m.activeSubscription?.packageName ?? (
                      <Text as="span" className="text-fg-dim italic">{t('renewal.noPackage')}</Text>
                    )}
                  </TableCell>
                  <TableCell className="px-5 py-4 text-fg-secondary">
                    {m.activeSubscription?.endDate ? formatDate(m.activeSubscription.endDate) : '—'}
                  </TableCell>
                  <TableCell className="px-5 py-4 min-w-0">
                    {m.activeSubscription ? (
                      <Badge status={m.activeSubscription.status} domain="subscription" />
                    ) : (
                      <Badge tone="neutral">{t('renewal.noPackageBadge')}</Badge>
                    )}
                  </TableCell>
                  <TableCell className="px-5 py-4 text-right">
                    <Button type="button" variant="text-accent" onClick={() => onSelect(m)}>
                      {t('renewal.select')}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        <Grid gap={3} className="md:hidden">
          {members.map((m) => (
            <Card
              key={m.memberId}
              variant="interactive"
              className="w-full p-5 text-left"
              onClick={() => onSelect(m)}
            >
              <Flex align="start" justify="between" gap={3}>
                <Flex gap={3}>
                  <Flex align="center" justify="center" className="h-10 w-10 shrink-0 rounded-xl bg-primary/10 text-primary">
                    <UserRound size={19} />
                  </Flex>
                  <Box>
                    <p className="font-semibold text-fg-primary">{m.fullName}</p>
                    <p className="text-xs text-fg-dim">{m.memberCode}</p>
                  </Box>
                </Flex>
                <Badge status={m.activeSubscription?.status} domain="subscription" className="shrink-0" />
              </Flex>
              <p className="mt-2.5 text-sm text-fg-secondary">
                {m.activeSubscription?.packageName ?? t('renewal.noPackage')}
                {m.activeSubscription?.endDate && (
                  <Text as="span" className="ml-1.5 text-xs text-fg-dim">
                    · {t('renewal.expiryUntil', { date: formatDate(m.activeSubscription.endDate) })}
                  </Text>
                )}
              </p>
              <Flex justify="end" className="mt-3">
                <Text as="span" className="text-action-accent hover:underline text-sm font-medium">
                  {t('renewal.selectArrow')}
                </Text>
              </Flex>
            </Card>
          ))}
        </Grid>

        {totalPages > 1 && (
          <nav aria-label="Pagination" className="flex items-center justify-center gap-3">
            <Button type="button" variant="outline-white" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
              {t('renewal.prevPage')}
            </Button>
            <Text as="span" className="text-sm text-fg-secondary">
              {page}/{totalPages}
            </Text>
            <Button
              type="button"
              variant="outline-white"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              {t('renewal.nextPage')}
            </Button>
          </nav>
        )}
      </>
    )
  }

  return (
    <section className="space-y-4">
      <SearchToolbar
        value={search}
        onChange={setSearch}
        onSearch={applySearch}
        placeholder={t('renewal.searchPlaceholder')}
        filters={
          <Flex align="center" wrap="wrap" className="gap-1.5">
            {STATUS_FILTERS.map((f) => (
              <Button
                key={f.value}
                type="button"
                variant={statusFilter === f.value ? 'primary' : 'outline'}
                size="xs"
                onClick={() => changeStatus(f.value)}
              >
                {f.label}
              </Button>
            ))}
          </Flex>
        }
        actions={
          <Button type="button" variant="primary" className="h-11 px-4 text-sm" onClick={applySearch}>
            {t('renewal.search')}
          </Button>
        }
      />

      {memberListContent}
    </section>
  )
}
