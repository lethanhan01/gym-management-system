import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { feedbackService } from '@/services/feedback.service'
import type { FeedbackOptions, FeedbackTrainerOption, FeedbackEquipmentOption, FeedbackSessionOption } from '@/types/feedback'
import { useAuthStore } from '@/stores/authStore'

export type FeedbackTarget = 'staff' | 'facility'

export function getAvailableQuickTags(
  quickTags: FeedbackOptions['quickTags'] | undefined,
  targetType: FeedbackTarget,
  isPositive: boolean
): string[] {
  if (!quickTags) return []
  const group = targetType === 'staff' ? quickTags.staff : quickTags.facility
  return isPositive ? group.positive : group.negative
}

export function useSendFeedback() {
  const { t } = useTranslation('member')
  const user = useAuthStore((state) => state.user)

  const [options, setOptions] = useState<FeedbackOptions | null>(null)
  const [loadingOptions, setLoadingOptions] = useState(true)

  const [targetType, setTargetType] = useState<FeedbackTarget>('staff')
  const [selectedStaffId, setSelectedStaffId] = useState<string>('')
  const [selectedRoomId, setSelectedRoomId] = useState<string>('')
  const [selectedEquipmentId, setSelectedEquipmentId] = useState<string>('')
  const [selectedSessionId, setSelectedSessionId] = useState<string>('')
  const [trainerScope, setTrainerScope] = useState<'assigned' | 'all'>('assigned')

  const [rating, setRating] = useState<number>(5)
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [content, setContent] = useState('')
  const [isAnonymous, setIsAnonymous] = useState(false)
  const [images, setImages] = useState<string[]>([])

  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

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
      .catch(() => {})
      .finally(() => setLoadingOptions(false))
  }, [])

  const isPositive = rating >= 4
  const availableTags = getAvailableQuickTags(options?.quickTags, targetType, isPositive)

  const ratingDescriptions: Record<number, string> = {
    1: t('feedback.send.ratingDesc1'),
    2: t('feedback.send.ratingDesc2'),
    3: t('feedback.send.ratingDesc3'),
    4: t('feedback.send.ratingDesc4'),
    5: t('feedback.send.ratingDesc5'),
  }

  const currentTrainers: FeedbackTrainerOption[] =
    trainerScope === 'assigned' &&
    options?.trainers.assigned &&
    options.trainers.assigned.length > 0
      ? options.trainers.assigned
      : (options?.trainers.all ?? [])

  const availableEquipment: FeedbackEquipmentOption[] =
    options?.equipment.filter((e) => !selectedRoomId || e.roomId === selectedRoomId) ?? []

  const availableSessions: FeedbackSessionOption[] =
    options?.recentSessions.filter(
      (s) => !selectedStaffId || s.trainerStaffId === selectedStaffId
    ) ?? []

  function toggleTag(tag: string) {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    )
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
          setImages((prev) =>
            prev.length < 3 ? [...prev, event.target!.result as string] : prev
          )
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

  return {
    options,
    loadingOptions,
    targetType,
    setTargetType,
    selectedStaffId,
    setSelectedStaffId,
    selectedRoomId,
    setSelectedRoomId,
    selectedEquipmentId,
    setSelectedEquipmentId,
    selectedSessionId,
    setSelectedSessionId,
    trainerScope,
    setTrainerScope,
    currentTrainers,
    availableEquipment,
    availableSessions,
    rating,
    setRating,
    isPositive,
    availableTags,
    ratingDescriptions,
    selectedTags,
    setSelectedTags,
    toggleTag,
    content,
    setContent,
    isAnonymous,
    setIsAnonymous,
    images,
    handleImageUpload,
    removeImage,
    submitting,
    error,
    success,
    handleReset,
    handleSubmit,
  }
}
