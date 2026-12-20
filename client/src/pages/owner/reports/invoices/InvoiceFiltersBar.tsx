import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/actions'
import { Card } from '@/components/ui/data-display'
import { DatePickerInput, FormField, Select } from '@/components/ui/forms'
import { todayInput } from '@/utils/date'
import type { PaymentMethod, PaymentStatus } from '@/types/payment'

interface InvoiceFiltersBarProps {
  from: string
  to: string
  method: '' | PaymentMethod
  status: '' | PaymentStatus
  sort: string
  loading: boolean
  paymentMethodOptions: Array<{ value: '' | PaymentMethod; label: string }>
  paymentStatusOptions: Array<{ value: '' | PaymentStatus; label: string }>
  sortOptions: Array<{ value: string; label: string }>
  onFromChange: (value: string) => void
  onToChange: (value: string) => void
  onMethodChange: (value: '' | PaymentMethod) => void
  onStatusChange: (value: '' | PaymentStatus) => void
  onSortChange: (value: string) => void
  onReload: () => void
}

export function InvoiceFiltersBar({
  from,
  to,
  method,
  status,
  sort,
  loading,
  paymentMethodOptions,
  paymentStatusOptions,
  sortOptions,
  onFromChange,
  onToChange,
  onMethodChange,
  onStatusChange,
  onSortChange,
  onReload,
}: Readonly<InvoiceFiltersBarProps>) {
  const { t } = useTranslation('owner')

  return (
    <Card
      as="section"
      padding="md"
      className="grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] items-end gap-4"
    >
      <FormField label={t('reports.invoices.filter.from')}>
        <DatePickerInput
          value={from}
          max={to}
          onChange={onFromChange}
          aria-label={t('reports.invoices.filter.from')}
        />
      </FormField>
      <FormField label={t('reports.invoices.filter.to')}>
        <DatePickerInput
          value={to}
          min={from}
          max={todayInput()}
          onChange={onToChange}
          aria-label={t('reports.invoices.filter.to')}
        />
      </FormField>
      <FormField htmlFor="invoices-filter-method" label={t('reports.invoices.filter.method')}>
        <Select
          id="invoices-filter-method"
          value={method}
          onValueChange={(value) => onMethodChange(value as '' | PaymentMethod)}
          ariaLabel={t('reports.invoices.filter.method')}
          options={paymentMethodOptions}
        />
      </FormField>
      <FormField htmlFor="invoices-filter-status" label={t('reports.invoices.filter.status')}>
        <Select
          id="invoices-filter-status"
          value={status}
          onValueChange={(value) => onStatusChange(value as '' | PaymentStatus)}
          ariaLabel={t('reports.invoices.filter.status')}
          options={paymentStatusOptions}
        />
      </FormField>
      <FormField htmlFor="invoices-filter-sort" label={t('reports.invoices.filter.sort')}>
        <Select
          id="invoices-filter-sort"
          value={sort}
          onValueChange={onSortChange}
          ariaLabel={t('reports.invoices.filter.sort')}
          options={sortOptions}
        />
      </FormField>
      <Button variant="primary" className="self-end" onClick={onReload} loading={loading}>
        {t('reports.invoices.filter.reload')}
      </Button>
    </Card>
  )
}
