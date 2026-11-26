import { Pencil, Users } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { Group } from '@/types/rbac'
import { Button } from '@/components/ui/actions'
import { Card } from '@/components/ui/data-display'
import { SYSTEM_GROUPS } from './useRbacGroups'

interface GroupCardProps {
  group: Group
  onOpenPermissions: (group: Group) => void
  onEdit: (group: Group) => void
  onDelete: (group: Group) => void
}

export function GroupCard({
  group,
  onOpenPermissions,
  onEdit,
  onDelete,
}: Readonly<GroupCardProps>) {
  const { t } = useTranslation('owner')
  const { t: tCommon } = useTranslation('common')
  const isSystem = SYSTEM_GROUPS.has(group.name)

  return (
    <Card as="article" variant="compact" padding="sm" className="flex flex-col gap-4">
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
            <p className="mt-0.5 text-xs text-fg-dim line-clamp-1">{group.description}</p>
          </div>
        </div>
      </div>

      <div className="flex gap-4 text-sm text-fg-secondary">
        <span className="flex items-center gap-1">
          <Users size={13} /> {t('rbac.groups.memberCount', { count: group.memberCount })}
        </span>
        <span>{t('rbac.groups.permissionCount', { count: group.permissionCount })}</span>
      </div>

      <div className="mb-1 min-h-22 rounded-xl border border-line-subtle bg-surface-sunken p-3">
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
            onClick={() => onOpenPermissions(group)}
          >
            {t('rbac.groups.assignBtn')}
          </Button>
        )}
        {!isSystem && (
          <Button variant="icon" onClick={() => onEdit(group)} aria-label={tCommon('button.edit')}>
            <Pencil size={15} />
          </Button>
        )}
        {!isSystem && (
          <Button variant="danger" size="nav" className="text-xs" onClick={() => onDelete(group)}>
            {tCommon('button.delete')}
          </Button>
        )}
      </div>
    </Card>
  )
}
