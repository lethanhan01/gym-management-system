import { Check, Dumbbell } from 'lucide-react'
import type { Exercise } from '@/services/workout.service'
import { Button } from '@/components/ui/actions'
import { Image } from '@/components/ui/data-display'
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
          ? 'border border-[var(--rogym-teal)]/60 bg-[var(--rogym-teal)]/15 text-white shadow-xs'
          : 'border border-transparent text-white/90 hover:border-white/10 hover:bg-white/[0.05]'
      )}
    >
      <div className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-white/10 bg-black/40">
        {mediaSrc ? (
          <Image
            src={mediaSrc}
            alt={item.name}
            aspectRatio="1/1"
            fit="contain"
            className="h-full w-full bg-white p-0.5"
            containerClassName="h-full w-full"
            fallbackIcon={<Dumbbell size={18} className="text-fg-subtle" />}
          />
        ) : (
          <Dumbbell size={18} className="text-fg-subtle" aria-hidden="true" />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <p
          className={cn(
            'truncate text-xs font-semibold capitalize',
            isSelected ? 'text-[var(--rogym-teal)]' : 'text-white'
          )}
        >
          {item.name}
        </p>
        <p className="mt-0.5 truncate text-[11px] text-fg-subtle">
          <span>{item.targetMuscle?.name ?? item.bodyPart?.name ?? '—'}</span>
          {item.equipment?.name && <span> · {item.equipment.name}</span>}
        </p>
      </div>

      {isSelected && (
        <div className="flex shrink-0 items-center gap-1 text-[var(--rogym-teal)]">
          <Check size={16} aria-hidden="true" />
        </div>
      )}
    </Button>
  )
}
