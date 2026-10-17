import { useEffect, useState, useCallback } from 'react'
import { Check, Pencil, Users } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { getApiError, isApiConflict } from '@/lib/api-error'
import { cn } from '@/lib/utils'
import { rbacService, type Group, type GroupDetail, type Permission } from '@/services/rbac.service'
import { Button, Card, Form, Modal } from '@/components/ui'
import {
  OwnerEmptyState,
  OwnerErrorState,
  OwnerPage,
  OwnerPageHeader,
  OwnerPagination,
  OwnerSearchToolbar,
  OwnerSkeleton,
} from '@/components/OwnerUI'

const PAGE_SIZE = 20

const SYSTEM_GROUPS = new Set(['owner', 'staff', 'trainer', 'member'])

function EditGroupModal({
  group,
  onClose,
  onUpdated,
}: Readonly<{
  group: Group
  onClose: () => void
  onUpdated: (g: Group) => void
}>) {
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
          <div className="rounded-xl border border-status-danger-border bg-status-danger-bg px-4 py-3 text-sm text-status-danger-fg">
            {error}
          </div>
        )}
        <div>
          <label htmlFor="edit-group-name" className="rogym-field-label mb-1.5 block">
            {t('rbac.groups.editModal.groupName')}
          </label>
          <input id="edit-group-name" type="text" value={group.name} className="rogym-input" disabled />
        </div>
        <div>
          <label htmlFor="edit-group-description" className="rogym-field-label mb-1.5 block">
            {t('rbac.groups.editModal.description')}
          </label>
          <textarea
            id="edit-group-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="rogym-input min-h-[80px] resize-none"
            placeholder={t('rbac.groups.editModal.descPlaceholder')}
            required
          />
        </div>
      </Form>
    </Modal>
  )
}

function PermissionsModal({
  group,
  allPermissions,
  onClose,
  onSaved,
}: Readonly<{
  group: GroupDetail
  allPermissions: Permission[]
  onClose: () => void
  onSaved?: () => void
}>) {
  const { t } = useTranslation('owner')
  const { t: tCommon } = useTranslation('common')
  const [selected, setSelected] = useState<Set<string>>(
    new Set(group.permissions.map((p) => p.permissionId))
  )
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Group by resource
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
        <div className="mx-6 mt-4 rounded-xl border border-status-danger-border bg-status-danger-bg px-4 py-3 text-sm text-status-danger-fg">
          {error}
        </div>
      )}

      <div className="space-y-6 p-6">
        {Object.entries(grouped).map(([resource, perms]) => (
          <div key={resource}>
            <h3 className="mb-3 text-xs font-bold uppercase tracking-widest text-action-accent">
              {resource}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {perms.map((p) => {
                const isOn = selected.has(p.permissionId)
                return (
                  // `border` + `bg-surface-sunken` override the plain variant's `border-0 bg-transparent`
                  // (utilities layer beats .rogym-choice-chip); `.is-active` still wins by specificity.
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
                    <span
                      className={cn(
                        'flex h-5 w-5 shrink-0 items-center justify-center rounded-md',
                        isOn ? 'bg-action-primary' : 'bg-surface-card'
                      )}
                    >
                      {isOn && <Check size={12} className="text-action-primary-fg" />}
                    </span>
                    <span className="block">
                      <span className="block font-medium">{p.code}</span>
                      <span className="block text-xs opacity-70">{p.name}</span>
                    </span>
                  </Button>
                )
              })}
            </div>
          </div>
        ))}
      </div>
    </Modal>
  )
}

export default function GroupsPage() {
  const { t } = useTranslation('owner')
  const { t: tCommon } = useTranslation('common')
  const [groups, setGroups] = useState<Group[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [search, setSearch] = useState('')

  const [allPermissions, setAllPermissions] = useState<Permission[]>([])
  const [editingGroup, setEditingGroup] = useState<Group | undefined>()
  const [permissionsGroup, setPermissionsGroup] = useState<GroupDetail | undefined>()
  const [permissionsError, setPermissionsError] = useState<string | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  const fetchGroups = useCallback(
    async (pg: number) => {
      setLoading(true)
      setError(null)
      try {
        const params = { page: pg, pageSize: PAGE_SIZE, search: search || undefined }
        const { data, total: fetchedTotal } = await rbacService.listGroups(params)
        setGroups(data)
        setTotal(fetchedTotal)
      } catch (err) {
        setError(getApiError(err, t('rbac.groups.loadFailed')))
      } finally {
        setLoading(false)
      }
    },
    [search, t]
  )

  useEffect(() => {
    void fetchGroups(page)
    rbacService
      .listPermissions({ pageSize: 100 })
      .then((r) => setAllPermissions(r.data))
      .catch(() => {})
  }, [fetchGroups, page])

  async function handleDelete(group: Group) {
    if (SYSTEM_GROUPS.has(group.name)) return
    setDeleteError(null)
    try {
      await rbacService.deleteGroup(group.groupId)
      setGroups((prev) => prev.filter((g) => g.groupId !== group.groupId))
      setTotal((t) => t - 1)
    } catch (err) {
      if (isApiConflict(err)) {
        setDeleteError(t('rbac.groups.deleteConflict'))
      } else {
        setDeleteError(getApiError(err, t('rbac.groups.deleteFailed')))
      }
    }
  }

  async function openPermissions(group: Group) {
    if (group.name === 'owner') return
    setPermissionsError(null)
    try {
      const detail = await rbacService.getGroup(group.groupId)
      setPermissionsGroup(detail)
    } catch (err) {
      setPermissionsError(getApiError(err, t('rbac.groups.permissionsLoadFailed')))
    }
  }

  function handleGroupUpdated(group: Group) {
    setGroups((prev) =>
      prev.some((g) => g.groupId === group.groupId)
        ? prev.map((g) => (g.groupId === group.groupId ? group : g))
        : [group, ...prev]
    )
    setEditingGroup(undefined)
  }

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))

  function renderGroupCard(group: Group) {
    const isSystem = SYSTEM_GROUPS.has(group.name)
    return (
      <Card
        as="article"
        key={group.groupId}
        variant="compact"
        padding="sm"
        className="flex flex-col gap-4"
      >
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-fg-primary">{group.name}</h3>
                {isSystem && (
                  <span className="rounded-sm border border-line-subtle bg-surface-sunken px-1.5 py-0.5 text-[10px] uppercase tracking-wider text-fg-dim">
                    {t('rbac.groups.systemBadge')}
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-xs text-fg-dim line-clamp-1">
                {group.description}
              </p>
            </div>
          </div>
        </div>
        <div className="flex gap-4 text-sm text-fg-secondary">
          <span className="flex items-center gap-1">
            <Users size={13} /> {t('rbac.groups.memberCount', { count: group.memberCount })}
          </span>
          <span>{t('rbac.groups.permissionCount', { count: group.permissionCount })}</span>
        </div>
        <div className="mb-1 min-h-[88px] rounded-xl border border-line-subtle bg-surface-sunken p-3">
          <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-fg-dim">
            {t('rbac.groups.assignedPermissions')}
          </div>
          {group.permissions && group.permissions.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {group.permissions.slice(0, 6).map((permission) => (
                <span
                  key={permission.permissionId}
                  className="max-w-full truncate rounded-lg border border-action-primary-soft-border bg-action-primary-soft px-2 py-1 text-[11px] font-medium text-action-accent"
                  title={`${permission.code} - ${permission.name}`}
                >
                  {permission.code}
                </span>
              ))}
              {group.permissions.length > 6 && (
                <span className="rounded-lg border border-line-subtle bg-surface-sunken px-2 py-1 text-[11px] font-medium text-fg-secondary">
                  {t('rbac.groups.morePermissions', { count: group.permissions.length - 6 })}
                </span>
              )}
            </div>
          ) : (
            <p className="text-xs text-fg-dim">{t('rbac.groups.noPermissions')}</p>
          )}
        </div>
        <div className="mt-auto flex gap-2 pt-2">
          {group.name === 'owner' ? (
            <div className="flex-1 rounded-xl border border-status-warning-border bg-status-warning-bg px-3 py-2 text-xs font-medium text-status-warning-fg">
              {t('rbac.groups.ownerNote')}
            </div>
          ) : (
            <Button
              variant="outline-white"
              className="flex-1 text-xs"
              onClick={() => {
                void openPermissions(group)
              }}
            >
              {t('rbac.groups.assignBtn')}
            </Button>
          )}
          {!isSystem && (
            <Button
              variant="icon"
              onClick={() => setEditingGroup(group)}
              aria-label={tCommon('button.edit')}
            >
              <Pencil size={15} />
            </Button>
          )}
          {!isSystem && (
            <Button
              variant="danger"
              size="nav"
              className="text-xs"
              onClick={() => {
                void handleDelete(group)
              }}
            >
              {tCommon('button.delete')}
            </Button>
          )}
        </div>
      </Card>
    )
  }

  function renderContent() {
    if (loading) return <OwnerSkeleton rows={6} />
    if (error) {
      return (
        <OwnerErrorState
          message={error}
          onRetry={() => {
            void fetchGroups(page)
          }}
        />
      )
    }
    if (groups.length === 0) {
      return (
        <OwnerEmptyState
          title={t('rbac.groups.notFound')}
          description={t('rbac.groups.notFoundDesc')}
        />
      )
    }
    return (
      <>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {groups.map(renderGroupCard)}
        </div>

        <OwnerPagination page={page} totalPages={totalPages} onPageChange={setPage} />
      </>
    )
  }

  return (
    <OwnerPage>
      <OwnerPageHeader
        eyebrow={t('rbac.groups.eyebrow')}
        title={t('rbac.groups.title')}
        description={t('rbac.groups.totalCount', { total })}
      />

      <OwnerSearchToolbar
        value={search}
        onChange={(v: string) => {
          setSearch(v)
          setPage(1)
        }}
        placeholder={t('rbac.groups.searchPlaceholder')}
      />

      {deleteError && (
        <div className="rounded-xl border border-status-danger-border bg-status-danger-bg px-4 py-3 text-sm text-status-danger-fg">
          {deleteError}
        </div>
      )}

      {permissionsError && (
        <div className="rounded-xl border border-status-danger-border bg-status-danger-bg px-4 py-3 text-sm text-status-danger-fg">
          {permissionsError}
        </div>
      )}

      {renderContent()}

      {editingGroup && (
        <EditGroupModal
          group={editingGroup}
          onClose={() => setEditingGroup(undefined)}
          onUpdated={handleGroupUpdated}
        />
      )}

      {permissionsGroup && (
        <PermissionsModal
          group={permissionsGroup}
          allPermissions={allPermissions}
          onClose={() => setPermissionsGroup(undefined)}
          onSaved={() => {
            void fetchGroups(page)
          }}
        />
      )}
    </OwnerPage>
  )
}
