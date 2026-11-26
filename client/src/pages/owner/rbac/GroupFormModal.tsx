import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { getApiError } from '@/lib/api-error'
import { rbacService } from '@/services/rbac.service'
import type { Group } from '@/types/rbac'
import { Button } from '@/components/ui/actions'
import { Form, FormField, Input, Textarea } from '@/components/ui/forms'
import { Modal } from '@/components/ui/overlay'

interface GroupFormModalProps {
  group: Group
  onClose: () => void
  onUpdated: (g: Group) => void
}

export function GroupFormModal({ group, onClose, onUpdated }: Readonly<GroupFormModalProps>) {
  const { t } = useTranslation('owner')
  const { t: tCommon } = useTranslation('common')
  const [description, setDescription] = useState(group.description ?? '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!description) {
      setError(t('rbac.groups.editModal.fillRequired'))
      return
    }
    if (description.length < 10) {
      setError(t('rbac.groups.editModal.descTooShort'))
      return
    }
    setSaving(true)
    setError(null)
    try {
      const saved = await rbacService.updateGroup(group.groupId, { description })
      onUpdated(saved as unknown as Group)
      onClose()
    } catch (err) {
      setError(getApiError(err, t('rbac.groups.editModal.saveFailed')))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      open
      title={t('rbac.groups.editModal.title')}
      onClose={onClose}
      size="md"
      footer={
        <>
          <Button variant="outline-white" onClick={onClose}>
            {tCommon('button.cancel')}
          </Button>
          <Button type="submit" form="edit-group-form" variant="primary" loading={saving}>
            {t('rbac.groups.editModal.saveChanges')}
          </Button>
        </>
      }
    >
      <Form
        id="edit-group-form"
        onSubmit={(e) => {
          void handleSubmit(e)
        }}
        className="space-y-5"
      >
        {error && (
          <p
            role="alert"
            className="rounded-xl border border-status-danger-border bg-status-danger-bg px-4 py-3 text-sm text-status-danger-fg"
          >
            {error}
          </p>
        )}
        <FormField id="edit-group-name" label={t('rbac.groups.editModal.groupName')} fullWidth>
          <Input id="edit-group-name" type="text" value={group.name} disabled />
        </FormField>
        <FormField
          id="edit-group-description"
          label={t('rbac.groups.editModal.description')}
          fullWidth
        >
          <Textarea
            id="edit-group-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="min-h-[80px] resize-none"
            placeholder={t('rbac.groups.editModal.descPlaceholder')}
            required
          />
        </FormField>
      </Form>
    </Modal>
  )
}
