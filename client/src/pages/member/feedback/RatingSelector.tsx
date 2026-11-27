import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { AlertTriangle, Sparkles, Star } from 'lucide-react'
import { Button } from '@/components/ui/actions'
import { FormField } from '@/components/ui/forms'
import { HStack, VStack } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'
import { cn } from '@/utils/cn'

interface RatingSelectorProps {
  rating: number
  onRatingSelect: (star: number) => void
  descriptions: Record<number, string>
}

export function RatingSelector({
  rating,
  onRatingSelect,
  descriptions,
}: Readonly<RatingSelectorProps>) {
  const { t } = useTranslation('member')
  const [hoverRating, setHoverRating] = useState(0)

  return (
    <FormField label={t('feedback.send.ratingTitle')} required>
      <VStack
        align="center"
        justify="center"
        className="p-4 sm:p-5 rounded-xl border border-line-default bg-surface-card"
      >
        <HStack align="center" gap={2} className="sm:gap-3">
          {[1, 2, 3, 4, 5].map((star) => {
            const active = star <= (hoverRating || rating)
            return (
              <Button
                variant="plain"
                size="compact"
                key={star}
                type="button"
                onClick={() => onRatingSelect(star)}
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(0)}
                className="p-1 sm:p-1.5 transition-transform hover:scale-110 active:scale-95 focus:outline-hidden touch-manipulation"
                aria-label={t('feedback.send.starAria', { count: star })}
              >
                <Star
                  className={cn(
                    'w-7 h-7 sm:w-9 sm:h-9 transition-colors duration-150',
                    active
                      ? 'fill-status-warning-solid text-status-warning-fg drop-shadow-[0_0_10px_var(--color-status-warning-border)]'
                      : 'fill-transparent text-fg-muted hover:text-fg-secondary'
                  )}
                />
              </Button>
            )
          })}
        </HStack>

        <HStack align="center" gap={2} className="mt-3 font-semibold text-xs sm:text-sm">
          {rating >= 4 ? (
            <Sparkles size={16} className="text-status-success-fg shrink-0" />
          ) : (
            <AlertTriangle size={16} className="text-status-warning-fg shrink-0" />
          )}
          <Text
            as="span"
            size="xs"
            weight="semibold"
            className={cn(
              'sm:text-sm',
              rating >= 4 ? 'text-status-success-fg' : 'text-status-warning-fg'
            )}
          >
            {descriptions[rating]}
          </Text>
        </HStack>
      </VStack>
    </FormField>
  )
}
