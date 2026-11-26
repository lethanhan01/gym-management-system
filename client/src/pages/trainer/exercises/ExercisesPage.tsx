import { Button } from '@/components/ui/actions'
import { Page, PageErrorState, PageHeader } from '@/components/ui/layout'
import { Plus } from 'lucide-react'
import { ExerciseFiltersBar } from './ExerciseFiltersBar'
import { ExerciseFormModal } from './ExerciseFormModal'
import { ExerciseGrid } from './ExerciseGrid'
import { useTrainerExercises } from './useTrainerExercises'

export default function ExercisesPage() {
  const ex = useTrainerExercises()
  const { t, error, load, openCreate } = ex

  return (
    <Page>
      <PageHeader
        eyebrow={t('exercises.eyebrow')}
        title={t('exercises.title')}
        description={t('exercises.description')}
        actions={
          <Button variant="primary" onClick={openCreate}>
            <Plus size={16} /> {t('exercises.addButton')}
          </Button>
        }
      />
      <ExerciseFiltersBar ex={ex} />
      {error && <PageErrorState message={error} onRetry={load} />}
      <ExerciseGrid ex={ex} />
      <ExerciseFormModal ex={ex} />
    </Page>
  )
}
