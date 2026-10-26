import { ArrowRight, Calendar, CheckCircle2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/actions'
import { Card } from '@/components/ui/data-display'
import type { Package } from '@/services/package.service'
import { formatVnd } from '@/utils/currency'
import { formatDate } from '@/utils/date'

export interface PackagePickerDetailsProps {
  selectedPackage: Package | null
  benefits: string[]
  startDate: Date
  endDate: Date | null
  endDateLabel: string
  onContinue: () => void
}

export function PackagePickerDetails({
  selectedPackage,
  benefits,
  startDate,
  endDate,
  endDateLabel,
  onContinue,
}: Readonly<PackagePickerDetailsProps>) {
  const { t } = useTranslation('member')

  return (
    <Card
      variant="default"
      padding="none"
      className="rogym-package-picker__details rounded-2xl border border-line-subtle bg-surface-card p-5 sm:p-6 shadow-sm"
    >
      {selectedPackage ? (
        <>
          <div className="mb-4 border-b border-line-subtle pb-4">
            <p className="mb-1 text-xs text-fg-secondary">{t('packagePicker.selectedLabel')}</p>
            <p className="text-base font-bold text-fg-primary">{selectedPackage.name}</p>
            <div className="mt-1.5 flex flex-wrap items-center gap-3">
              <span className="flex items-center gap-1 text-xs text-fg-secondary">
                <Calendar size={10} aria-hidden="true" /> {t('packagePicker.days', { count: selectedPackage.durationDays })}
              </span>
              <span className="text-base text-action-primary font-display">{formatVnd(selectedPackage.price)}</span>
            </div>
          </div>
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-fg-secondary">{t('packagePicker.benefits')}</p>
            {benefits.length ? (
              <ul className="grid gap-2.5 md:grid-cols-2">
                {benefits.map((benefit) => (
                  <li key={benefit} className="flex items-start gap-2.5 text-sm text-fg-primary/80">
                    <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-action-primary" aria-hidden="true" />
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-fg-muted">{t('packagePicker.noBenefits')}</p>
            )}
          </div>
          <div className="mt-5 flex flex-col gap-4 border-t border-line-subtle pt-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex flex-col gap-1.5 text-xs text-fg-secondary">
              <div className="flex justify-between gap-8">
                <span>{t('packagePicker.start')}</span>
                <span className="text-fg-primary">{formatDate(startDate)}</span>
              </div>
              {endDate && (
                <div className="flex justify-between gap-8">
                  <span>{endDateLabel}</span>
                  <span className="text-fg-primary">{formatDate(endDate)}</span>
                </div>
              )}
            </div>
            <Button
              type="button"
              variant="primary"
              onClick={onContinue}
              className="justify-center sm:min-w-48"
            >
              {t('packagePicker.continue')} <ArrowRight size={15} aria-hidden="true" />
            </Button>
          </div>
        </>
      ) : (
        <p className="py-8 text-center text-sm text-fg-muted">{t('packagePicker.scrollToSelect')}</p>
      )}
    </Card>
  )
}
