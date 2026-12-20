import { ArrowLeft, Clock3 } from 'lucide-react'
import { StudentCombobox } from '@/components/trainer/StudentCombobox'
import { ButtonLink, SubmitButton } from '@/components/ui/actions'
import { Card, CardContent, CardFooter } from '@/components/ui/data-display'
import { Alert } from '@/components/ui/feedback'
import { Form, FormField, Select } from '@/components/ui/forms'
import { Page, PageHeader, PageSkeleton } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'
import { CreateSessionPlanSection } from './create/CreateSessionPlanSection'
import { CreateSessionTimeSection } from './create/CreateSessionTimeSection'
import { useCreateSession } from './create/useCreateSession'

export default function CreateSessionPage() {
  const {
    t,
    id,
    editing,
    students,
    rooms,
    plans,
    activeAssignment,
    assignmentLoading,
    assignmentError,
    memberId,
    setMemberId,
    roomId,
    setRoomId,
    selectedPlanId,
    setSelectedPlanId,
    selectedPlanDayId,
    setSelectedPlanDayId,
    linkedPlanName,
    linkedPlanDayName,
    startTime,
    setStartTime,
    duration,
    setDuration,
    selectedDate,
    setSelectedDate,
    availabilitySlots,
    selectedSlot,
    setSelectedSlot,
    slotsLoading,
    loading,
    editBlocked,
    submitting,
    error,
    setError,
    currentLocale,
    formatPlanDayOption,
    formatDisplayDateTime,
    computedStartTime,
    computedEndTime,
    effectiveDuration,
    planDayOptions,
    hasWorkoutPlanLink,
    handleSubmit,
  } = useCreateSession()

  if (loading) {
    return (
      <Page>
        <PageSkeleton rows={5} />
      </Page>
    )
  }

  return (
    <Page className="max-w-3xl">
      <PageHeader
        eyebrow={t('sessions.create.eyebrow')}
        title={editing ? t('sessions.create.titleEdit') : t('sessions.create.title')}
        description={t('sessions.create.description')}
        actions={
          <ButtonLink variant="outline" to={id ? `/trainer/sessions/${id}` : '/trainer/sessions'}>
            <ArrowLeft size={16} /> {t('sessions.create.back')}
          </ButtonLink>
        }
      />

      {editBlocked && (
        <Alert
          tone="warning"
          className="mb-6"
          title={t('sessions.create.error.editBlockedTitle')}
          description={t('sessions.create.error.editBlocked')}
        />
      )}

      {error && !editBlocked && (
        <Alert
          tone="danger"
          className="mb-6"
          title={t('sessions.create.error.generalTitle')}
          description={error}
          onClose={() => setError(null)}
        />
      )}

      <Card variant="compact" className="p-0">
        <Form noValidate onSubmit={handleSubmit}>
          <CardContent noPaddingTop className="p-6 space-y-6">
            {/* 1. Member Selection */}
            <FormField label={t('sessions.create.fieldStudent')} required fullWidth>
              <StudentCombobox
                students={students}
                value={memberId}
                onChange={setMemberId}
                disabled={editing}
              />
            </FormField>

            {/* 2. Workout Plan & Plan Day */}
            <CreateSessionPlanSection
              editing={editing}
              linkedPlanName={linkedPlanName}
              linkedPlanDayName={linkedPlanDayName}
              memberId={memberId}
              activeAssignment={activeAssignment}
              assignmentLoading={assignmentLoading}
              assignmentError={assignmentError}
              selectedPlanId={selectedPlanId}
              setSelectedPlanId={setSelectedPlanId}
              plans={plans}
              selectedPlanDayId={selectedPlanDayId}
              setSelectedPlanDayId={setSelectedPlanDayId}
              planDayOptions={planDayOptions}
              formatPlanDayOption={formatPlanDayOption}
            />

            {/* 3. Room Selection */}
            <FormField label={t('sessions.create.fieldRoom')} required>
              <Select
                id="create-session-room"
                ariaLabel={t('sessions.create.fieldRoom')}
                value={roomId}
                onValueChange={setRoomId}
                required
                options={[
                  { value: '', label: t('sessions.create.selectRoom') },
                  ...rooms.map((room) => ({
                    value: room.roomId,
                    label: `${room.roomCode} - ${room.name} (${room.capacity} ${t('sessions.create.capacityUnit')})`,
                  })),
                ]}
              />
            </FormField>

            {/* 4. Date & Slots (Create Mode) / Start Time & Duration (Edit Mode) */}
            <CreateSessionTimeSection
              editing={editing}
              memberId={memberId}
              selectedDate={selectedDate}
              setSelectedDate={setSelectedDate}
              slotsLoading={slotsLoading}
              availabilitySlots={availabilitySlots}
              selectedSlot={selectedSlot}
              setSelectedSlot={setSelectedSlot}
              currentLocale={currentLocale}
              startTime={startTime}
              setStartTime={setStartTime}
              duration={duration}
              setDuration={setDuration}
              editBlocked={editBlocked}
            />

            {/* 5. Summary Feedback Banner */}
            <Alert tone="info" emphasis="subtle">
              <Alert.Icon icon={<Clock3 size={18} className="text-status-info-fg shrink-0" />} />
              <section className="flex-1 min-w-0">
                <h2 className="font-semibold tracking-wide mb-0.5 text-inherit">
                  {t('sessions.create.summaryTitle')}
                </h2>
                <Alert.Description>
                  {computedEndTime ? (
                    <Text as="span" className="font-medium text-fg-primary">
                      {computedStartTime ? formatDisplayDateTime(computedStartTime) : ''} &rarr;{' '}
                      {formatDisplayDateTime(computedEndTime)} ({effectiveDuration}{' '}
                      {t('sessions.create.minutesUnit')})
                    </Text>
                  ) : (
                    t('sessions.create.endUnknown')
                  )}
                </Alert.Description>
              </section>
            </Alert>
          </CardContent>

          {/* 6. Footer Actions */}
          <CardFooter
            align="end"
            responsiveStack
            className="px-6 py-4 border-t border-line-subtle bg-surface-sunken"
          >
            <ButtonLink
              variant="outline-white"
              to={id ? `/trainer/sessions/${id}` : '/trainer/sessions'}
            >
              {t('sessions.create.cancel')}
            </ButtonLink>
            <SubmitButton
              loading={submitting}
              disabled={
                editBlocked ||
                !memberId ||
                !roomId ||
                (!editing && !selectedSlot) ||
                (editing && !computedEndTime) ||
                !hasWorkoutPlanLink
              }
            >
              {editing ? t('sessions.create.save') : t('sessions.create.submit')}
            </SubmitButton>
          </CardFooter>
        </Form>
      </Card>
    </Page>
  )
}
