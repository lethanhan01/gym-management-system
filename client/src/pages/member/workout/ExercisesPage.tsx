import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Dumbbell } from 'lucide-react'
import { Button } from '@/components/ui/actions'
import { DescriptionList, Image } from '@/components/ui/data-display'
import { SearchToolbar } from '@/components/ui/forms'
import { Box, Grid, Page, PageEmptyState, PageErrorState, PageHeader, PageSkeleton } from '@/components/ui/layout'
import { Modal } from '@/components/ui/overlay'
import { Text } from '@/components/ui/typography'
import workoutService, {
  type Exercise,
  type ExerciseBodyPart,
  type ExerciseMuscle,
  type ExerciseEquipment,
} from '@/services/workout.service'
import { getApiError } from '@/lib/api-error'
import { ExerciseCard, ExerciseFilterDropdown } from '@/components/workout/ExerciseUI'
import { filterExercises } from '@/components/workout/exercise-data'

export default function MemberExercisesPage() {
  const { t } = useTranslation('member')
  const navigate = useNavigate()

  const [exercises, setExercises] = useState<Exercise[]>([])
  const [bodyParts, setBodyParts] = useState<ExerciseBodyPart[]>([])
  const [muscles, setMuscles] = useState<ExerciseMuscle[]>([])
  const [equipments, setEquipments] = useState<ExerciseEquipment[]>([])

  const [search, setSearch] = useState('')
  const [bodyPartId, setBodyPartId] = useState<number | undefined>()
  const [targetMuscleId, setTargetMuscleId] = useState<number | undefined>()
  const [equipmentId, setEquipmentId] = useState<number | undefined>()

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [detail, setDetail] = useState<Exercise | null>(null)

  // Filter popup
  const [showPopup, setShowPopup] = useState(false)
  const [draftBodyPartId, setDraftBodyPartId] = useState<number | undefined>()
  const [draftTargetMuscleId, setDraftTargetMuscleId] = useState<number | undefined>()
  const [draftEquipmentId, setDraftEquipmentId] = useState<number | undefined>()

  const loadLookups = useCallback(async () => {
    try {
      const [bp, mu, eq] = await Promise.all([
        workoutService.getBodyParts(),
        workoutService.getMuscles(),
        workoutService.getEquipments(),
      ])
      setBodyParts(bp)
      setMuscles(mu)
      setEquipments(eq)
    } catch (err) {
      console.error('Failed to load lookups', err)
    }
  }, [])

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const result = await workoutService.getExercises({
        bodyPartId,
        targetMuscleId,
        equipmentId,
        q: search || undefined,
        pageSize: 100,
      })
      setExercises(result.data)
    } catch (err) {
      setError(getApiError(err, t('workout.exercises.errorLoad')))
    } finally {
      setLoading(false)
    }
  }, [bodyPartId, targetMuscleId, equipmentId, search, t])

  useEffect(() => {
    void loadLookups()
  }, [loadLookups])

  useEffect(() => {
    void load()
  }, [load])

  const filtered = filterExercises(
    exercises,
    search,
    bodyPartId,
    targetMuscleId,
    equipmentId
  )

  const activeCount = [bodyPartId, targetMuscleId, equipmentId].filter((v) => v !== undefined).length

  function openPopup() {
    setDraftBodyPartId(bodyPartId)
    setDraftTargetMuscleId(targetMuscleId)
    setDraftEquipmentId(equipmentId)
    setShowPopup(true)
  }

  function applyFilter() {
    setBodyPartId(draftBodyPartId)
    setTargetMuscleId(draftTargetMuscleId)
    setEquipmentId(draftEquipmentId)
    setShowPopup(false)
  }

  const renderExerciseContent = () => {
    if (loading) {
      return <PageSkeleton rows={6} />
    }
    if (filtered.length === 0) {
      return (
        <PageEmptyState
          title={t('workout.exercises.emptyTitle')}
          description={t('workout.exercises.emptyDescription')}
        />
      )
    }
    return (
      <Grid
        as="section"
        aria-label={t('workout.exercises.pageTitle')}
        cols={1}
        smCols={2}
        lgCols={3}
        xlCols={4}
        gap={4}
      >
        {filtered.map((exercise) => (
          <ExerciseCard
            key={exercise.exerciseId}
            exercise={exercise}
            onClick={() => setDetail(exercise)}
          />
        ))}
      </Grid>
    )
  }

  return (
    <Page>
      <PageHeader
        eyebrow={t('workout.exercises.eyebrow')}
        title={t('workout.exercises.pageTitle')}
        description={t('workout.exercises.description')}
        actions={
          <Button
            variant="primary"
            onClick={() => navigate('/member/workout/builder')}
            leftIcon={<Dumbbell size={15} />}
          >
            {t('workout.exercises.buttonOpenBuilder')}
          </Button>
        }
      />

      <main className="space-y-6">
        {/* Search + filter */}
        <SearchToolbar
          value={search}
          onChange={setSearch}
          placeholder={t('workout.exercises.searchPlaceholder')}
          layout="row"
          filters={
            <ExerciseFilterDropdown
              open={showPopup}
              onOpenChange={(open) => {
                if (open) openPopup()
                else setShowPopup(false)
              }}
              activeCount={activeCount}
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
              onApply={applyFilter}
            />
          }
        />

        {error ? <PageErrorState message={error} onRetry={load} /> : null}

        {renderExerciseContent()}
      </main>

      {/* Detail modal */}
      {detail ? (
        <Modal
          open={Boolean(detail)}
          onClose={() => setDetail(null)}
          title={detail.name}
          size="lg"
          footer={
            <>
              <Button
                variant="secondary"
                onClick={() => setDetail(null)}
              >
                {t('workout.exercises.buttonClose')}
              </Button>
              <Button
                variant="primary"
                onClick={() => {
                  setDetail(null)
                  navigate('/member/workout/builder')
                }}
                leftIcon={<Dumbbell size={14} />}
              >
                {t('workout.exercises.buttonAddToBuilder')}
              </Button>
            </>
          }
        >
          {detail.gifUrl || detail.imageUrl ? (
            <Image
              src={detail.gifUrl || detail.imageUrl}
              alt={t('workout.exercises.imageAlt', { name: detail.name })}
              aspectRatio="16/9"
              fit="contain"
              radius="xl"
              className="max-h-64 sm:max-h-80 p-2 sm:p-3"
              containerClassName="mb-4 border border-border-subtle"
            />
          ) : null}

          <Text as="p" variant="overline" tone="accent" className="mb-2">
            {detail.targetMuscle?.name ?? '—'}
          </Text>

          {detail.description ? (
            <Text as="p" variant="body" size="sm" tone="neutral" className="mb-4 leading-7">
              {detail.description}
            </Text>
          ) : null}

          {detail.instructions && detail.instructions.length > 0 ? (
            <Box className="max-h-48 overflow-y-auto pr-2 mb-4">
              <Text as="p" size="sm" weight="semibold" className="mb-2 text-fg-primary">
                {t('workout.exercises.fieldInstructions', 'Instructions')}
              </Text>
              <ol className="list-decimal space-y-1.5 pl-5 text-sm leading-6 text-fg-secondary">
                {detail.instructions.map((step) => (
                  <li key={step} className="pl-1">
                    {step}
                  </li>
                ))}
              </ol>
            </Box>
          ) : null}

          <DescriptionList
            layout="grid"
            columns={2}
            gap="md"
            className="mt-2"
            items={[
              {
                id: 'detail-body-part',
                term: t('workout.exercises.fieldBodyPart', 'Body Part'),
                details: detail.bodyPart?.name ?? '—',
              },
              {
                id: 'detail-equipment',
                term: t('workout.exercises.fieldEquipment', 'Equipment'),
                details: detail.equipment?.name ?? t('workout.exercises.equipmentNone', 'None'),
              },
            ]}
          />
        </Modal>
      ) : null}
    </Page>
  )
}

