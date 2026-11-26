import { memo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Dumbbell, Loader2 } from 'lucide-react'
import type { Exercise } from '@/types/workout'
import { useExerciseMetadataQuery } from '@/hooks/queries/useExerciseMetadataQuery'
import { Button } from '@/components/ui/actions'
import { SearchToolbar } from '@/components/ui/forms'
import { Box, Flex } from '@/components/ui/layout'
import { ExerciseFilterDropdown } from '@/components/workout/ExerciseUI'
import { cn } from '@/utils/cn'
import { ExercisePickerItem } from './ExercisePickerItem'
import { ExercisePickerPreview } from './ExercisePickerPreview'
import { useExerciseSearch } from './useExerciseSearch'

export interface ExerciseSearchPickerProps {
  selectedExerciseId?: string | null
  selectedExercise?: Exercise | null
  onSelectExercise: (exercise: Exercise) => void
  className?: string
  listMaxHeight?: string
  showPreview?: boolean
}

export const ExerciseSearchPicker = memo(function ExerciseSearchPicker({
  selectedExerciseId,
  selectedExercise,
  onSelectExercise,
  className,
  listMaxHeight = 'max-h-60',
  showPreview = true,
}: ExerciseSearchPickerProps) {
  const { t } = useTranslation(['trainer', 'member', 'common'])
  const [search, setSearch] = useState('')
  const [bodyPartId, setBodyPartId] = useState<number | undefined>()
  const [targetMuscleId, setTargetMuscleId] = useState<number | undefined>()
  const [equipmentId, setEquipmentId] = useState<number | undefined>()

  const [filterOpen, setFilterOpen] = useState(false)
  const [draftBodyPartId, setDraftBodyPartId] = useState<number | undefined>()
  const [draftTargetMuscleId, setDraftTargetMuscleId] = useState<number | undefined>()
  const [draftEquipmentId, setDraftEquipmentId] = useState<number | undefined>()

  const { data: metadata } = useExerciseMetadataQuery()
  const bodyParts = metadata?.bodyParts ?? []
  const muscles = metadata?.muscles ?? []
  const equipments = metadata?.equipments ?? []

  const {
    exercises,
    page,
    totalPages,
    totalCount,
    loading,
    loadingMore,
    handleLoadMore,
  } = useExerciseSearch({
    search,
    bodyPartId,
    targetMuscleId,
    equipmentId,
  })

  const activeFilterCount = [bodyPartId, targetMuscleId, equipmentId].filter(
    (v) => v !== undefined
  ).length

  const effectiveSelectedId = selectedExercise?.exerciseId ?? selectedExerciseId

  const renderExerciseListContent = () => {
    if (loading && exercises.length === 0) {
      return (
        <Flex direction="column" align="center" justify="center" className="py-8 text-center text-xs text-fg-subtle">
          <Loader2 className="mb-2 h-5 w-5 animate-spin text-[var(--rogym-teal)]" aria-hidden="true" />
          <p>{t('plans.builder.exerciseModal.loading', { defaultValue: 'Đang tải bài tập...' })}</p>
        </Flex>
      )
    }

    if (exercises.length === 0) {
      return (
        <Flex direction="column" align="center" justify="center" className="py-8 text-center text-xs text-fg-subtle">
          <Dumbbell className="mb-2 h-7 w-7 opacity-40" aria-hidden="true" />
          <p>
            {t('plans.builder.exerciseModal.notFound', {
              defaultValue: 'Không tìm thấy bài tập phù hợp',
            })}
          </p>
        </Flex>
      )
    }

    return (
      <>
        {exercises.map((item) => (
          <ExercisePickerItem
            key={item.exerciseId}
            item={item}
            isSelected={effectiveSelectedId === item.exerciseId}
            onSelect={onSelectExercise}
          />
        ))}

        {page < totalPages && (
          <Box className="pt-2 text-center">
            <Button
              type="button"
              variant="outline-white"
              size="sm"
              fullWidth
              disabled={loadingMore}
              onClick={handleLoadMore}
              className="text-xs"
            >
              {loadingMore ? (
                <>
                  <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  {t('plans.builder.exerciseModal.loading', {
                    defaultValue: 'Đang tải thêm...',
                  })}
                </>
              ) : (
                t('plans.builder.exerciseModal.loadMore', {
                  defaultValue: 'Tải thêm bài tập',
                })
              )}
            </Button>
          </Box>
        )}
      </>
    )
  }

  return (
    <section className={cn('space-y-3', className)}>
      <SearchToolbar
        variant="plain"
        layout="row"
        value={search}
        onChange={setSearch}
        debounceMs={300}
        loading={loading}
        placeholder={t('plans.builder.exerciseModal.searchPlaceholder', {
          defaultValue: 'Tìm theo tên bài tập...',
        })}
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
            activeCount={activeFilterCount}
            bodyPartId={draftBodyPartId}
            targetMuscleId={draftTargetMuscleId}
            equipmentId={draftEquipmentId}
            bodyParts={bodyParts}
            muscles={muscles}
            equipments={equipments}
            onChange={(fields) => {
              if ('bodyPartId' in fields) setDraftBodyPartId(fields.bodyPartId)
              if ('targetMuscleId' in fields) setDraftTargetMuscleId(fields.targetMuscleId)
              if ('equipmentId' in fields) setDraftEquipmentId(fields.equipmentId)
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

      <Flex align="center" justify="between" className="px-1 text-xs text-fg-subtle">
        <p>
          {loading
            ? t('plans.builder.exerciseModal.loading', { defaultValue: 'Đang tải bài tập...' })
            : t('plans.builder.exerciseModal.resultsCount', {
                defaultValue: 'Hiển thị {{count}} / {{total}} bài tập',
                count: exercises.length,
                total: totalCount,
              })}
        </p>
        {activeFilterCount > 0 && (
          <Button
            type="button"
            variant="text-accent"
            size="compact"
            onClick={() => {
              setBodyPartId(undefined)
              setTargetMuscleId(undefined)
              setEquipmentId(undefined)
            }}
            className="text-xs text-[var(--rogym-teal)] hover:underline p-0 h-auto border-0"
          >
            {t('button.clearFilter', { defaultValue: 'Xóa bộ lọc' })}
          </Button>
        )}
      </Flex>

      <Box
        className={cn(
          'space-y-1.5 overflow-y-auto rounded-xl border border-white/10 bg-white/[0.02] p-2',
          listMaxHeight
        )}
      >
        {renderExerciseListContent()}
      </Box>

      {showPreview && selectedExercise && (
        <ExercisePickerPreview selectedExercise={selectedExercise} />
      )}
    </section>
  )
})
