import { Pencil, Users } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { Group } from '@/types/rbac'
import { Button } from '@/components/ui/actions'
import { Card } from '@/components/ui/data-display'
import { Box, Flex } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'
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
      <header className="flex items-start justify-between">
        <Flex align="center" gap={3}>
          <Box>
            <Flex align="center" gap={2}>
              <h2 className="font-bold text-fg-primary">{group.name}</h2>
              {isSystem && (
                <Text className="rounded-sm border border-line-subtle bg-surface-sunken px-1.5 py-0.5 text-[10px] uppercase tracking-wider text-fg-dim">
                  {t('rbac.groups.systemBadge')}
                </Text>
              )}
            </Flex>
            <p className="mt-0.5 text-xs text-fg-dim line-clamp-1">{group.description}</p>
          </Box>
        </Flex>
      </header>

      <Flex gap={4} className="text-sm text-fg-secondary">
        <Text className="inline-flex items-center gap-1">
          <Users size={13} /> {t('rbac.groups.memberCount', { count: group.memberCount })}
        </Text>
        <Text>{t('rbac.groups.permissionCount', { count: group.permissionCount })}</Text>
      </Flex>

      <section className="mb-1 min-h-22 rounded-xl border border-line-subtle bg-surface-sunken p-3">
        <h3 className="mb-2 text-[11px] font-bold uppercase tracking-wider text-fg-dim">
          {t('rbac.groups.assignedPermissions')}
        </h3>
        {group.permissions && group.permissions.length > 0 ? (
          <ul className="flex flex-wrap gap-1.5">
            {group.permissions.slice(0, 6).map((permission) => (
              <li
                key={permission.permissionId}
                className="max-w-full truncate rounded-lg border border-action-primary-soft-border bg-action-primary-soft px-2 py-1 text-[11px] font-medium text-action-accent"
                title={`${permission.code} - ${permission.name}`}
              >
                {permission.code}
              </li>
            ))}
            {group.permissions.length > 6 && (
              <li className="rounded-lg border border-line-subtle bg-surface-sunken px-2 py-1 text-[11px] font-medium text-fg-secondary">
                {t('rbac.groups.morePermissions', { count: group.permissions.length - 6 })}
              </li>
            )}
          </ul>
        ) : (
          <p className="text-xs text-fg-dim">{t('rbac.groups.noPermissions')}</p>
        )}
      </section>

      <footer className="mt-auto flex gap-2 pt-2">
        {group.name === 'owner' ? (
          <p className="flex-1 rounded-xl border border-status-warning-border bg-status-warning-bg px-3 py-2 text-xs font-medium text-status-warning-fg">
            {t('rbac.groups.ownerNote')}
          </p>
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
      </footer>
    </Card>
  )
}
