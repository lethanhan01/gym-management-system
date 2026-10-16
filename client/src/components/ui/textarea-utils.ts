import { cn } from '@/lib/utils'

export function getTextareaClasses({ hasError, fullWidth, mobileFull, disabled, className }: { hasError?: boolean; fullWidth?: boolean; mobileFull?: boolean; disabled?: boolean; className?: string }) {
  return cn('rogym-input block font-body transition-colors duration-200 resize-y min-h-[96px] py-2.5 px-3.5 text-sm leading-relaxed touch-manipulation', fullWidth && 'w-full', mobileFull && 'w-full sm:w-auto', !fullWidth && !mobileFull && 'w-full', hasError && 'border-status-danger-border focus:border-status-danger-fg focus:ring-1 focus:ring-status-danger-border', disabled && 'cursor-not-allowed opacity-50', className)
}
