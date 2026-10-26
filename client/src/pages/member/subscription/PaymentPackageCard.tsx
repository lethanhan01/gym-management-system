import { useTranslation } from 'react-i18next'
import { Calendar, Check, UserCheck, UserX } from 'lucide-react'
import { type Package } from '@/services/package.service'
import { Button } from '@/components/ui/actions'
import { Badge, Card } from '@/components/ui/data-display'
import { HStack } from '@/components/ui/layout'
import { Heading, Text } from '@/components/ui/typography'
import { formatVnd } from '@/utils/currency'
import { parsePackageBenefits } from '@/utils/package'

interface PaymentPackageCardProps {
  pkg: Package
  isSelected: boolean
  isPopular: boolean
  onSelect: (pkg: Package) => void
}

export function PaymentPackageCard({
  pkg,
  isSelected,
  isPopular,
  onSelect,
}: PaymentPackageCardProps) {
  const { t } = useTranslation('member')
  const benefits = parsePackageBenefits(pkg.benefits)

  return (
    <Card
      as="article"
      onClick={() => onSelect(pkg)}
      variant="interactive"
      className={`cursor-pointer transition-all relative ${
        isSelected ? 'is-selected ring-2 ring-action-accent' : ''
      } ${isPopular ? 'is-popular' : ''}`}
    >
      {isPopular && (
        <Badge
          tone="info"
          size="xs"
          className="absolute right-5 top-5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
        >
          {t('subscription.payment.popularBadge')}
        </Badge>
      )}
      <Heading as="h3" size="sm" className="font-heading text-[22px] text-fg-primary mb-2">
        {pkg.name}
      </Heading>
      <Text className="font-heading text-[34px] text-action-primary mb-1">
        {formatVnd(pkg.price)}
        <Text as="span" size="sm" tone="muted" className="font-sans font-normal">
          {' '}
          {t('subscription.payment.perPackage')}
        </Text>
      </Text>
      <HStack gap={3} className="mb-5">
        <HStack gap={2} className="text-[13px] text-fg-secondary">
          <Calendar size={14} />
          <Text as="span" size="xs" tone="muted">
            {t('subscription.payment.days', { count: pkg.durationDays })}
          </Text>
        </HStack>
        {pkg.includesPt ? (
          <Badge tone="success" size="xs" leftIcon={<UserCheck size={11} />}>
            {t('subscription.payment.withPt')}
          </Badge>
        ) : (
          <Badge tone="neutral" size="xs" leftIcon={<UserX size={11} />}>
            {t('subscription.payment.selfTrain')}
          </Badge>
        )}
      </HStack>
      {benefits.length > 0 && (
        <ul className="flex flex-col gap-2 mb-6">
          {benefits.map((b) => (
            <li
              key={`pay-ben-${pkg.packageId}-${b}`}
              className="flex items-start gap-2 text-[13px] text-fg-secondary"
            >
              <Check size={14} className="text-action-accent shrink-0 mt-0.5" />
              <Text as="span" size="xs" tone="muted">
                {b}
              </Text>
            </li>
          ))}
        </ul>
      )}
      <Button
        variant={isSelected ? 'primary' : 'outline-white'}
        fullWidth
        onClick={(e) => {
          e.stopPropagation()
          onSelect(pkg)
        }}
      >
        {isSelected
          ? t('subscription.payment.buttonSelected')
          : t('subscription.payment.buttonSelectThis')}
      </Button>
    </Card>
  )
}
