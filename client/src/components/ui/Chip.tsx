import * as React from 'react'
import { X } from 'lucide-react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'
import { type Tone, type Emphasis } from '@/lib/variants'
import { toneClasses } from '@/lib/tone-styles'

export type ChipTone = Tone
export type ChipEmphasis = Emphasis
export type ChipSize = 'xs' | 'sm' | 'md' | 'lg'

export const chipVariants = cva(
  'inline-flex items-center justify-center font-medium border transition-all select-none',
  {
    variants: {
      tone: {
        neutral: '',
        accent: '',
        success: '',
        warning: '',
        danger: '',
        info: '',
      },
      emphasis: {
        solid: '',
        subtle: '',
        outline: '',
      },
      size: {
        xs: 'text-[10px] h-5 px-1.5 gap-1 rounded-md',
        sm: 'text-[11px] h-6 px-2 gap-1 rounded-lg',
        md: 'text-xs h-7 px-2.5 gap-1.5 rounded-xl',
        lg: 'text-sm h-8 px-3.5 gap-2 rounded-xl',
      },
    },
    defaultVariants: {
      tone: 'neutral',
      emphasis: 'subtle',
      size: 'sm',
    },
  }
)

export type ChipVariantProps = VariantProps<typeof chipVariants>

export interface ChipProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'color'> {
  label: React.ReactNode
  tone?: Tone
  emphasis?: Emphasis
  size?: ChipSize
  selected?: boolean
  removable?: boolean
  onRemove?: () => void
  disabled?: boolean
  icon?: React.ReactNode
  asButton?: boolean
}

export const Chip = React.forwardRef<HTMLDivElement, ChipProps>(
  (
    {
      className,
      label,
      tone = 'neutral',
      emphasis,
      size = 'sm',
      selected = false,
      removable = false,
      onRemove,
      disabled = false,
      icon,
      onClick,
      ...props
    },
    ref
  ) => {
    const isInteractive = !!onClick && !disabled
    const effectiveEmphasis: Emphasis = emphasis ?? (selected ? 'solid' : 'subtle')
    const closeIconSize = size === 'xs' ? 10 : size === 'sm' ? 12 : 14

    const chipClassNames = cn(
      chipVariants({ tone, emphasis: effectiveEmphasis, size }),
      toneClasses(tone, effectiveEmphasis),
      isInteractive && 'cursor-pointer active:scale-95',
      disabled && 'opacity-40 cursor-not-allowed pointer-events-none',
      className
    )

    if (isInteractive && !removable) {
      return (
        <button
          ref={ref as unknown as React.Ref<HTMLButtonElement>}
          type="button"
          disabled={disabled}
          aria-pressed={selected}
          onClick={onClick as unknown as React.MouseEventHandler<HTMLButtonElement>}
          className={chipClassNames}
          {...(props as unknown as React.ButtonHTMLAttributes<HTMLButtonElement>)}
        >
          {icon && <span className="shrink-0">{icon}</span>}
          <span className="truncate">{label}</span>
        </button>
      )
    }

    return (
      <div
        ref={ref}
        className={chipClassNames}
        {...props}
      >
        {icon && <span className="shrink-0">{icon}</span>}
        <span className="truncate">{label}</span>
        {removable && onRemove && (
          <button
            type="button"
            tabIndex={0}
            disabled={disabled}
            onClick={(e) => {
              e.stopPropagation()
              onRemove()
            }}
            className="ml-0.5 -mr-1 p-0.5 rounded-full hover:bg-surface-card-hover text-fg-muted hover:text-fg-primary transition-colors opacity-70 hover:opacity-100"
            aria-label="Xóa"
          >
            <X size={closeIconSize} />
          </button>
        )}
      </div>
    )
  }
)
Chip.displayName = 'Chip'

