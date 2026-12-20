import { FormEvent, useCallback, useEffect, useState } from 'react'
import { Building2, Plus, Wrench } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { getApiError } from '@/lib/api-error'
import { facilityService } from '@/services/facility.service'
import type { GymRoom } from '@/types/facility'
import { Button, ButtonLink } from '@/components/ui/actions'
import { Card } from '@/components/ui/data-display'
import { Form, FormField, Input, Textarea } from '@/components/ui/forms'
import { Box, Flex, Grid, Page, PageEmptyState, PageErrorState, PageHeader, PageSkeleton } from '@/components/ui/layout'
import { Modal } from '@/components/ui/overlay'
import { toast } from '@/lib/toast'

export default function FacilityPage() {
  const { t } = useTranslation('staff')

  const [rooms, setRooms] = useState<GymRoom[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<GymRoom | null>(null)
  const [formName, setFormName] = useState('')
  const [formType, setFormType] = useState('')
  const [formCapacity, setFormCapacity] = useState('20')
  const [formDesc, setFormDesc] = useState('')
  const [saving, setSaving] = useState(false)

  const load = useCallback(() => {
    setLoading(true)
    setError(null)
    facilityService
      .listRoomsPaged({ pageSize: 50 })
      .then((result) => {
        setRooms(result.data)
        setTotal(result.total)
      })
      .catch((err) => setError(getApiError(err, t('facility.loadFailed'))))
      .finally(() => setLoading(false))
  }, [t])

  useEffect(() => {
    load()
  }, [load])

  function openCreate() {
    setEditing(null)
    setFormName('')
    setFormType('')
    setFormCapacity('20')
    setFormDesc('')
    setModalOpen(true)
  }

  function openEdit(room: GymRoom) {
    setEditing(room)
    setFormName(room.name)
    setFormType(room.roomType ?? '')
    setFormCapacity(String(room.capacity))
    setFormDesc(room.description ?? '')
    setModalOpen(true)
  }

  function closeModal() {
    setModalOpen(false)
    setEditing(null)
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!formName.trim()) return
    setSaving(true)
    try {
      const payload = {
        name: formName.trim(),
        roomType: formType.trim() || undefined,
        capacity: Number(formCapacity) || 20,
        description: formDesc.trim() || undefined,
      }
      if (editing) {
        await facilityService.updateRoom(editing.roomId, payload)
        toast.success(t('facility.updateSuccess', { defaultValue: 'Cập nhật phòng tập thành công' }))
      } else {
        await facilityService.createRoom(payload)
        toast.success(t('facility.createSuccess', { defaultValue: 'Thêm phòng tập thành công' }))
      }
      closeModal()
      load()
    } catch (err) {
      toast.error(getApiError(err, t('facility.saveFailed')), {
        action: { label: t('common.retry', { defaultValue: 'Thử lại' }), onClick: () => handleSubmit(event) },
      })
    } finally {
      setSaving(false)
    }
  }

  return (
    <Page>
      <PageHeader
        eyebrow={t('facility.eyebrow')}
        title={t('facility.title')}
        description={t('facility.descriptionWithTotal', { total })}
        actions={
          <Button variant="primary" onClick={openCreate}>
            <Plus size={16} /> {t('facility.addRoom')}
          </Button>
        }
      />

      {loading ? (
        <PageSkeleton rows={4} />
      ) : error ? (
        <PageErrorState message={error} onRetry={load} />
      ) : rooms.length === 0 ? (
        <PageEmptyState
          title={t('facility.noRooms')}
          description={t('facility.noRoomsDesc')}
          action={
            <Button variant="primary" onClick={openCreate}>
              <Plus size={15} /> {t('facility.addRoom')}
            </Button>
          }
        />
      ) : (
        <Grid smCols={2} lgCols={3} gap={4}>
          {rooms.map((room) => (
            <Card key={room.roomId} as="article" variant="compact">
              <Flex align="center" justify="center" className="mb-4 h-10 w-10 rounded-xl bg-primary/10 text-primary">
                <Building2 size={20} />
              </Flex>
              <h2 className="font-semibold text-fg-primary">{room.name}</h2>
              {room.roomCode && (
                <p className="mt-0.5 text-xs text-fg-dim">{room.roomCode}</p>
              )}
              <Box className="mt-3 space-y-1 text-sm text-fg-secondary">
                {room.roomType && (
                  <p>
                    {t('facility.roomType', {
                      type: t(`facility.roomTypes.${room.roomType.toLowerCase()}`, {
                        defaultValue: room.roomType,
                      }),
                    })}
                  </p>
                )}
                <p>{t('facility.capacity', { n: room.capacity })}</p>
                {room.description && (
                  <p className="text-xs text-fg-dim line-clamp-2">
                    {room.description}
                  </p>
                )}
              </Box>
              <Flex gap={3} className="mt-5">
                <Button
                  variant="outline-white"
                  size="compact"
                  className="flex-1"
                  onClick={() => openEdit(room)}
                >
                  {t('facility.edit')}
                </Button>
                <ButtonLink
                  variant="outline-green"
                  size="compact"
                  className="flex-1"
                  to={`/staff/equipment?roomId=${room.roomId}`}
                >
                  <Wrench size={14} /> {t('facility.equipment')}
                </ButtonLink>
              </Flex>
            </Card>
          ))}
        </Grid>
      )}

      <Modal
        open={modalOpen}
        title={editing ? t('facility.editModal') : t('facility.createModal')}
        onClose={closeModal}
        footer={
          <>
            <Button variant="outline-white" onClick={closeModal}>
              {t('facility.cancel')}
            </Button>
            <Button
              variant="primary"
              type="submit"
              form="room-form"
              loading={saving}
              disabled={!formName.trim()}
            >
              {editing ? t('facility.saveChanges') : t('facility.createRoom')}
            </Button>
          </>
        }
      >
        <Form id="room-form" className="space-y-4" noValidate onSubmit={handleSubmit}>
          <FormField label={t('facility.roomName')} htmlFor="facility-room-name" required>
            <Input
              id="facility-room-name"
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              required
              placeholder={t('facility.roomNamePlaceholder')}
            />
          </FormField>

          <FormField label={t('facility.roomTypeLabel')} htmlFor="facility-room-type">
            <Input
              id="facility-room-type"
              value={formType}
              onChange={(e) => setFormType(e.target.value)}
              placeholder={t('facility.roomTypePlaceholder')}
            />
          </FormField>

          <FormField label={t('facility.capacityLabel')} htmlFor="facility-room-capacity" required>
            <Input
              id="facility-room-capacity"
              type="number"
              min={1}
              value={formCapacity}
              onChange={(e) => setFormCapacity(e.target.value)}
              required
            />
          </FormField>

          <FormField label={t('facility.description')} htmlFor="facility-room-description">
            <Textarea
              id="facility-room-description"
              rows={3}
              value={formDesc}
              onChange={(e) => setFormDesc(e.target.value)}
              placeholder={t('facility.descriptionPlaceholder')}
            />
          </FormField>
        </Form>
      </Modal>
    </Page>
  )
}
