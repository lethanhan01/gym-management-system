import { useTranslation } from 'react-i18next'
import { Check } from 'lucide-react'
import { Card } from '@/components/ui/data-display'
import { Grid, HStack } from '@/components/ui/layout'
import { Heading, Text } from '@/components/ui/typography'

export interface ActiveSubBenefitsProps {
  benefits: string[]
}

export function ActiveSubBenefits({ benefits }: ActiveSubBenefitsProps) {
  const { t } = useTranslation('member')

  if (!benefits || benefits.length === 0) return null

  return (
    <Card variant="compact">
      <Heading as="h3" size="sm" className="font-bold text-fg-primary mb-4">
        {t('subscription.current.benefitsTitle')}
      </Heading>
      <Grid as="ul" cols={1} gap={2} className="sm:grid-cols-2">
        {benefits.map((b) => (
          <HStack as="li" key={`benefit-${b}`} align="start" gap={2} className="text-sm text-fg-secondary">
            <Check size={14} className="text-action-accent shrink-0 mt-0.5" />
            <Text as="span" size="sm">{b}</Text>
          </HStack>
        ))}
      </Grid>
    </Card>
  )
}
