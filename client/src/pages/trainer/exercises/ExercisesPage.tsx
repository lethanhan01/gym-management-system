import { FormEvent, useCallback, useEffect, useState, useMemo } from 'react'
import { Button, SubmitButton } from '@/components/ui/actions'
import { Form, FormField, Input, SearchToolbar, Select, Textarea } from '@/components/ui/forms'
import { Page, PageEmptyState, PageErrorState, PageHeader, PageSkeleton } from '@/components/ui/layout'
import { Modal } from '@/components/ui/overlay'
import { useTranslation } from 'react-i18next'
import { Pencil, Plus, X } from 'lucide-react'
import { getApiError } from '@/lib/api-error'
import workoutService from '@/services/workout.service'
import type { Exercise, ExerciseBodyPart, ExerciseMuscle, ExerciseEquipment } from '@/types/workout'
import { ExerciseCard, ExerciseFilterDropdown } from '@/components/workout/ExerciseUI'
import { filterExercises } from '@/components/workout/exercise-data'

export default function ExercisesPage() {
  const { t } = useTranslation('trainer')
  const { t: tm } = useTranslation('member')

  const [exercises, setExercises] = useState<Exercise[]>([])
  const [bodyParts, setBodyParts] = useState<ExerciseBodyPart[]>([])
  const [muscles, setMuscles] = useState<ExerciseMuscle[]>([])
  const [equipments, setEquipments] = useState<ExerciseEquipment[]>([])

  const [search, setSearch] = useState('')
  const [bodyPartId, setBodyPartId] = useState<number | ''>('')
  const [targetMuscleId, setTargetMuscleId] = useState<number | ''>('')
  const [equipmentId, setEquipmentId] = useState<number | ''>('')

  // Filter popup
  const [filterOpen, setFilterOpen] = useState(false)
  const [draftBodyPartId, setDraftBodyPartId] = useState<number | ''>('')
  const [draftTargetMuscleId, setDraftTargetMuscleId] = useState<number | ''>('')
  const [draftEquipmentId, setDraftEquipmentId] = useState<number | ''>('')

  const activeCount = [bodyPartId, targetMuscleId, equipmentId].filter(v => v !== '').length

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Exercise | null>(null)
  const [submitting, setSubmitting] = useState(false)
  
  const [name, setName] = useState('')
  const [formBodyPartId, setFormBodyPartId] = useState<number | ''>('')
  const [formTargetMuscleId, setFormTargetMuscleId] = useState<number | ''>('')
  const [formEquipmentId, setFormEquipmentId] = useState<number | ''>('')
  const [description, setDescription] = useState('')
  const [instructions, setInstructions] = useState<Array<{ id: string; text: string }>>([{ id: crypto.randomUUID(), text: '' }])
  const [imageUrl, setImageUrl] = useState('')
  const [gifUrl, setGifUrl] = useState('')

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
        bodyPartId: bodyPartId !== '' ? bodyPartId : undefined,
        targetMuscleId: targetMuscleId !== '' ? targetMuscleId : undefined,
        equipmentId: equipmentId !== '' ? equipmentId : undefined,
        q: search || undefined,
        pageSize: 100,
      })
      setExercises(result.data)
    } catch (err) {
      setError(getApiError(err, t('exercises.error.loadFailed')))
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

  const filtered = useMemo(() => filterExercises(
    exercises,
    search,
    bodyPartId !== '' ? bodyPartId : undefined,
    targetMuscleId !== '' ? targetMuscleId : undefined,
    equipmentId !== '' ? equipmentId : undefined
  ), [exercises, search, bodyPartId, targetMuscleId, equipmentId])

  function openCreate() {
    setEditing(null)
    setName('')
    setFormBodyPartId('')
    setFormTargetMuscleId('')
    setFormEquipmentId('')
    setDescription('')
    setInstructions([{ id: crypto.randomUUID(), text: '' }])
    setImageUrl('')
    setGifUrl('')
    setModalOpen(true)
  }

  function openEdit(exercise: Exercise) {
    setEditing(exercise)
    setName(exercise.name)
    setFormBodyPartId(exercise.bodyPartId ?? '')
    setFormTargetMuscleId(exercise.targetMuscleId ?? '')
    setFormEquipmentId(exercise.equipmentId ?? '')
    setDescription(exercise.description ?? '')
    setInstructions(
      exercise.instructions?.length
        ? exercise.instructions.map((text) => ({ id: crypto.randomUUID(), text }))
        : [{ id: crypto.randomUUID(), text: '' }]
    )
    setImageUrl(exercise.imageUrl ?? '')
    setGifUrl(exercise.gifUrl ?? '')
    setModalOpen(true)
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    setSubmitting(true)
    setError(null)
    const cleanedInstructions = instructions.map((s) => s.text.trim()).filter(Boolean)
    const payload = {
      name: name.trim(),
      bodyPartId: formBodyPartId !== '' ? formBodyPartId : undefined,
      targetMuscleId: formTargetMuscleId !== '' ? formTargetMuscleId : undefined,
      equipmentId: formEquipmentId !== '' ? formEquipmentId : undefined,
      description: description.trim() || undefined,
      instructions: cleanedInstructions.length > 0 ? cleanedInstructions : undefined,
      imageUrl: imageUrl.trim() || undefined,
      gifUrl: gifUrl.trim() || undefined,
    }
    try {
      if (editing) await workoutService.updateExercise(editing.exerciseId, payload)
      else await workoutService.createExercise(payload)
      setModalOpen(false)
      await load()
    } catch (err) {
      setError(getApiError(err, t('exercises.error.saveFailed')))
    } finally {
      setSubmitting(false)
    }
  }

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
              if ('targetMuscleId' in fields)
                setDraftTargetMuscleId(fields.targetMuscleId ?? '')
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
      {error && <PageErrorState message={error} onRetry={load} />}
      {loading ? (
        <PageSkeleton rows={6} />
      ) : filtered.length === 0 ? (
        <PageEmptyState
          title={t('exercises.notFound')}
          description={t('exercises.notFoundDesc')}
        />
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
      <Modal
        open={modalOpen}
        title={editing ? t('exercises.modal.editTitle') : t('exercises.modal.createTitle')}
        onClose={() => setModalOpen(false)}
        footer={
          <>
            <Button
              variant="outline-white"
              onClick={() => setModalOpen(false)}
            >
              {t('exercises.modal.cancel')}
            </Button>
            <SubmitButton form="exercise-form" loading={submitting} disabled={!name.trim()}>
              {t('exercises.modal.submit')}
            </SubmitButton>
          </>
        }
      >
        <Form id="exercise-form" className="space-y-4" noValidate onSubmit={submit}>
          <FormField label={t('exercises.modal.fieldName')} htmlFor="exercise-name" fullWidth required>
            <Input
              id="exercise-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              minLength={1}
              maxLength={100}
              required
              autoFocus
            />
          </FormField>
          <label htmlFor="exercise-body-part" className="block space-y-2">
            <span className="rogym-field-label">{tm('workout.exercises.fieldBodyPart', 'Body Part')}</span>
            <Select
              id="exercise-body-part"
              ariaLabel={tm('workout.exercises.fieldBodyPart', 'Body Part')}
              value={String(formBodyPartId)}
              onValueChange={(val) => setFormBodyPartId(val ? Number(val) : '')}
              options={[
                { value: '', label: '—' },
                ...bodyParts.map((item) => ({ value: String(item.bodyPartId), label: item.name })),
              ]}
            />
          </label>
          <div className="grid gap-4 md:grid-cols-2">
            <label htmlFor="exercise-target-muscle" className="block space-y-2">
              <span className="rogym-field-label">{tm('workout.exercises.fieldTargetMuscle', 'Target Muscle')}</span>
              <Select
                id="exercise-target-muscle"
                ariaLabel={tm('workout.exercises.fieldTargetMuscle', 'Target Muscle')}
                value={String(formTargetMuscleId)}
                onValueChange={(val) => setFormTargetMuscleId(val ? Number(val) : '')}
                options={[
                  { value: '', label: '—' },
                  ...muscles.map((item) => ({ value: String(item.muscleId), label: item.name })),
                ]}
              />
            </label>
            <label htmlFor="exercise-equipment" className="block space-y-2">
              <span className="rogym-field-label">{tm('workout.exercises.fieldEquipment', 'Equipment')}</span>
              <Select
                id="exercise-equipment"
                ariaLabel={tm('workout.exercises.fieldEquipment', 'Equipment')}
                value={String(formEquipmentId)}
                onValueChange={(val) => setFormEquipmentId(val ? Number(val) : '')}
                options={[
                  { value: '', label: '—' },
                  ...equipments.map((item) => ({ value: String(item.equipmentId), label: item.name })),
                ]}
              />
            </label>
          </div>
          <FormField label={t('exercises.modal.fieldDescription')} htmlFor="exercise-description" fullWidth>
            <Textarea
              id="exercise-description"
              className="min-h-28"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
          </FormField>
          <div className="block space-y-2">
            <span className="rogym-field-label">{tm('workout.exercises.fieldInstructions', 'Instructions')}</span>
            <div className="space-y-2">
              {instructions.map((step, idx) => (
                <div key={step.id} className="flex gap-2">
                  <Input
                    aria-label={`${tm('workout.exercises.fieldInstructions', 'Instructions')} ${idx + 1}`}
                    className="flex-1"
                    value={step.text}
                    onChange={(e) => {
                      const newInst = [...instructions]
                      newInst[idx] = { ...step, text: e.target.value }
                      setInstructions(newInst)
                    }}
                    placeholder={`Step ${idx + 1}`}
                  />
                  <Button
                    variant="outline-white"
                    className="px-2 shrink-0"
                    onClick={() => {
                      const newInst = instructions.filter((item) => item.id !== step.id)
                      setInstructions(newInst)
                    }}
                  >
                    <X size={15} />
                  </Button>
                </div>
              ))}
            </div>
            <Button
              variant="outline-white"
              size="sm"
              leftIcon={<Plus size={14} />}
              className="mt-2 w-full justify-center"
              onClick={() => setInstructions([...instructions, { id: crypto.randomUUID(), text: '' }])}
            >
              Add Step
            </Button>
          </div>
          <FormField label={t('exercises.modal.fieldImageUrl', 'Image URL')} htmlFor="exercise-image-url" fullWidth>
            <Input
              id="exercise-image-url"
              value={imageUrl}
              onChange={(event) => setImageUrl(event.target.value)}
              maxLength={1000}
              placeholder="https://example.com/images/squat.jpg"
            />
          </FormField>
          <FormField label={t('exercises.modal.fieldGifUrl')} htmlFor="exercise-gif-url" fullWidth>
            <Input
              id="exercise-gif-url"
              value={gifUrl}
              onChange={(event) => setGifUrl(event.target.value)}
              maxLength={1000}
              placeholder="https://example.com/gifs/squat.gif"
            />
          </FormField>
        </Form>
      </Modal>
    </Page>
  )
}
