import { FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Plus, X } from 'lucide-react'
import { Button, SubmitButton } from '@/components/ui/actions'
import { Form, FormField, Input, Select, Textarea } from '@/components/ui/forms'
import { Modal } from '@/components/ui/overlay'
import type {
  Exercise,
  ExerciseBodyPart,
  ExerciseEquipment,
  ExerciseMuscle,
} from '@/services/workout.service'

export interface InstructionStep {
  id: string
  text: string
}

interface ExerciseFormModalProps {
  open: boolean
  editing: Exercise | null
  name: string
  setName: (name: string) => void
  formBodyPartId: number | ''
  setFormBodyPartId: (id: number | '') => void
  formTargetMuscleId: number | ''
  setFormTargetMuscleId: (id: number | '') => void
  formEquipmentId: number | ''
  setFormEquipmentId: (id: number | '') => void
  description: string
  setDescription: (desc: string) => void
  instructions: InstructionStep[]
  setInstructions: (steps: InstructionStep[]) => void
  imageUrl: string
  setImageUrl: (url: string) => void
  gifUrl: string
  setGifUrl: (url: string) => void
  bodyParts: ExerciseBodyPart[]
  muscles: ExerciseMuscle[]
  equipments: ExerciseEquipment[]
  submitting: boolean
  onClose: () => void
  onSubmit: (event: FormEvent) => void
}

export function ExerciseFormModal({
  open,
  editing,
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
  bodyParts,
  muscles,
  equipments,
  submitting,
  onClose,
  onSubmit,
}: Readonly<ExerciseFormModalProps>) {
  const { t } = useTranslation('trainer')
  const { t: tm } = useTranslation('member')

  return (
    <Modal
      open={open}
      title={editing ? t('exercises.modal.editTitle') : t('exercises.modal.createTitle')}
      onClose={onClose}
      footer={
        <>
          <Button
            variant="outline-white"
            onClick={onClose}
          >
            {t('exercises.modal.cancel')}
          </Button>
          <SubmitButton form="exercise-form" loading={submitting} disabled={!name.trim()}>
            {t('exercises.modal.submit')}
          </SubmitButton>
        </>
      }
    >
      <Form id="exercise-form" className="space-y-4" noValidate onSubmit={onSubmit}>
        <FormField label={t('exercises.modal.fieldName')} fullWidth required>
          <Input
            aria-label={t('exercises.modal.fieldName')}
            value={name}
            onChange={(event) => setName(event.target.value)}
            minLength={1}
            maxLength={100}
            required
            autoFocus
          />
        </FormField>
        <label className="block space-y-2">
          <span className="rogym-field-label">{tm('workout.exercises.fieldBodyPart', 'Body Part')}</span>
          <Select
            aria-label={tm('workout.exercises.fieldBodyPart', 'Body Part')}
            value={String(formBodyPartId)}
            onValueChange={(val) => setFormBodyPartId(val ? Number(val) : '')}
            options={[
              { value: '', label: '—' },
              ...bodyParts.map((item) => ({ value: String(item.bodyPartId), label: item.name })),
            ]}
          />
        </label>
        <div className="grid gap-4 md:grid-cols-2">
          <label className="block space-y-2">
            <span className="rogym-field-label">{tm('workout.exercises.fieldTargetMuscle', 'Target Muscle')}</span>
            <Select
              aria-label={tm('workout.exercises.fieldTargetMuscle', 'Target Muscle')}
              value={String(formTargetMuscleId)}
              onValueChange={(val) => setFormTargetMuscleId(val ? Number(val) : '')}
              options={[
                { value: '', label: '—' },
                ...muscles.map((item) => ({ value: String(item.muscleId), label: item.name })),
              ]}
            />
          </label>
          <label className="block space-y-2">
            <span className="rogym-field-label">{tm('workout.exercises.fieldEquipment', 'Equipment')}</span>
            <Select
              aria-label={tm('workout.exercises.fieldEquipment', 'Equipment')}
              value={String(formEquipmentId)}
              onValueChange={(val) => setFormEquipmentId(val ? Number(val) : '')}
              options={[
                { value: '', label: '—' },
                ...equipments.map((item) => ({ value: String(item.equipmentId), label: item.name })),
              ]}
            />
          </label>
        </div>
        <FormField label={t('exercises.modal.fieldDescription')} fullWidth>
          <Textarea
            aria-label={t('exercises.modal.fieldDescription')}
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
                  aria-label={`Step ${idx + 1}`}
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
        <FormField label={t('exercises.modal.fieldImageUrl', 'Image URL')} fullWidth>
          <Input
            aria-label={t('exercises.modal.fieldImageUrl', 'Image URL')}
            value={imageUrl}
            onChange={(event) => setImageUrl(event.target.value)}
            maxLength={1000}
            placeholder="https://example.com/images/squat.jpg"
          />
        </FormField>
        <FormField label={t('exercises.modal.fieldGifUrl')} fullWidth>
          <Input
            aria-label={t('exercises.modal.fieldGifUrl')}
            value={gifUrl}
            onChange={(event) => setGifUrl(event.target.value)}
            maxLength={1000}
            placeholder="https://example.com/gifs/squat.gif"
          />
        </FormField>
      </Form>
    </Modal>
  )
}
