import { Button } from '@/components/ui/actions'
import { PageEmptyState, PageSkeleton } from '@/components/ui/layout'
import { Pencil } from 'lucide-react'
import { ExerciseCard } from '@/components/workout/ExerciseUI'
import type { useTrainerExercises } from './useTrainerExercises'

interface ExerciseGridProps {
  ex: ReturnType<typeof useTrainerExercises>
}

export function ExerciseGrid({ ex }: Readonly<ExerciseGridProps>) {
  const { t, loading, filtered, openEdit } = ex
  return (
    <>
      {loading ? (
        <PageSkeleton rows={6} />
      ) : filtered.length === 0 ? (
        <PageEmptyState title={t('exercises.notFound')} description={t('exercises.notFoundDesc')} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((exercise) => (
            <ExerciseCard
              key={exercise.exerciseId}
              exercise={exercise}
              action={
                /^\d+$/.test(exercise.exerciseId) ? (
                  <Button
                    variant="icon"
                    onClick={() => openEdit(exercise)}
                    aria-label={t('exercises.editAriaLabel', { name: exercise.name })}
                  >
                    <Pencil size={15} />
                  </Button>
                ) : undefined
              }
            />
          ))}
        </div>
      )}
    </>
  )
}
