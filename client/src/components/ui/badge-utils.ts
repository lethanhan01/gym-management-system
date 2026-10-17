import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'
import { toneClasses } from '@/lib/tone-styles'
import type { Tone, Emphasis, Size } from '@/lib/variants'

export const badgeVariants = cva(
  'inline-flex items-center justify-center rounded-full border font-semibold select-none shrink-0 transition-colors duration-150',
  {
    variants: {
      size: {
        xs: 'h-5 px-2 text-[10px] gap-1',
        sm: 'h-6 px-2.5 text-xs gap-1.5',
        md: 'h-7 px-3 text-xs gap-1.5',
        lg: 'h-8 px-3.5 text-sm gap-2',
        xl: 'h-9 px-4 text-sm gap-2',
      },
    },
    defaultVariants: {
      size: 'md',
    },
  }
)

export type BadgeVariantProps = VariantProps<typeof badgeVariants>

export interface GetBadgeClassesOptions {
  tone?: Tone
  emphasis?: Emphasis
  size?: Size
  truncate?: boolean
  interactive?: boolean
  className?: string
}

export function getBadgeClasses({
  tone = 'neutral',
  emphasis = 'subtle',
  size = 'md',
  truncate,
  interactive,
  className,
}: GetBadgeClassesOptions): string {
  return cn(
    badgeVariants({ size }),
    toneClasses(tone, emphasis),
    truncate && 'max-w-full',
    interactive && 'cursor-pointer hover:opacity-85 active:scale-95 touch-manipulation',
    className
  )
}
