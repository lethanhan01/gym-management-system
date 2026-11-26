import { SearchToolbar } from '@/components/ui/forms'
import { ExerciseFilterDropdown } from '@/components/workout/ExerciseUI'
import type { useTrainerExercises } from './useTrainerExercises'

interface ExerciseFiltersBarProps {
  ex: ReturnType<typeof useTrainerExercises>
}

export function ExerciseFiltersBar({ ex }: Readonly<ExerciseFiltersBarProps>) {
  const {
    t,
    search,
    setSearch,
    bodyPartId,
    setBodyPartId,
    targetMuscleId,
    setTargetMuscleId,
    equipmentId,
    setEquipmentId,
    filterOpen,
    setFilterOpen,
    draftBodyPartId,
    setDraftBodyPartId,
    draftTargetMuscleId,
    setDraftTargetMuscleId,
    draftEquipmentId,
    setDraftEquipmentId,
    activeCount,
    bodyParts,
    muscles,
    equipments,
  } = ex
  return (
    <SearchToolbar
      value={search}
      onChange={setSearch}
      placeholder={t('exercises.searchPlaceholder')}
      layout="row"
      filters={
        <ExerciseFilterDropdown
          open={filterOpen}
          onOpenChange={(open) => {
            if (open) {
              setDraftBodyPartId(bodyPartId)
              setDraftTargetMuscleId(targetMuscleId)
              setDraftEquipmentId(equipmentId)
              setFilterOpen(true)
            } else {
              setFilterOpen(false)
            }
          }}
          activeCount={activeCount}
          bodyPartId={draftBodyPartId !== '' ? draftBodyPartId : undefined}
          targetMuscleId={draftTargetMuscleId !== '' ? draftTargetMuscleId : undefined}
          equipmentId={draftEquipmentId !== '' ? draftEquipmentId : undefined}
          bodyParts={bodyParts}
          muscles={muscles}
          equipments={equipments}
          onChange={(fields) => {
            if ('bodyPartId' in fields) setDraftBodyPartId(fields.bodyPartId ?? '')
            if ('targetMuscleId' in fields) setDraftTargetMuscleId(fields.targetMuscleId ?? '')
            if ('equipmentId' in fields) setDraftEquipmentId(fields.equipmentId ?? '')
          }}
          onApply={() => {
            setBodyPartId(draftBodyPartId)
            setTargetMuscleId(draftTargetMuscleId)
            setEquipmentId(draftEquipmentId)
            setFilterOpen(false)
          }}
        />
      }
    />
  )
}
