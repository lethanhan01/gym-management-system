import { useTranslation } from 'react-i18next'
import { EyeOff } from 'lucide-react'
import { Button, ButtonLink } from '@/components/ui/actions'
import { Card, Chip } from '@/components/ui/data-display'
import { Alert } from '@/components/ui/feedback'
import { Form, FormField, Switch, Textarea } from '@/components/ui/forms'
import { Box, Container, HStack, Page, PageHeader, PageSkeleton } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'
import { localizeTag } from './feedback-i18n'
import { FeedbackSuccessCard } from './FeedbackSuccessCard'
import { FeedbackTargetSelector } from './FeedbackTargetSelector'
import { TrainerFeedbackFields } from './TrainerFeedbackFields'
import { FacilityFeedbackFields } from './FacilityFeedbackFields'
import { RatingSelector } from './RatingSelector'
import { FeedbackPhotoUpload } from './FeedbackPhotoUpload'
import { useSendFeedback } from './useSendFeedback'

export default function SendFeedbackPage() {
  const { t } = useTranslation('member')
  const {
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
  } = useSendFeedback()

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
        {loadingOptions && <PageSkeleton rows={5} />}
        {!loadingOptions && success && <FeedbackSuccessCard onReset={handleReset} />}
        {!loadingOptions && !success && (
          <Card as="article" variant="compact" padding="md">
            <Form
              onSubmit={handleSubmit}
              noValidate
              aria-label={t('feedback.send.title', 'Gửi góp ý và phản hồi')}
              className="space-y-6"
            >
              {/* 1. Target Selector */}
              <FeedbackTargetSelector
                targetType={targetType}
                onSelectTarget={(target) => {
                  setTargetType(target)
                  setSelectedTags([])
                }}
              />

              {/* 2. Target Specific Controls */}
              {targetType === 'staff' && options ? (
                <TrainerFeedbackFields
                  trainers={options.trainers}
                  trainerScope={trainerScope}
                  onScopeChange={(scope) => {
                    setTrainerScope(scope)
                    const list = scope === 'assigned' ? options.trainers.assigned : options.trainers.all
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
                descriptions={ratingDescriptions}
              />

              {/* 4. Dynamic Quick Tags */}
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

              {/* 5. Detailed Comments */}
              <FormField label={t('feedback.send.sectionContent')} required>
                <Textarea
                  aria-label={t('feedback.send.sectionContent')}
                  rows={4}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder={t('feedback.send.contentPlaceholder')}
                  required
                />
              </FormField>

              {/* 6. Photo Attachments */}
              <FeedbackPhotoUpload
                images={images}
                onUpload={handleImageUpload}
                onRemove={removeImage}
              />

              {/* 7. Anonymous Toggle */}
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

              {error ? <Alert tone="danger" description={error} /> : null}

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
        )}
      </Container>
    </Page>
  )
}
