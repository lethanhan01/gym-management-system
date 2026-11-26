import { Button, SubmitButton } from '@/components/ui/actions'
import { Form, FormField, Input, Select, Textarea } from '@/components/ui/forms'
import { Box, Flex, Grid } from '@/components/ui/layout'
import { Modal } from '@/components/ui/overlay'
import { Text } from '@/components/ui/typography'
import { Plus, X } from 'lucide-react'
import type { useTrainerExercises } from './useTrainerExercises'

interface ExerciseFormModalProps {
  ex: ReturnType<typeof useTrainerExercises>
}

export function ExerciseFormModal({ ex }: Readonly<ExerciseFormModalProps>) {
  const {
    t,
    tm,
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
    submit,
    bodyParts,
    muscles,
    equipments,
  } = ex
  return (
    <Modal
      open={modalOpen}
      title={editing ? t('exercises.modal.editTitle') : t('exercises.modal.createTitle')}
      onClose={() => setModalOpen(false)}
      footer={
        <>
          <Button variant="outline-white" onClick={() => setModalOpen(false)}>
            {t('exercises.modal.cancel')}
          </Button>
          <SubmitButton form="exercise-form" loading={submitting} disabled={!name.trim()}>
            {t('exercises.modal.submit')}
          </SubmitButton>
        </>
      }
    >
      <Form id="exercise-form" className="space-y-4" noValidate onSubmit={submit}>
        <FormField
          label={t('exercises.modal.fieldName')}
          htmlFor="exercise-name"
          fullWidth
          required
        >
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
          <Text className="rogym-field-label">
            {tm('workout.exercises.fieldBodyPart', 'Body Part')}
          </Text>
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
        <Grid gap={4} mdCols={2}>
          <label htmlFor="exercise-target-muscle" className="block space-y-2">
            <Text className="rogym-field-label">
              {tm('workout.exercises.fieldTargetMuscle', 'Target Muscle')}
            </Text>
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
            <Text className="rogym-field-label">
              {tm('workout.exercises.fieldEquipment', 'Equipment')}
            </Text>
            <Select
              id="exercise-equipment"
              ariaLabel={tm('workout.exercises.fieldEquipment', 'Equipment')}
              value={String(formEquipmentId)}
              onValueChange={(val) => setFormEquipmentId(val ? Number(val) : '')}
              options={[
                { value: '', label: '—' },
                ...equipments.map((item) => ({
                  value: String(item.equipmentId),
                  label: item.name,
                })),
              ]}
            />
          </label>
        </Grid>
        <FormField
          label={t('exercises.modal.fieldDescription')}
          htmlFor="exercise-description"
          fullWidth
        >
          <Textarea
            id="exercise-description"
            className="min-h-28"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
        </FormField>
        <Box className="block space-y-2">
          <Text className="rogym-field-label">
            {tm('workout.exercises.fieldInstructions', 'Instructions')}
          </Text>
          <Box className="space-y-2">
            {instructions.map((step, idx) => (
              <Flex key={step.id} gap={2}>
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
              </Flex>
            ))}
          </Box>
          <Button
            variant="outline-white"
            size="sm"
            leftIcon={<Plus size={14} />}
            className="mt-2 w-full justify-center"
            onClick={() =>
              setInstructions([...instructions, { id: crypto.randomUUID(), text: '' }])
            }
          >
            Add Step
          </Button>
        </Box>
        <FormField
          label={t('exercises.modal.fieldImageUrl', 'Image URL')}
          htmlFor="exercise-image-url"
          fullWidth
        >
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
  )
}
