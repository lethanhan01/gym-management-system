import { Star } from 'lucide-react'
import { HStack } from '@/components/ui/layout'

export function renderStars(rating: number, size = 16) {
  return (
    <HStack align="center" gap={1}>
      {[1, 2, 3, 4, 5].map((s) => (
        <Star
          key={s}
          size={size}
          className={
            s <= rating
              ? 'fill-status-warning-solid text-status-warning-fg'
              : 'fill-transparent text-line-default'
          }
        />
      ))}
    </HStack>
  )
}

export function formatReviewDate(isoString: string, language: string) {
  try {
    const d = new Date(isoString)
    const locale = language === 'ja' ? 'ja-JP' : 'vi-VN'
    return d.toLocaleDateString(locale, {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    })
  } catch {
    return isoString
  }
}
