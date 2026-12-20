import { useTranslation } from 'react-i18next'
import { Copy, Edit3, Power, Trash2 } from 'lucide-react'
import type { Promotion } from '@/types/promotion'
import { formatVnd } from '@/utils/currency'
import { formatDate } from '@/utils/date'
import { Button } from '@/components/ui/actions'
import {
  Badge,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/data-display'
import { Box, Flex, PageEmptyState, PageErrorState, PageSkeleton } from '@/components/ui/layout'
import { Pagination } from '@/components/ui/navigation'
import { Text } from '@/components/ui/typography'

interface PromotionsTableProps {
  readonly promotions: Promotion[]
  readonly loading: boolean
  readonly error: string | null
  readonly page: number
  readonly totalPages: number
  readonly togglingId: string | null
  readonly onRetry: () => void
  readonly onPageChange: (page: number) => void
  readonly onCopyCode: (code: string) => void
  readonly onToggleStatus: (promo: Promotion) => void
  readonly onEdit: (promo: Promotion) => void
  readonly onDelete: (promo: Promotion) => void
}

export function PromotionsTable({
  promotions,
  loading,
  error,
  page,
  totalPages,
  togglingId,
  onRetry,
  onPageChange,
  onCopyCode,
  onToggleStatus,
  onEdit,
  onDelete,
}: PromotionsTableProps) {
  const { t } = useTranslation('common')

  if (loading) return <PageSkeleton rows={5} />
  if (error) return <PageErrorState message={error} onRetry={onRetry} />
  if (promotions.length === 0) {
    return (
      <PageEmptyState
        title={t('promotions.emptyTitle')}
        description={t('promotions.emptyDescription')}
      />
    )
  }

  function formatDiscount(p: Promotion): string {
    if (p.discountType === 'percent') return `-${Number(p.discountValue)}%`
    return `-${formatVnd(Number(p.discountValue))}`
  }

  function formatPeriod(p: Promotion): string {
    if (!p.startsAt && !p.endsAt) return t('promotions.noExpiry')
    const start = p.startsAt ? formatDate(p.startsAt) : '—'
    const end = p.endsAt ? formatDate(p.endsAt) : t('promotions.noExpiry')
    return `${start} → ${end}`
  }

  return (
    <Box className="space-y-4">
      <TableContainer className="overflow-x-auto rounded-2xl border border-line-subtle bg-surface-card">
        <Table className="w-full min-w-200 border-collapse text-sm">
          <TableHeader>
            <TableRow className="border-b border-line-subtle">
              <TableHead className="p-3.5 text-left text-xs font-semibold text-fg-muted">
                {t('promotions.table.nameCode')}
              </TableHead>
              <TableHead className="p-3.5 text-left text-xs font-semibold text-fg-muted">
                {t('promotions.table.type')}
              </TableHead>
              <TableHead className="p-3.5 text-left text-xs font-semibold text-fg-muted">
                {t('promotions.table.discount')}
              </TableHead>
              <TableHead className="p-3.5 text-left text-xs font-semibold text-fg-muted">
                {t('promotions.table.period')}
              </TableHead>
              <TableHead className="p-3.5 text-left text-xs font-semibold text-fg-muted">
                {t('promotions.table.usage')}
              </TableHead>
              <TableHead className="p-3.5 text-left text-xs font-semibold text-fg-muted">
                {t('promotions.table.assignee')}
              </TableHead>
              <TableHead className="p-3.5 text-left text-xs font-semibold text-fg-muted">
                {t('promotions.table.status')}
              </TableHead>
              <TableHead className="p-3.5 text-right text-xs font-semibold text-fg-muted">
                {t('promotions.table.actions')}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {promotions.map((promo) => (
              <TableRow
                key={promo.promotionId}
                className="border-b border-line-subtle last:border-b-0 hover:bg-surface-card-hover transition-colors"
              >
                <TableCell className="p-3.5 align-top">
                  <Text weight="semibold" className="text-fg-primary">
                    {promo.name}
                  </Text>
                  {promo.code ? (
                    <Flex align="center" gap={2} className="mt-1">
                      <Badge tone="accent" size="xs" className="font-mono tracking-wider">
                        {promo.code}
                      </Badge>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={t('promotions.copyCode')}
                        onClick={() => onCopyCode(promo.code!)}
                      >
                        <Copy size={13} />
                      </Button>
                    </Flex>
                  ) : (
                    <Text as="p" size="xs" tone="muted" className="mt-1">
                      {promo.applyToAllPackages
                        ? t('promotions.allPackages')
                        : t('promotions.selectedPackagesCount', { count: promo.packages.length })}
                    </Text>
                  )}
                </TableCell>
                <TableCell className="p-3.5 align-top">
                  <Badge tone={promo.type === 'promo_code' ? 'info' : 'warning'} size="xs">
                    {promo.type === 'promo_code'
                      ? t('promotions.typePromoCode')
                      : t('promotions.typeTimeBased')}
                  </Badge>
                  {promo.source === 'referral_reward' ? (
                    <Text as="p" size="xs" tone="muted" className="mt-1">
                      {t('promotions.sourceReferral')}
                    </Text>
                  ) : null}
                </TableCell>
                <TableCell className="p-3.5 align-top">
                  <Text weight="bold" tone="accent">
                    {formatDiscount(promo)}
                  </Text>
                </TableCell>
                <TableCell className="p-3.5 align-top">
                  <Text size="xs" tone="muted">
                    {formatPeriod(promo)}
                  </Text>
                </TableCell>
                <TableCell className="p-3.5 align-top">
                  <Text size="sm" className="font-mono text-fg-primary">
                    {promo.usedCount} / {promo.maxUses ?? '∞'}
                  </Text>
                </TableCell>
                <TableCell className="p-3.5 align-top">
                  <Text size="xs" tone="muted">
                    {promo.assignedMember
                      ? `${promo.assignedMember.fullName} (${promo.assignedMember.memberCode})`
                      : t('promotions.anyone')}
                  </Text>
                </TableCell>
                <TableCell className="p-3.5 align-top">
                  <Badge tone={promo.status === 'active' ? 'success' : 'neutral'} size="xs">
                    {promo.status === 'active' ? t('status.active') : t('status.inactive')}
                  </Badge>
                </TableCell>
                <TableCell className="p-3.5 align-top text-right">
                  <Flex justify="end" gap={1}>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      disabled={togglingId === promo.promotionId}
                      aria-label={promo.status === 'active' ? t('status.inactive') : t('status.active')}
                      onClick={() => onToggleStatus(promo)}
                    >
                      <Power size={15} />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={t('button.edit')}
                      onClick={() => onEdit(promo)}
                    >
                      <Edit3 size={15} />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={t('button.delete')}
                      onClick={() => onDelete(promo)}
                    >
                      <Trash2 size={15} />
                    </Button>
                  </Flex>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {totalPages > 1 ? (
        <Pagination page={page} totalPages={totalPages} onPageChange={onPageChange} />
      ) : null}
    </Box>
  )
}
