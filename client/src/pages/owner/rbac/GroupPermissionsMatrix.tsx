import { useState } from 'react'
import { Check } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { getApiError } from '@/lib/api-error'
import { cn } from '@/utils/cn'
import { rbacService } from '@/services/rbac.service'
import type { GroupDetail, Permission } from '@/types/rbac'
import { Button } from '@/components/ui/actions'
import { Box, Grid } from '@/components/ui/layout'
import { Modal } from '@/components/ui/overlay'
import { Text } from '@/components/ui/typography'

interface GroupPermissionsMatrixProps {
  group: GroupDetail
  allPermissions: Permission[]
  onClose: () => void
  onSaved?: () => void
}

export function GroupPermissionsMatrix({
  group,
  allPermissions,
  onClose,
  onSaved,
}: Readonly<GroupPermissionsMatrixProps>) {
  const { t } = useTranslation('owner')
  const { t: tCommon } = useTranslation('common')
  const [selected, setSelected] = useState<Set<string>>(
    new Set(group.permissions.map((p) => p.permissionId))
  )
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const grouped = allPermissions.reduce<Record<string, Permission[]>>((acc, p) => {
    const resource = p.code.split('.')[0]
    if (!acc[resource]) acc[resource] = []
    acc[resource].push(p)
    return acc
  }, {})

  async function handleSave() {
    setSaving(true)
    setError(null)
    try {
      const toAdd = [...selected].filter(
        (id) => !group.permissions.some((p) => p.permissionId === id)
      )
      const toRemove = group.permissions
        .filter((p) => !selected.has(p.permissionId))
        .map((p) => p.permissionId)
      if (toAdd.length) await rbacService.assignPermissions(group.groupId, toAdd)
      if (toRemove.length) {
        await Promise.all(toRemove.map((pid) => rbacService.revokePermission(group.groupId, pid)))
      }
      onSaved?.()
      onClose()
    } catch (err) {
      setError(getApiError(err, t('rbac.groups.permsModal.saveFailed')))
    } finally {
      setSaving(false)
    }
  }

  function toggle(id: string) {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  return (
    <Modal
      open
      title={t('rbac.groups.permsModal.title', { name: group.name })}
      onClose={onClose}
      size="2xl"
      bodyClassName="p-0"
      footer={
        <>
          <Button variant="outline-white" onClick={onClose}>
            {tCommon('button.cancel')}
          </Button>
          <Button
            variant="primary"
            loading={saving}
            onClick={() => {
              void handleSave()
            }}
          >
            {t('rbac.groups.permsModal.saveBtn')}
          </Button>
        </>
      }
    >
      {error && (
        <p
          role="alert"
          className="mx-6 mt-4 rounded-xl border border-status-danger-border bg-status-danger-bg px-4 py-3 text-sm text-status-danger-fg"
        >
          {error}
        </p>
      )}

      <Box className="space-y-6 p-6">
        {Object.entries(grouped).map(([resource, perms]) => (
          <section key={resource}>
            <h3 className="mb-3 text-xs font-bold uppercase tracking-widest text-action-accent">
              {resource}
            </h3>
            <Grid cols={1} smCols={2} gap={2}>
              {perms.map((p) => {
                const isOn = selected.has(p.permissionId)
                return (
                  <Button
                    key={p.permissionId}
                    variant="plain"
                    type="button"
                    aria-pressed={isOn}
                    onClick={() => toggle(p.permissionId)}
                    className={cn(
                      'rogym-choice-chip flex items-center gap-2 border border-line-subtle bg-surface-sunken px-3 py-2.5 text-left text-sm',
                      isOn && 'is-active'
                    )}
                  >
                    <Text
                      className={cn(
                        'flex h-5 w-5 shrink-0 items-center justify-center rounded-md',
                        isOn ? 'bg-action-primary' : 'bg-surface-card'
                      )}
                    >
                      {isOn && <Check size={12} className="text-action-primary-fg" />}
                    </Text>
                    <Text className="block">
                      <Text className="block font-medium">{p.code}</Text>
                      <Text className="block text-xs opacity-70">{p.name}</Text>
                    </Text>
                  </Button>
                )
              })}
            </Grid>
          </section>
        ))}
      </Box>
    </Modal>
  )
}
