import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/utils/cn'
import { Button, ButtonLink } from '@/components/ui/actions'
import { Card, Chip, Image } from '@/components/ui/data-display'
import { Alert } from '@/components/ui/feedback'
import { Form, FormField, Input, Label, Select, Switch, Textarea } from '@/components/ui/forms'
import { Box, Container, Flex, Grid, HStack, Page, PageHeader, PageSkeleton, VStack } from '@/components/ui/layout'
import { SegmentedControl } from '@/components/ui/navigation'
import { Heading, Text } from '@/components/ui/typography'
import {
  CheckCircle2,
  Users,
  Building2,
  Star,
  EyeOff,
  ImagePlus,
  X,
  Sparkles,
  AlertTriangle,
} from 'lucide-react'
import {
  feedbackService,
  type FeedbackOptions,
  type FeedbackTrainerOption,
  type FeedbackRoomOption,
  type FeedbackEquipmentOption,
  type FeedbackSessionOption,
} from '@/services/feedback.service'
import { useAuthStore } from '@/stores/authStore'
import { formatDate } from '@/utils/date'
import { localizeTag } from './feedback-i18n'

type FeedbackTarget = 'staff' | 'facility'

function getAvailableQuickTags(
  quickTags: FeedbackOptions['quickTags'] | undefined,
  targetType: FeedbackTarget,
  isPositive: boolean
): string[] {
  if (!quickTags) return []
  const group = targetType === 'staff' ? quickTags.staff : quickTags.facility
  return isPositive ? group.positive : group.negative
}

interface FeedbackSuccessCardProps {
  onReset: () => void
}

function FeedbackSuccessCard({ onReset }: Readonly<FeedbackSuccessCardProps>) {
  const { t } = useTranslation('member')
  return (
    <Card
      as="article"
      variant="compact"
      padding="md"
      className="flex flex-col items-center text-center"
    >
      <Box className="mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-status-success-subtle ring-8 ring-status-success-subtle">
        <CheckCircle2 size={40} className="text-status-success-fg" />
      </Box>
      <Heading as="h2" size="xl">
        {t('feedback.send.successTitle')}
      </Heading>
      <Text size="sm" tone="muted" className="mt-2 max-w-md">
        {t('feedback.send.successDesc')}
      </Text>
      <Flex
        as="footer"
        direction="column"
        justify="center"
        gap={3}
        className="mt-8 sm:flex-row w-full max-w-xs sm:max-w-none"
      >
        <ButtonLink variant="primary" to="/member/feedback" size="sm" className="w-full sm:w-auto">
          {t('feedback.send.buttonViewMy')}
        </ButtonLink>
        <Button variant="outline-white" size="sm" className="w-full sm:w-auto" onClick={onReset}>
          {t('feedback.send.buttonSendAnother')}
        </Button>
      </Flex>
    </Card>
  )
}

interface TrainerFeedbackFieldsProps {
  trainers: FeedbackOptions['trainers']
  trainerScope: 'assigned' | 'all'
  onScopeChange: (scope: 'assigned' | 'all') => void
  selectedStaffId: string
  onStaffChange: (id: string) => void
  currentTrainers: FeedbackTrainerOption[]
  availableSessions: FeedbackSessionOption[]
  selectedSessionId: string
  onSessionChange: (id: string) => void
}

function TrainerFeedbackFields({
  trainers,
  trainerScope,
  onScopeChange,
  selectedStaffId,
  onStaffChange,
  currentTrainers,
  availableSessions,
  selectedSessionId,
  onSessionChange,
}: Readonly<TrainerFeedbackFieldsProps>) {
  const { t } = useTranslation('member')
  const hasAssigned = Boolean(trainers.assigned && trainers.assigned.length > 0)

  return (
    <VStack
      gap={4}
      className="rounded-xl border border-border-default bg-surface-card p-3.5 sm:p-5"
    >
      {hasAssigned && (
        <VStack gap={2}>
          <Text
            as="span"
            size="xs"
            weight="semibold"
            tone="muted"
            className="uppercase tracking-wider"
          >
            {t('feedback.send.selectTrainer')}
          </Text>
          <SegmentedControl
            size="sm"
            fullWidth
            value={trainerScope}
            onValueChange={(val) => onScopeChange(val as 'assigned' | 'all')}
            options={[
              {
                value: 'assigned',
                label: (
                  <Text as="span" className="truncate">
                    <Text as="span" className="sm:hidden">
                      {t('feedback.send.assignedTrainerShort', 'Gần đây')}
                    </Text>
                    <Text as="span" className="hidden sm:inline">
                      {t('feedback.send.assignedTrainer')}
                    </Text>
                  </Text>
                ),
                count: trainers.assigned.length,
              },
              {
                value: 'all',
                label: (
                  <Text as="span" className="truncate">
                    <Text as="span" className="sm:hidden">
                      {t('feedback.send.allTrainerShort', 'Tất cả')}
                    </Text>
                    <Text as="span" className="hidden sm:inline">
                      {t('feedback.send.allTrainer')}
                    </Text>
                  </Text>
                ),
                count: trainers.all.length,
              },
            ]}
          />
        </VStack>
      )}

      <FormField label={hasAssigned ? undefined : t('feedback.send.selectTrainer')} required>
        <Select
          value={selectedStaffId}
          onValueChange={onStaffChange}
          required
          placeholder={`-- ${t('feedback.send.selectTrainer')} --`}
          options={[
            { value: '', label: `-- ${t('feedback.send.selectTrainer')} --` },
            ...currentTrainers.map((tr) => ({
              value: tr.staffId,
              label: `${tr.fullName} (${tr.staffCode})`,
            })),
          ]}
        />
      </FormField>

      {availableSessions.length > 0 && (
        <FormField
          label={t('feedback.send.selectSession')}
          hint={t('feedback.send.selectSessionHint')}
        >
          <Select
            value={selectedSessionId}
            onValueChange={onSessionChange}
            placeholder={t('feedback.send.noSessionSelected')}
            options={[
              { value: '', label: `${t('feedback.send.noSessionSelected')}` },
              ...availableSessions.map((s) => ({
                value: s.sessionId,
                label: `${formatDate(s.startTime)} (${s.roomName})`,
              })),
            ]}
          />
        </FormField>
      )}
    </VStack>
  )
}

interface FacilityFeedbackFieldsProps {
  rooms: FeedbackRoomOption[]
  selectedRoomId: string
  onRoomChange: (id: string) => void
  availableEquipment: FeedbackEquipmentOption[]
  selectedEquipmentId: string
  onEquipmentChange: (id: string) => void
}

function FacilityFeedbackFields({
  rooms,
  selectedRoomId,
  onRoomChange,
  availableEquipment,
  selectedEquipmentId,
  onEquipmentChange,
}: Readonly<FacilityFeedbackFieldsProps>) {
  const { t } = useTranslation('member')

  return (
    <VStack
      gap={4}
      className="rounded-xl border border-border-default bg-surface-card p-3.5 sm:p-5"
    >
      <FormField label={t('feedback.send.selectRoom')} required>
        <Select
          value={selectedRoomId}
          onValueChange={onRoomChange}
          required
          placeholder={`-- ${t('feedback.send.selectRoom')} --`}
          options={[
            { value: '', label: `-- ${t('feedback.send.selectRoom')} --` },
            ...rooms.map((rm) => ({
              value: rm.roomId,
              label: `${rm.name}${rm.roomType ? ` (${rm.roomType})` : ''}`,
            })),
          ]}
        />
      </FormField>

      {availableEquipment.length > 0 && (
        <FormField
          label={t('feedback.send.selectEquipment')}
          hint={t('feedback.send.selectEquipmentHint')}
        >
          <Select
            value={selectedEquipmentId}
            onValueChange={onEquipmentChange}
            placeholder={`-- ${t('feedback.send.allRoomEquipment')} --`}
            options={[
              { value: '', label: `-- ${t('feedback.send.allRoomEquipment')} --` },
              ...availableEquipment.map((eq) => ({
                value: eq.equipmentId,
                label: `${eq.name} (${eq.equipmentCode})`,
              })),
            ]}
          />
        </FormField>
      )}
    </VStack>
  )
}

interface RatingSelectorProps {
  rating: number
  onRatingSelect: (star: number) => void
  descriptions: Record<number, string>
}

function RatingSelector({ rating, onRatingSelect, descriptions }: Readonly<RatingSelectorProps>) {
  const { t } = useTranslation('member')
  const [hoverRating, setHoverRating] = useState(0)

  return (
    <FormField label={t('feedback.send.ratingTitle')} required>
      <VStack
        align="center"
        justify="center"
        className="p-4 sm:p-5 rounded-xl border border-border-default bg-surface-card"
      >
        <HStack align="center" gap={2} className="sm:gap-3">
          {[1, 2, 3, 4, 5].map((star) => {
            const active = star <= (hoverRating || rating)
            return (
              <Button
                variant="plain"
                size="compact"
                key={star}
                type="button"
                onClick={() => onRatingSelect(star)}
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(0)}
                className="p-1 sm:p-1.5 transition-transform hover:scale-110 active:scale-95 focus:outline-hidden touch-manipulation"
                aria-label={t('feedback.send.starAria', { count: star })}
              >
                <Star
                  className={cn(
                    'w-7 h-7 sm:w-9 sm:h-9 transition-colors duration-150',
                    active
                      ? 'fill-status-warning-solid text-status-warning-fg drop-shadow-[0_0_10px_rgba(251,191,36,0.5)]'
                      : 'fill-transparent text-fg-muted hover:text-fg-secondary'
                  )}
                />
              </Button>
            )
          })}
        </HStack>

        <HStack align="center" gap={2} className="mt-3 font-semibold text-xs sm:text-sm">
          {rating >= 4 ? (
            <Sparkles size={16} className="text-status-success-fg shrink-0" />
          ) : (
            <AlertTriangle size={16} className="text-status-warning-fg shrink-0" />
          )}
          <Text
            as="span"
            size="xs"
            weight="semibold"
            className={cn(
              'sm:text-sm',
              rating >= 4 ? 'text-status-success-fg' : 'text-status-warning-fg'
            )}
          >
            {descriptions[rating]}
          </Text>
        </HStack>
      </VStack>
    </FormField>
  )
}

export default function SendFeedbackPage() {
  const { t } = useTranslation('member')
  const user = useAuthStore((state) => state.user)

  // Options from server
  const [options, setOptions] = useState<FeedbackOptions | null>(null)
  const [loadingOptions, setLoadingOptions] = useState(true)

  // Form state
  const [targetType, setTargetType] = useState<FeedbackTarget>('staff')
  const [selectedStaffId, setSelectedStaffId] = useState<string>('')
  const [selectedRoomId, setSelectedRoomId] = useState<string>('')
  const [selectedEquipmentId, setSelectedEquipmentId] = useState<string>('')
  const [selectedSessionId, setSelectedSessionId] = useState<string>('')
  const [trainerScope, setTrainerScope] = useState<'assigned' | 'all'>('assigned')

  // Rating & tags
  const [rating, setRating] = useState<number>(5)
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [content, setContent] = useState('')
  const [isAnonymous, setIsAnonymous] = useState(false)
  const [images, setImages] = useState<string[]>([])

  // Submission state
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  // Load lookup options
  useEffect(() => {
    feedbackService
      .getOptions()
      .then((data) => {
        setOptions(data)
        if (data.trainers.assigned.length > 0) {
          setSelectedStaffId(data.trainers.assigned[0].staffId)
        } else if (data.trainers.all.length > 0) {
          setTrainerScope('all')
          setSelectedStaffId(data.trainers.all[0].staffId)
        }
        if (data.rooms.length > 0) {
          setSelectedRoomId(data.rooms[0].roomId)
        }
      })
      .catch(() => {
        // Fallback gracefully
      })
      .finally(() => setLoadingOptions(false))
  }, [])

  // Dynamic tags pool based on rating & target
  const isPositive = rating >= 4
  const availableTags = getAvailableQuickTags(options?.quickTags, targetType, isPositive)

  // Current trainers list depending on scope
  const currentTrainers: FeedbackTrainerOption[] =
    trainerScope === 'assigned' &&
    options?.trainers.assigned &&
    options.trainers.assigned.length > 0
      ? options.trainers.assigned
      : (options?.trainers.all ?? [])

  // Filter equipment for selected room
  const availableEquipment: FeedbackEquipmentOption[] =
    options?.equipment.filter((e) => !selectedRoomId || e.roomId === selectedRoomId) ?? []

  // Filter sessions for selected trainer
  const availableSessions: FeedbackSessionOption[] =
    options?.recentSessions.filter(
      (s) => !selectedStaffId || s.trainerStaffId === selectedStaffId
    ) ?? []

  function toggleTag(tag: string) {
    setSelectedTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]))
  }

  function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files
    if (!files || files.length === 0) return

    const remainingSlots = 3 - images.length
    const filesToProcess = Array.from(files).slice(0, remainingSlots)

    filesToProcess.forEach((file) => {
      const reader = new FileReader()
      reader.onload = (event) => {
        if (event.target?.result) {
          setImages((prev) => (prev.length < 3 ? [...prev, event.target!.result as string] : prev))
        }
      }
      reader.readAsDataURL(file)
    })
    e.target.value = ''
  }

  function removeImage(index: number) {
    setImages((prev) => prev.filter((_, i) => i !== index))
  }

  function handleReset() {
    setSuccess(false)
    setContent('')
    setSelectedTags([])
    setImages([])
    setRating(5)
    setIsAnonymous(false)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!content.trim()) {
      setError(t('feedback.send.errorEmpty'))
      return
    }
    if (targetType === 'staff' && !selectedStaffId) {
      setError(t('feedback.send.errorTrainerRequired'))
      return
    }
    if (targetType === 'facility' && !selectedRoomId) {
      setError(t('feedback.send.errorRoomRequired'))
      return
    }
    if (!user?.memberId) return

    setSubmitting(true)
    setError(null)

    try {
      await feedbackService.create({
        memberId: String(user.memberId),
        feedbackType: targetType,
        content: content.trim(),
        rating,
        tags: selectedTags,
        isAnonymous,
        imageUrls: images,
        subjectStaffId: targetType === 'staff' ? selectedStaffId : undefined,
        subjectRoomId: targetType === 'facility' ? selectedRoomId : undefined,
        subjectEquipmentId:
          targetType === 'facility' && selectedEquipmentId ? selectedEquipmentId : undefined,
        sessionId: targetType === 'staff' && selectedSessionId ? selectedSessionId : undefined,
      })
      setSuccess(true)
    } catch (err) {
      const e = err as { response?: { data?: { message?: string } } }
      setError(e?.response?.data?.message || t('feedback.send.errorGeneric'))
    } finally {
      setSubmitting(false)
    }
  }

  const RATING_DESCRIPTIONS: Record<number, string> = {
    1: t('feedback.send.ratingDesc1'),
    2: t('feedback.send.ratingDesc2'),
    3: t('feedback.send.ratingDesc3'),
    4: t('feedback.send.ratingDesc4'),
    5: t('feedback.send.ratingDesc5'),
  }

  if (loadingOptions) {
    return (
      <Page>
        <PageHeader
          eyebrow={t('feedback.send.eyebrow')}
          title={t('feedback.send.title')}
          description={t('feedback.send.description')}
          actions={
            <ButtonLink variant="outline-white" size="sm" to="/member/feedback">
              {t('feedback.send.backLink')}
            </ButtonLink>
          }
        />
        <Container size="md" className="max-w-2xl mx-auto">
          <PageSkeleton rows={5} />
        </Container>
      </Page>
    )
  }

  if (success) {
    return (
      <Page>
        <PageHeader
          eyebrow={t('feedback.send.eyebrow')}
          title={t('feedback.send.title')}
          description={t('feedback.send.description')}
          actions={
            <ButtonLink variant="outline-white" size="sm" to="/member/feedback">
              {t('feedback.send.backLink')}
            </ButtonLink>
          }
        />
        <Container size="md" className="max-w-2xl mx-auto">
          <FeedbackSuccessCard onReset={handleReset} />
        </Container>
      </Page>
    )
  }

  return (
    <Page>
      <PageHeader
        eyebrow={t('feedback.send.eyebrow')}
        title={t('feedback.send.title')}
        description={t('feedback.send.description')}
        actions={
          <ButtonLink variant="outline-white" size="sm" to="/member/feedback">
            {t('feedback.send.backLink')}
          </ButtonLink>
        }
      />

      <Container size="md" className="max-w-2xl mx-auto">
        <Card as="article" variant="compact" padding="md">
          <Form
            onSubmit={handleSubmit}
            noValidate
            aria-label={t('feedback.send.title', 'Gửi góp ý và phản hồi')}
            className="space-y-6"
          >
            {/* 1. Target Selector - Responsive 2-Column Selectable Cards */}
            <FormField label={t('feedback.send.sectionType')} required>
              <Grid cols={2} gap={3} role="radiogroup" aria-label={t('feedback.send.sectionType')}>
                <Button
                  variant="plain"
                  size="compact"
                  type="button"
                  role="radio"
                  aria-checked={targetType === 'staff'}
                  aria-label={t('feedback.send.tabStaff')}
                  onClick={() => {
                    setTargetType('staff')
                    setSelectedTags([])
                  }}
                  className={cn(
                    'group relative flex flex-col items-center justify-center p-3 sm:p-4 rounded-xl border text-center transition-all duration-150 touch-manipulation active:scale-[0.98]',
                    targetType === 'staff'
                      ? 'border-action-accent bg-action-primary/10 text-fg-primary shadow-glow-sm'
                      : 'border-border-default bg-surface-card hover:border-border-hover hover:bg-surface-elevated text-fg-secondary hover:text-fg-primary'
                  )}
                >
                  <Box
                    className={cn(
                      'mb-2 flex h-10 w-10 items-center justify-center rounded-xl transition-colors',
                      targetType === 'staff'
                        ? 'bg-action-accent text-fg-on-accent shadow-sm'
                        : 'bg-surface-elevated text-fg-secondary group-hover:bg-surface-card group-hover:text-fg-primary'
                    )}
                  >
                    <Users size={20} />
                  </Box>
                  <Text
                    as="span"
                    size="sm"
                    weight="semibold"
                    className="leading-tight text-fg-primary line-clamp-1"
                  >
                    {t('feedback.send.tabStaffShort', t('feedback.send.tabStaff'))}
                  </Text>
                  <Text
                    as="span"
                    size="xs"
                    tone="muted"
                    className="mt-1 text-[11px] line-clamp-1 hidden sm:block"
                  >
                    {t('feedback.send.tabStaffDesc', '')}
                  </Text>
                </Button>

                <Button
                  variant="plain"
                  size="compact"
                  type="button"
                  role="radio"
                  aria-checked={targetType === 'facility'}
                  aria-label={t('feedback.send.tabFacility')}
                  onClick={() => {
                    setTargetType('facility')
                    setSelectedTags([])
                  }}
                  className={cn(
                    'group relative flex flex-col items-center justify-center p-3 sm:p-4 rounded-xl border text-center transition-all duration-150 touch-manipulation active:scale-[0.98]',
                    targetType === 'facility'
                      ? 'border-action-accent bg-action-primary/10 text-fg-primary shadow-glow-sm'
                      : 'border-border-default bg-surface-card hover:border-border-hover hover:bg-surface-elevated text-fg-secondary hover:text-fg-primary'
                  )}
                >
                  <Box
                    className={cn(
                      'mb-2 flex h-10 w-10 items-center justify-center rounded-xl transition-colors',
                      targetType === 'facility'
                        ? 'bg-action-accent text-fg-on-accent shadow-sm'
                        : 'bg-surface-elevated text-fg-secondary group-hover:bg-surface-card group-hover:text-fg-primary'
                    )}
                  >
                    <Building2 size={20} />
                  </Box>
                  <Text
                    as="span"
                    size="sm"
                    weight="semibold"
                    className="leading-tight text-fg-primary line-clamp-1"
                  >
                    {t('feedback.send.tabFacilityShort', t('feedback.send.tabFacility'))}
                  </Text>
                  <Text
                    as="span"
                    size="xs"
                    tone="muted"
                    className="mt-1 text-[11px] line-clamp-1 hidden sm:block"
                  >
                    {t('feedback.send.tabFacilityDesc', '')}
                  </Text>
                </Button>
              </Grid>
            </FormField>

            {/* 2. Target Specific Controls */}
            {targetType === 'staff' && options ? (
              <TrainerFeedbackFields
                trainers={options.trainers}
                trainerScope={trainerScope}
                onScopeChange={(scope) => {
                  setTrainerScope(scope)
                  const list =
                    scope === 'assigned' ? options.trainers.assigned : options.trainers.all
                  if (list.length > 0) {
                    setSelectedStaffId(list[0].staffId)
                    setSelectedSessionId('')
                  }
                }}
                selectedStaffId={selectedStaffId}
                onStaffChange={(val) => {
                  setSelectedStaffId(val)
                  setSelectedSessionId('')
                }}
                currentTrainers={currentTrainers}
                availableSessions={availableSessions}
                selectedSessionId={selectedSessionId}
                onSessionChange={setSelectedSessionId}
              />
            ) : null}

            {targetType === 'facility' && options ? (
              <FacilityFeedbackFields
                rooms={options.rooms}
                selectedRoomId={selectedRoomId}
                onRoomChange={(val) => {
                  setSelectedRoomId(val)
                  setSelectedEquipmentId('')
                }}
                availableEquipment={availableEquipment}
                selectedEquipmentId={selectedEquipmentId}
                onEquipmentChange={setSelectedEquipmentId}
              />
            ) : null}

            {/* 3. Interactive Star Rating */}
            <RatingSelector
              rating={rating}
              onRatingSelect={(star) => {
                setRating(star)
                setSelectedTags([])
              }}
              descriptions={RATING_DESCRIPTIONS}
            />

            {/* 4. Dynamic Quick Tags with Chip */}
            {availableTags.length > 0 && (
              <FormField label={t('feedback.send.quickTagsTitle')}>
                <HStack wrap="wrap" gap={2} className="pt-0.5">
                  {availableTags.map((tag) => (
                    <Chip
                      key={tag}
                      label={localizeTag(tag)}
                      size="md"
                      tone={isPositive ? 'accent' : 'warning'}
                      selected={selectedTags.includes(tag)}
                      onClick={() => toggleTag(tag)}
                    />
                  ))}
                </HStack>
              </FormField>
            )}

            {/* 5. Detailed Comments with FormField + Textarea */}
            <FormField label={t('feedback.send.sectionContent')} required>
              <Textarea
                rows={4}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder={t('feedback.send.contentPlaceholder')}
                required
              />
            </FormField>

            {/* 6. Photo Attachments */}
            <FormField label={t('feedback.send.uploadTitle')} hint={t('feedback.send.uploadHint')}>
              <Grid cols={3} gap={3} className="gap-2.5 sm:gap-3">
                {images.map((imgUrl, idx) => (
                  <Box
                    key={imgUrl}
                    className="relative group aspect-square sm:aspect-video rounded-xl overflow-hidden border border-border-default bg-surface-card"
                  >
                    <Image
                      src={imgUrl}
                      alt="attachment preview"
                      fit="cover"
                      containerClassName="w-full h-full"
                    />
                    <Button
                      variant="plain"
                      size="compact"
                      type="button"
                      aria-label={t('feedback.send.removeImage', 'Xóa ảnh')}
                      onClick={() => removeImage(idx)}
                      className="absolute top-1 right-1 p-1 rounded-full bg-overlay-dark text-fg-primary hover:bg-status-danger-solid transition-colors"
                      title={t('feedback.send.removeImage')}
                    >
                      <X size={14} />
                    </Button>
                  </Box>
                ))}

                {images.length < 3 && (
                  <Label className="flex flex-col items-center justify-center aspect-square sm:aspect-video rounded-xl border-2 border-dashed border-border-default hover:border-action-accent bg-surface-card hover:bg-surface-elevated cursor-pointer transition-all text-fg-muted hover:text-action-accent p-2">
                    <ImagePlus size={22} className="mb-1 shrink-0" />
                    <Text
                      as="span"
                      size="xs"
                      weight="medium"
                      className="text-center px-1 truncate max-w-full"
                    >
                      {t('feedback.send.uploadAdd', 'Thêm ảnh')}
                    </Text>
                    <Input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleImageUpload}
                      className="hidden"
                      aria-label={t('feedback.send.uploadAdd', 'Thêm ảnh')}
                    />
                  </Label>
                )}
              </Grid>
            </FormField>

            {/* 7. Anonymous Toggle with RoGym Switch */}
            <Box className="p-3.5 rounded-xl border border-border-default bg-surface-card">
              <Switch
                id="anonymousSwitch"
                checked={isAnonymous}
                onChange={(e) => setIsAnonymous(e.target.checked)}
                label={
                  <HStack align="center" gap={2} className="font-semibold text-fg-primary text-sm">
                    <EyeOff size={15} className="text-fg-muted shrink-0" />
                    <Text as="span" size="sm" weight="semibold">
                      {t('feedback.send.anonymousLabel')}
                    </Text>
                  </HStack>
                }
                description={t('feedback.send.anonymousDesc')}
                switchSize="md"
              />
            </Box>

            {error && <Alert tone="danger" description={error} />}

            {/* 8. Submit Button */}
            <Button
              variant="primary"
              size="lg"
              fullWidth
              type="submit"
              disabled={submitting}
              loading={submitting}
              className="min-h-[48px] text-base font-semibold"
            >
              {t('feedback.send.buttonSubmit')}
            </Button>
          </Form>
        </Card>
      </Container>
    </Page>
  )
}
