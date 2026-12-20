import { Check, Dumbbell } from 'lucide-react'
import type { Exercise } from '@/types/workout'
import { Button } from '@/components/ui/actions'
import { Image } from '@/components/ui/data-display'
import { Box, Flex } from '@/components/ui/layout'
import { cn } from '@/utils/cn'

export interface ExercisePickerItemProps {
  item: Exercise
  isSelected: boolean
  onSelect: (exercise: Exercise) => void
}

export function ExercisePickerItem({
  item,
  isSelected,
  onSelect,
}: Readonly<ExercisePickerItemProps>) {
  const mediaSrc = item.gifUrl || item.imageUrl

  return (
    <Button
      type="button"
      variant="plain"
      onClick={() => onSelect(item)}
      className={cn(
        'group flex w-full items-center gap-3 rounded-xl p-2.5 text-left transition-colors duration-150',
        isSelected
          ? 'border border-line-accent-hover bg-action-accent-soft text-fg-primary shadow-xs'
          : 'border border-transparent text-fg-primary hover:border-line-subtle hover:bg-surface-card-hover'
      )}
    >
      <Flex
        align="center"
        justify="center"
        className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-line-subtle bg-surface-sunken"
      >
        {mediaSrc ? (
          <Image
            src={mediaSrc}
            alt={item.name}
            aspectRatio="1/1"
            fit="contain"
            className="h-full w-full bg-surface-card p-0.5"
            containerClassName="h-full w-full"
            fallbackIcon={<Dumbbell size={18} className="text-fg-subtle" />}
          />
        ) : (
          <Dumbbell size={18} className="text-fg-subtle" aria-hidden="true" />
        )}
      </Flex>

      <Box className="min-w-0 flex-1">
        <p
          className={cn(
            'truncate text-xs font-semibold capitalize',
            isSelected ? 'text-action-accent' : 'text-fg-primary'
          )}
        >
          {item.name}
        </p>
        <p className="mt-0.5 truncate text-[11px] text-fg-subtle">
          {item.targetMuscle?.name ?? item.bodyPart?.name ?? '—'}
          {item.equipment?.name ? ` · ${item.equipment.name}` : null}
        </p>
      </Box>

      {isSelected && (
        <Flex align="center" gap={1} className="shrink-0 text-action-accent">
          <Check size={16} aria-hidden="true" />
        </Flex>
      )}
    </Button>
  )
}
