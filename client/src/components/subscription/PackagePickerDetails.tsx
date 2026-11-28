import { ArrowRight, Calendar, CheckCircle2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/actions'
import { Card } from '@/components/ui/data-display'
import { Flex } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'
import type { Package } from '@/types/package'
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
      as="article"
      variant="default"
      padding="none"
      className="rogym-package-picker__details rounded-2xl border border-line-subtle bg-surface-card p-5 sm:p-6 shadow-sm"
    >
      {selectedPackage ? (
        <>
          <header className="mb-4 border-b border-line-subtle pb-4">
            <p className="mb-1 text-xs text-fg-secondary">{t('packagePicker.selectedLabel')}</p>
            <p className="text-base font-bold text-fg-primary">{selectedPackage.name}</p>
            <Flex wrap="wrap" align="center" gap={3} className="mt-1.5">
              <Text as="span" size="xs" tone="muted" className="flex items-center gap-1">
                <Calendar size={10} aria-hidden="true" /> {t('packagePicker.days', { count: selectedPackage.durationDays })}
              </Text>
              <Text as="span" size="md" weight="bold" className="text-action-primary font-heading">
                {formatVnd(selectedPackage.price)}
              </Text>
            </Flex>
          </header>
          <section>
            <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-fg-secondary">{t('packagePicker.benefits')}</p>
            {benefits.length ? (
              <ul className="grid gap-2.5 md:grid-cols-2">
                {benefits.map((benefit) => (
                  <li key={benefit} className="flex items-start gap-2.5 text-sm text-fg-primary/80">
                    <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-action-primary" aria-hidden="true" />
                    <Text as="span" size="sm" className="text-fg-primary/80">
                      {benefit}
                    </Text>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-fg-muted">{t('packagePicker.noBenefits')}</p>
            )}
          </section>
          <footer className="mt-5 flex flex-col gap-4 border-t border-line-subtle pt-4 sm:flex-row sm:items-end sm:justify-between">
            <dl className="flex flex-col gap-1.5 text-xs text-fg-secondary">
              <Flex justify="between" gap={8}>
                <dt>{t('packagePicker.start')}</dt>
                <dd className="text-fg-primary">
                  <time>{formatDate(startDate)}</time>
                </dd>
              </Flex>
              {endDate && (
                <Flex justify="between" gap={8}>
                  <dt>{endDateLabel}</dt>
                  <dd className="text-fg-primary">
                    <time>{formatDate(endDate)}</time>
                  </dd>
                </Flex>
              )}
            </dl>
            <Button
              type="button"
              variant="primary"
              onClick={onContinue}
              className="justify-center sm:min-w-48"
            >
              {t('packagePicker.continue')} <ArrowRight size={15} aria-hidden="true" />
            </Button>
          </footer>
        </>
      ) : (
        <p className="py-8 text-center text-sm text-fg-muted">{t('packagePicker.scrollToSelect')}</p>
      )}
    </Card>
  )
}
