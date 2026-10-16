import * as React from 'react'
import { RadioGroup as RadixRadioGroup } from 'radix-ui'
import { Circle } from 'lucide-react'
import { cn } from '@/lib/utils'

export const RadioGroup = React.forwardRef<
  React.ElementRef<typeof RadixRadioGroup.Root>,
  React.ComponentPropsWithoutRef<typeof RadixRadioGroup.Root> & {
    orientation?: 'horizontal' | 'vertical'
  }
>(({ className, orientation = 'vertical', ...props }, ref) => {
  return (
    <RadixRadioGroup.Root
      className={cn(
        'grid gap-2.5',
        orientation === 'horizontal' && 'grid-flow-col auto-cols-max gap-4',
        className
      )}
      {...props}
      ref={ref}
    />
  )
})
RadioGroup.displayName = RadixRadioGroup.Root.displayName

export const RadioGroupItem = React.forwardRef<
  React.ElementRef<typeof RadixRadioGroup.Item>,
  React.ComponentPropsWithoutRef<typeof RadixRadioGroup.Item>
>(({ className, ...props }, ref) => {
  return (
    <RadixRadioGroup.Item
      ref={ref}
      className={cn(
        'aspect-square h-4 w-4 rounded-full border border-line-default text-action-accent ring-offset-background focus:outline-hidden focus-visible:ring-2 focus-visible:ring-action-accent focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40 data-[state=checked]:border-action-accent data-[state=checked]:bg-action-accent/20 transition-all flex items-center justify-center',
        className
      )}
      {...props}
    >
      <RadixRadioGroup.Indicator className="flex items-center justify-center">
        <Circle className="h-2 w-2 fill-action-accent text-action-accent" />
      </RadixRadioGroup.Indicator>
    </RadixRadioGroup.Item>
  )
})
RadioGroupItem.displayName = RadixRadioGroup.Item.displayName

export interface RadioCardProps
  extends Omit<React.ComponentPropsWithoutRef<typeof RadixRadioGroup.Item>, 'title'> {
  title: React.ReactNode
  description?: React.ReactNode
  badge?: React.ReactNode
  icon?: React.ReactNode
}

/**
 * RadioCard component for choosing packages, plans, payment methods, or options.
 */
export const RadioCard = React.forwardRef<
  React.ElementRef<typeof RadixRadioGroup.Item>,
  RadioCardProps
>(({ className, title, description, badge, icon, value, id, ...props }, ref) => {
  const generatedId = React.useId()
  const effectiveId = id ?? generatedId

  return (
    <RadixRadioGroup.Item
      ref={ref}
      id={effectiveId}
      value={value}
      className={cn(
        'group relative flex w-full items-start gap-3.5 rounded-2xl border border-line-subtle bg-surface-sunken p-4 text-left transition-all duration-150',
        'hover:border-line-hover hover:bg-surface-card-hover',
        'focus:outline-hidden focus-visible:ring-2 focus-visible:ring-action-accent focus-visible:ring-offset-1',
        'data-[state=checked]:border-action-accent data-[state=checked]:bg-action-accent-soft data-[state=checked]:shadow-xs',
        'disabled:cursor-not-allowed disabled:opacity-40',
        className
      )}
      {...props}
    >
      <div className="mt-0.5 shrink-0">
        <div className="flex h-4 w-4 items-center justify-center rounded-full border border-line-default group-data-[state=checked]:border-action-accent group-data-[state=checked]:bg-action-accent/20 transition-colors">
          <RadixRadioGroup.Indicator className="flex items-center justify-center">
            <Circle className="h-2 w-2 fill-action-accent text-action-accent" />
          </RadixRadioGroup.Indicator>
        </div>
      </div>

      {icon && (
        <div className="mt-0.5 text-fg-muted group-data-[state=checked]:text-action-accent shrink-0 transition-colors">
          {icon}
        </div>
      )}

      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-semibold text-fg-primary group-data-[state=checked]:text-fg-primary truncate">
            {title}
          </span>
          {badge && <span className="shrink-0">{badge}</span>}
        </div>
        {description && (
          <p className="mt-0.5 text-xs text-fg-secondary line-clamp-2">
            {description}
          </p>
        )}
      </div>
    </RadixRadioGroup.Item>
  )
})
RadioCard.displayName = 'RadioCard'
