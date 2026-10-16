import { cn } from '@/lib/utils'
import type { SwitchSize } from './Switch'

export function getSwitchClasses({ checked, disabled, switchSize = 'md' }: { checked?: boolean; disabled?: boolean; switchSize?: SwitchSize }) {
  const trackSizes = { sm: 'h-5 w-9', md: 'h-6 w-11', lg: 'h-7 w-13' }
  return cn('rounded-full border border-line-default bg-surface-sunken transition-all duration-200 shrink-0 touch-manipulation', trackSizes[switchSize], checked && 'border-action-accent bg-action-primary shadow-xs', disabled && 'cursor-not-allowed opacity-50', !disabled && 'active:scale-95')
}
