import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { SlidersHorizontal } from 'lucide-react'
import { Button } from '../actions/Button'
import { Popover, PopoverContent, PopoverTrigger } from '../overlay/Popover'
import { cn } from '@/utils/cn'

export type FilterDropdownSize = 'sm' | 'md' | 'lg'

export interface FilterDropdownProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  activeCount?: number
  children: ReactNode
  onApply: () => void
  onClear?: () => void
  title?: string
  className?: string
  size?: FilterDropdownSize
  triggerClassName?: string
}

const sizeClasses: Record<FilterDropdownSize, string> = {
  sm: 'min-h-[38px] h-[38px] w-[38px] sm:w-auto px-0 sm:px-3 text-xs gap-1.5 justify-center cursor-pointer',
  md: 'min-h-[44px] h-11 w-11 sm:w-auto px-0 sm:px-3.5 text-sm gap-2 justify-center cursor-pointer',
  lg: 'min-h-[50px] h-[50px] w-[50px] sm:w-auto px-0 sm:px-4 text-base gap-2.5 justify-center cursor-pointer',
}

const iconSizes: Record<FilterDropdownSize, number> = {
  sm: 13,
  md: 15,
  lg: 17,
}

const badgeClasses: Record<FilterDropdownSize, string> = {
  sm: 'h-4 min-w-[16px] px-1 text-[10px]',
  md: 'h-5 min-w-[20px] px-1.5 text-xs',
  lg: 'h-5 min-w-[20px] px-1.5 text-xs',
}

export function FilterDropdown({
  open,
  onOpenChange,
  activeCount = 0,
  children,
  onApply,
  title,
  className,
  size = 'md',
  triggerClassName,
}: Readonly<FilterDropdownProps>) {
  const { t: tc } = useTranslation('common')
  const displayTitle = title ?? tc('filter.title', 'Bộ lọc')

  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <div className={cn('relative shrink-0', className)}>
        <PopoverTrigger asChild>
          <button
            type="button"
            aria-label={tc('button.filter', 'Lọc')}
            className={cn(
              'flex items-center rounded-xl font-semibold transition-colors border',
              sizeClasses[size],
              open
                ? 'border-line-accent-subtle bg-surface-card text-action-accent shadow-sm'
                : 'border-line-default bg-surface-elevated text-fg-muted hover:border-line-hover hover:text-fg-primary',
              triggerClassName
            )}
          >
            <SlidersHorizontal size={iconSizes[size]} className="shrink-0" />
            <span className="hidden sm:inline">{tc('button.filter', 'Lọc')}</span>
            {activeCount > 0 && (
              <span
                className={cn(
                  'flex items-center justify-center rounded-full bg-action-accent font-bold text-action-primary-fg shrink-0',
                  badgeClasses[size]
                )}
              >
                {activeCount}
              </span>
            )}
          </button>
        </PopoverTrigger>
      </div>

      <PopoverContent
        align="end"
        sideOffset={8}
        className="min-w-[260px] p-5 rounded-2xl border border-line-accent-subtle bg-surface-card shadow-[0_12px_40px_rgba(0,0,0,0.6)] backdrop-blur-xl"
      >
        {displayTitle && <p className="mb-4 text-sm font-bold text-fg-primary">{displayTitle}</p>}

        <div className="mb-5 space-y-4">{children}</div>

        <div className="grid grid-cols-2 gap-2">
          <Button
            variant="outline-white"
            size="compact"
            onClick={() => onOpenChange(false)}
          >
            {tc('button.cancel')}
          </Button>
          <Button
            variant="primary"
            size="compact"
            onClick={() => {
              onApply()
              onOpenChange(false)
            }}
          >
            {tc('button.save')}
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}
