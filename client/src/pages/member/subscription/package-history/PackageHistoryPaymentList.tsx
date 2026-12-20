import { useTranslation } from 'react-i18next'
import { ArrowUpDown } from 'lucide-react'
import { Button } from '@/components/ui/actions'
import { Badge, ResponsiveTable } from '@/components/ui/data-display'
import { Box, HStack, PageEmptyState, PageSkeleton, VStack } from '@/components/ui/layout'
import { Pagination } from '@/components/ui/navigation'
import { Text } from '@/components/ui/typography'
import type { Payment } from '@/types/payment'
import { getPaymentMethodLabel } from '@/components/payment/payment-method-data'
import { formatVnd } from '@/utils/currency'
import { formatDate } from '@/utils/date'

const PAY_STATUS: Record<string, { label: string; tone: 'success' | 'danger' | 'neutral' }> = {
  success: { label: 'Thành công', tone: 'success' },
  failed: { label: 'Thất bại', tone: 'danger' },
}

function IslandGroup<T extends string>({
  options,
  value,
  onChange,
}: Readonly<{
  options: { value: T; label: string }[]
  value: T
  onChange: (val: T) => void
}>) {
  return (
    <HStack gap={1} className="inline-flex rounded-xl p-1 bg-surface-card border border-line-default">
      {options.map((opt) => (
        <Button
          key={opt.value}
          variant={value === opt.value ? 'primary' : 'outline-white'}
          size="sm"
          onClick={() => onChange(opt.value)}
        >
          {opt.label}
        </Button>
      ))}
    </HStack>
  )
}

const METHOD_OPTIONS = [
  { value: 'all', label: 'Tất cả PT' },
  { value: 'vietqr', label: 'VietQR' },
  { value: 'cash', label: 'Tiền mặt' },
  { value: 'card', label: 'Thẻ' },
]

const STATUS_OPTIONS = [
  { value: 'all', label: 'Tất cả trạng thái' },
  { value: 'success', label: 'Thành công' },
  { value: 'failed', label: 'Thất bại' },
]

export interface PackageHistoryPaymentListProps {
  loading: boolean
  filteredPayments: Payment[]
  pagedPayments: Payment[]
  methodFilter: string
  statusFilter: string
  sortDir: 'asc' | 'desc'
  page: number
  totalPages: number
  onMethodFilterChange: (v: string) => void
  onStatusFilterChange: (v: string) => void
  onToggleSort: () => void
  onPageChange: (p: number) => void
}

export function PackageHistoryPaymentList({
  loading,
  filteredPayments,
  pagedPayments,
  methodFilter,
  statusFilter,
  sortDir,
  page,
  totalPages,
  onMethodFilterChange,
  onStatusFilterChange,
  onToggleSort,
  onPageChange,
}: PackageHistoryPaymentListProps) {
  const { t } = useTranslation('member')

  return (
    <VStack as="main" gap={4}>
      {/* Filters row */}
      <Box as="section" className="flex gap-3 mb-2 flex-wrap items-center">
        <IslandGroup
          options={METHOD_OPTIONS}
          value={methodFilter}
          onChange={onMethodFilterChange}
        />
        <IslandGroup
          options={STATUS_OPTIONS}
          value={statusFilter}
          onChange={onStatusFilterChange}
        />

        <Button
          variant="outline-white"
          size="sm"
          onClick={onToggleSort}
          leftIcon={<ArrowUpDown size={13} />}
        >
          {sortDir === 'desc'
            ? t('subscription.history.sortNewest')
            : t('subscription.history.sortOldest')}
        </Button>
      </Box>

      {loading ? (
        <PageSkeleton rows={4} />
      ) : filteredPayments.length === 0 ? (
        <PageEmptyState title={t('subscription.history.emptyPayments')} />
      ) : (
        <>
          <ResponsiveTable<Payment>
            columns={[
              {
                key: 'date',
                header: t('subscription.history.tableDate'),
                render: (p) => (
                  <Text as="span" className="text-fg-primary">
                    {formatDate(p.paidAt)}
                  </Text>
                ),
              },
              {
                key: 'pkg',
                header: t('subscription.history.tablePackage'),
                render: (p) => (
                  <Text as="span" tone="muted">
                    {p.packageName ?? '—'}
                  </Text>
                ),
              },
              {
                key: 'method',
                header: t('subscription.history.tableMethod'),
                render: (p) => (
                  <Text as="span" tone="muted">
                    {getPaymentMethodLabel(p.method, true)}
                  </Text>
                ),
              },
              {
                key: 'amount',
                header: t('subscription.history.tableAmount'),
                render: (p) => {
                  const hasDiscount = Number(p.discountAmount ?? 0) > 0
                  return (
                    <Box className="space-y-0.5">
                      {hasDiscount && p.originalAmount ? (
                        <Text as="span" size="xs" tone="muted" className="block line-through">
                          {formatVnd(p.originalAmount)}
                        </Text>
                      ) : null}
                      <Text as="span" weight="semibold" tone="accent" className="block">
                        {formatVnd(p.amount)}
                      </Text>
                      {hasDiscount ? (
                        <Badge tone="success" size="xs">
                          {p.appliedPromoCode
                            ? `${p.appliedPromoCode} (-100%)`
                            : p.appliedDiscountType === 'referral_50'
                              ? '-50%'
                              : `-${formatVnd(p.discountAmount ?? 0)}`}
                        </Badge>
                      ) : null}
                    </Box>
                  )
                },
              },
              {
                key: 'status',
                header: t('subscription.history.tableStatus'),
                render: (p) => {
                  const ps = PAY_STATUS[p.status] ?? {
                    label: p.status,
                    tone: 'neutral' as const,
                  }
                  const payStatusLabel = t(
                    `subscription.history.payStatusLabel.${p.status}`,
                    { defaultValue: ps.label }
                  )
                  return <Badge tone={ps.tone}>{payStatusLabel}</Badge>
                },
              },
            ]}
            data={pagedPayments}
            keyExtractor={(p) => String(p.paymentId)}
          />
          <Pagination
            page={page}
            totalPages={totalPages}
            onPageChange={(p) => {
              onPageChange(p)
              window.scrollTo({ top: 0, behavior: 'smooth' })
            }}
          />
        </>
      )}
    </VStack>
  )
}
