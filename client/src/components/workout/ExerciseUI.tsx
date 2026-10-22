import { memo, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { ImageIcon } from 'lucide-react'
import type {
  Exercise,
  ExerciseBodyPart,
  ExerciseMuscle,
  ExerciseEquipment,
} from '@/services/workout.service'
import { Card, type CardAspectRatio, CardContent, CardDescription, CardMedia, CardTitle, DescriptionList } from '@/components/ui/data-display'
import { FilterDropdown, type FilterDropdownSize, Label, Select, type SelectOption } from '@/components/ui/forms'
import { Box, HStack, VStack } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'

export const ExerciseCard = memo(function ExerciseCard({
  exercise,
  action,
  onClick,
  imageAspect = '1/1',
}: {
  exercise: Exercise
  action?: ReactNode
  onClick?: () => void
  imageAspect?: string
}) {
  const { t } = useTranslation('member')
  const [isHovered, setIsHovered] = useState(false)
  const aspect = (imageAspect.replace('aspect-[', '').replace(']', '') || '1/1') as CardAspectRatio

  // Priority: When hovered and gifUrl exists -> gifUrl (animated).
  // Otherwise -> imageUrl (static poster) || gifUrl || undefined.
  const activeMediaSrc = isHovered && exercise.gifUrl
    ? exercise.gifUrl
    : (exercise.imageUrl || exercise.gifUrl || undefined)

  const metaItems = useMemo(
    () => [
      {
        id: 'body-part',
        term: t('workout.exercises.fieldBodyPart', 'Body Part'),
        details: exercise.bodyPart?.name ?? '—',
      },
      {
        id: 'equipment',
        term: t('workout.exercises.fieldEquipment', 'Equipment'),
        details: exercise.equipment?.name ?? t('workout.exercises.equipmentNone', 'None'),
      },
    ],
    [exercise.bodyPart?.name, exercise.equipment?.name, t]
  )

  return (
    <Card
      as="article"
      variant={onClick ? 'interactive' : 'compact'}
      padding="none"
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="flex flex-col overflow-hidden"
    >
      <CardMedia
        src={activeMediaSrc}
        alt={t('workout.exercises.imageAlt', { name: exercise.name })}
        aspectRatio={
          aspect === '6/4' || aspect === '16/9' || aspect === '4/3' || aspect === '1/1' || aspect === '21/9'
            ? aspect
            : '1/1'
        }
        objectFit="contain"
        className={activeMediaSrc ? 'bg-white' : undefined}
      >
        {!activeMediaSrc ? (
          <Box className="flex h-full items-center justify-center text-fg-subtle">
            <ImageIcon size={32} />
          </Box>
        ) : null}
      </CardMedia>

      <CardContent className="flex flex-1 flex-col p-4">
        <HStack align="start" justify="between" gap={3}>
          <VStack gap={1} className="min-w-0 flex-1">
            <CardTitle size="md" as="h2" className="truncate">
              {exercise.name}
            </CardTitle>
            <Text variant="overline" tone="neutral" truncate>
              {exercise.targetMuscle?.name ?? '—'}
            </Text>
          </VStack>
          {action}
        </HStack>

        <Box className="mt-3 flex-1">
          <CardDescription lineClamp={2}>
            {exercise.description ?? t('workout.exercises.noDescription')}
          </CardDescription>
        </Box>

        <DescriptionList
          layout="grid"
          columns={2}
          size="sm"
          bordered
          className="mt-4"
          items={metaItems}
        />
      </CardContent>
    </Card>
  )
})

export const ExerciseFilterDropdown = memo(function ExerciseFilterDropdown({
  open,
  onOpenChange,
  activeCount,
  bodyPartId,
  targetMuscleId,
  equipmentId,
  bodyParts,
  muscles,
  equipments,
  onChange,
  onApply,
  size,
  className,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  activeCount?: number
  bodyPartId?: number
  targetMuscleId?: number
  equipmentId?: number
  bodyParts: ExerciseBodyPart[]
  muscles: ExerciseMuscle[]
  equipments: ExerciseEquipment[]
  onChange: (fields: { bodyPartId?: number; targetMuscleId?: number; equipmentId?: number }) => void
  onApply: () => void
  size?: FilterDropdownSize
  className?: string
}) {
  const { t } = useTranslation('member')

  const bodyPartOptions: SelectOption[] = useMemo(
    () => [
      { value: '', label: t('workout.categories.all', 'All') },
      ...bodyParts.map((item) => ({ value: String(item.bodyPartId), label: item.name })),
    ],
    [bodyParts, t]
  )

  const muscleOptions: SelectOption[] = useMemo(
    () => [
      { value: '', label: t('workout.categories.all', 'All') },
      ...muscles.map((item) => ({ value: String(item.muscleId), label: item.name })),
    ],
    [muscles, t]
  )

  const equipmentOptions: SelectOption[] = useMemo(
    () => [
      { value: '', label: t('workout.categories.all', 'All') },
      ...equipments.map((item) => ({ value: String(item.equipmentId), label: item.name })),
    ],
    [equipments, t]
  )

  return (
    <FilterDropdown
      open={open}
      onOpenChange={onOpenChange}
      activeCount={activeCount}
      title={t('workout.exercises.filterTitle')}
      onApply={onApply}
      size={size}
      className={className}
    >
      <VStack gap={2}>
        <Label htmlFor="filter-body-part">
          {t('workout.exercises.fieldBodyPart', 'Body Part')}
        </Label>
        <Select
          id="filter-body-part"
          className="w-full"
          value={bodyPartId ? String(bodyPartId) : ''}
          onValueChange={(val) => onChange({ bodyPartId: val ? Number(val) : undefined })}
          options={bodyPartOptions}
        />
      </VStack>

      <VStack gap={2}>
        <Label htmlFor="filter-target-muscle">
          {t('workout.exercises.fieldTargetMuscle', 'Target Muscle')}
        </Label>
        <Select
          id="filter-target-muscle"
          className="w-full"
          value={targetMuscleId ? String(targetMuscleId) : ''}
          onValueChange={(val) => onChange({ targetMuscleId: val ? Number(val) : undefined })}
          options={muscleOptions}
        />
      </VStack>

      <VStack gap={2}>
        <Label htmlFor="filter-equipment">
          {t('workout.exercises.fieldEquipment', 'Equipment')}
        </Label>
        <Select
          id="filter-equipment"
          className="w-full"
          value={equipmentId ? String(equipmentId) : ''}
          onValueChange={(val) => onChange({ equipmentId: val ? Number(val) : undefined })}
          options={equipmentOptions}
        />
      </VStack>
    </FilterDropdown>
  )
})

