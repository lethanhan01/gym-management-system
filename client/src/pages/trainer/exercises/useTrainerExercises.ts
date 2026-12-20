import { FormEvent, useCallback, useEffect, useState, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { getApiError } from '@/lib/api-error'
import workoutService from '@/services/workout.service'
import type { Exercise, ExerciseBodyPart, ExerciseMuscle, ExerciseEquipment } from '@/types/workout'
import { filterExercises } from '@/components/workout/exercise-data'

export function useTrainerExercises() {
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

  const activeCount = [bodyPartId, targetMuscleId, equipmentId].filter((v) => v !== '').length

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
  const [instructions, setInstructions] = useState<Array<{ id: string; text: string }>>([
    { id: crypto.randomUUID(), text: '' },
  ])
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

  const filtered = useMemo(
    () =>
      filterExercises(
        exercises,
        search,
        bodyPartId !== '' ? bodyPartId : undefined,
        targetMuscleId !== '' ? targetMuscleId : undefined,
        equipmentId !== '' ? equipmentId : undefined
      ),
    [exercises, search, bodyPartId, targetMuscleId, equipmentId]
  )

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

  return {
    t,
    tm,
    exercises,
    bodyParts,
    muscles,
    equipments,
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
    loading,
    error,
    load,
    modalOpen,
    setModalOpen,
    editing,
    submitting,
    name,
    setName,
    formBodyPartId,
    setFormBodyPartId,
    formTargetMuscleId,
    setFormTargetMuscleId,
    formEquipmentId,
    setFormEquipmentId,
    description,
    setDescription,
    instructions,
    setInstructions,
    imageUrl,
    setImageUrl,
    gifUrl,
    setGifUrl,
    filtered,
    openCreate,
    openEdit,
    submit,
  }
}
