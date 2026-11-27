import { useTranslation } from 'react-i18next'
import { Building2, Users } from 'lucide-react'
import { Button } from '@/components/ui/actions'
import { FormField } from '@/components/ui/forms'
import { Box, Grid } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'
import { cn } from '@/utils/cn'

interface FeedbackTargetSelectorProps {
  targetType: 'staff' | 'facility'
  onSelectTarget: (target: 'staff' | 'facility') => void
}

export function FeedbackTargetSelector({
  targetType,
  onSelectTarget,
}: Readonly<FeedbackTargetSelectorProps>) {
  const { t } = useTranslation('member')

  return (
    <FormField label={t('feedback.send.sectionType')} required>
      <Grid cols={2} gap={3} role="radiogroup" aria-label={t('feedback.send.sectionType')}>
        <Button
          variant="plain"
          size="compact"
          type="button"
          role="radio"
          aria-checked={targetType === 'staff'}
          aria-label={t('feedback.send.tabStaff')}
          onClick={() => onSelectTarget('staff')}
          className={cn(
            'group relative flex flex-col items-center justify-center p-3 sm:p-4 rounded-xl border text-center transition-all duration-150 touch-manipulation active:scale-[0.98]',
            targetType === 'staff'
              ? 'border-action-accent bg-action-primary/10 text-fg-primary shadow-glow-sm'
              : 'border-line-default bg-surface-card hover:border-line-hover hover:bg-surface-elevated text-fg-secondary hover:text-fg-primary'
          )}
        >
          <Box
            className={cn(
              'mb-2 flex h-10 w-10 items-center justify-center rounded-xl transition-colors',
              targetType === 'staff'
                ? 'bg-action-accent text-action-primary-fg shadow-sm'
                : 'bg-surface-elevated text-fg-secondary group-hover:bg-surface-card group-hover:text-fg-primary'
            )}
          >
            <Users size={20} />
          </Box>
          <Text
            as="span"
            size="sm"
            weight="semibold"
            className="leading-tight text-fg-primary line-clamp-1"
          >
            {t('feedback.send.tabStaffShort', t('feedback.send.tabStaff'))}
          </Text>
          <Text
            as="span"
            size="xs"
            tone="muted"
            className="mt-1 text-[11px] line-clamp-1 hidden sm:block"
          >
            {t('feedback.send.tabStaffDesc', '')}
          </Text>
        </Button>

        <Button
          variant="plain"
          size="compact"
          type="button"
          role="radio"
          aria-checked={targetType === 'facility'}
          aria-label={t('feedback.send.tabFacility')}
          onClick={() => onSelectTarget('facility')}
          className={cn(
            'group relative flex flex-col items-center justify-center p-3 sm:p-4 rounded-xl border text-center transition-all duration-150 touch-manipulation active:scale-[0.98]',
            targetType === 'facility'
              ? 'border-action-accent bg-action-primary/10 text-fg-primary shadow-glow-sm'
              : 'border-line-default bg-surface-card hover:border-line-hover hover:bg-surface-elevated text-fg-secondary hover:text-fg-primary'
          )}
        >
          <Box
            className={cn(
              'mb-2 flex h-10 w-10 items-center justify-center rounded-xl transition-colors',
              targetType === 'facility'
                ? 'bg-action-accent text-action-primary-fg shadow-sm'
                : 'bg-surface-elevated text-fg-secondary group-hover:bg-surface-card group-hover:text-fg-primary'
            )}
          >
            <Building2 size={20} />
          </Box>
          <Text
            as="span"
            size="sm"
            weight="semibold"
            className="leading-tight text-fg-primary line-clamp-1"
          >
            {t('feedback.send.tabFacilityShort', t('feedback.send.tabFacility'))}
          </Text>
          <Text
            as="span"
            size="xs"
            tone="muted"
            className="mt-1 text-[11px] line-clamp-1 hidden sm:block"
          >
            {t('feedback.send.tabFacilityDesc', '')}
          </Text>
        </Button>
      </Grid>
    </FormField>
  )
}
