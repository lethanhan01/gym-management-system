import { useEffect, useState } from 'react'
import { Lock } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Badge, type BadgeTone } from '@/components/ui/data-display'
import { SearchToolbar, Select } from '@/components/ui/forms'
import { Box, Grid, Page, PageEmptyState, PageErrorState, PageHeader, PageSkeleton } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'
import { rbacService } from '@/services/rbac.service'
import type { Permission } from '@/types/rbac'

const ACTION_TONE: Record<string, BadgeTone> = {
  read: 'info',
  create: 'success',
  update: 'warning',
  delete: 'danger',
  manage: 'accent',
  view: 'info',
  handle: 'warning',
  checkin: 'success',
  report: 'accent',
  resolve: 'success',
}

function getActionTone(code: string): BadgeTone {
  const parts = code.split('.')
  return ACTION_TONE[parts[1]] ?? 'neutral'
}

export default function PermissionsPage() {
  const { t } = useTranslation('owner')

  const RESOURCES = [
    { value: '', label: t('rbac.permissions.resources.all') },
    { value: 'user', label: t('rbac.permissions.resources.user') },
    { value: 'member', label: t('rbac.permissions.resources.member') },
    { value: 'staff', label: t('rbac.permissions.resources.staff') },
    { value: 'package', label: t('rbac.permissions.resources.package') },
    { value: 'subscription', label: t('rbac.permissions.resources.subscription') },
    { value: 'payment', label: t('rbac.permissions.resources.payment') },
    { value: 'room', label: t('rbac.permissions.resources.room') },
    { value: 'equipment', label: t('rbac.permissions.resources.equipment') },
    { value: 'maintenance', label: t('rbac.permissions.resources.maintenance') },
    { value: 'session', label: t('rbac.permissions.resources.session') },
    { value: 'exercise', label: t('rbac.permissions.resources.exercise') },
    { value: 'workout_plan', label: t('rbac.permissions.resources.workout_plan') },
    { value: 'workout_log', label: t('rbac.permissions.resources.workout_log') },
    { value: 'attendance', label: t('rbac.permissions.resources.attendance') },
    { value: 'progress', label: t('rbac.permissions.resources.progress') },
    { value: 'feedback', label: t('rbac.permissions.resources.feedback') },
    { value: 'schedule', label: t('rbac.permissions.resources.schedule') },
    { value: 'report', label: t('rbac.permissions.resources.report') },
    { value: 'rbac', label: t('rbac.permissions.resources.rbac') },
  ]

  const ACTION_LABEL: Record<string, string> = {
    read: t('rbac.permissions.actions.read'),
    create: t('rbac.permissions.actions.create'),
    update: t('rbac.permissions.actions.update'),
    delete: t('rbac.permissions.actions.delete'),
    manage: t('rbac.permissions.actions.manage'),
    view: t('rbac.permissions.actions.view'),
    handle: t('rbac.permissions.actions.handle'),
    checkin: t('rbac.permissions.actions.checkin'),
    report: t('rbac.permissions.actions.report'),
    resolve: t('rbac.permissions.actions.resolve'),
  }

  function getAction(code: string): string {
    const parts = code.split('.')
    return ACTION_LABEL[parts[1]] ?? parts[1] ?? ''
  }

  const [permissions, setPermissions] = useState<Permission[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [search, setSearch] = useState('')
  const [resource, setResource] = useState('')

  useEffect(() => {
    setLoading(true)
    rbacService
      .listPermissions({ pageSize: 100, resource: resource || undefined })
      .then(({ data }) => setPermissions(data))
      .catch(() => setError(t('rbac.permissions.loadFailed')))
      .finally(() => setLoading(false))
  }, [resource, t])

  const filtered = permissions.filter(
    (p) =>
      !search ||
      p.code.toLowerCase().includes(search.toLowerCase()) ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      (p.description ?? '').toLowerCase().includes(search.toLowerCase())
  )

  const grouped = filtered.reduce<Record<string, Permission[]>>((acc, p) => {
    const resource = p.code.split('.')[0]
    if (!acc[resource]) acc[resource] = []
    acc[resource].push(p)
    return acc
  }, {})

  return (
    <Page>
      <PageHeader
        eyebrow={t('rbac.permissions.eyebrow')}
        title={t('rbac.permissions.catalogTitle')}
        description={t('rbac.permissions.totalCount', { count: permissions.length })}
      />

      {/* Filters */}
      <SearchToolbar
        value={search}
        onChange={setSearch}
        placeholder={t('rbac.permissions.searchPlaceholder')}
        filters={
          <Select
            id="permissions-resource-filter"
            ariaLabel={t('rbac.permissions.resources.all')}
            value={resource}
            onValueChange={setResource}
            className="w-full sm:w-[160px]"
            options={RESOURCES}
          />
        }
      />

      {loading ? (
        <PageSkeleton rows={8} />
      ) : error ? (
        <PageErrorState message={error} onRetry={() => window.location.reload()} />
      ) : (
        <Box className="space-y-4 md:space-y-8">
          {Object.entries(grouped).map(([res, perms]) => (
            <section key={res}>
              <header className="mb-3 flex items-center gap-3">
                <h2 className="text-sm font-bold uppercase tracking-wider text-action-accent">
                  {RESOURCES.find((r) => r.value === res.toLowerCase())?.label ?? res}
                </h2>
                <hr aria-hidden="true" className="h-px flex-1 border-0 border-t border-line-subtle" />
                <Text className="text-xs text-fg-dim">
                  {t('rbac.permissions.sectionCount', { count: perms.length })}
                </Text>
              </header>
              <Grid cols={1} smCols={2} lgCols={3} gap={2}>
                {perms.map((p) => (
                  <article
                    key={p.permissionId}
                    className="rounded-xl border border-line-subtle bg-surface-sunken p-4"
                  >
                    <header className="mb-2 flex items-start justify-between gap-2">
                      <code className="text-xs font-mono text-action-accent">{p.code}</code>
                      <Badge size="xs" tone={getActionTone(p.code)} className="uppercase">
                        {getAction(p.code)}
                      </Badge>
                    </header>
                    <p className="text-sm font-medium text-fg-primary">{p.name}</p>
                    {p.description && (
                      <p className="mt-1 text-xs text-fg-dim">{p.description}</p>
                    )}
                  </article>
                ))}
              </Grid>
            </section>
          ))}
          {Object.keys(grouped).length === 0 && (
            <PageEmptyState
              title={t('rbac.permissions.notFound')}
              description={t('rbac.permissions.notFoundDesc')}
            />
          )}
        </Box>
      )}

      <aside className="flex items-center gap-2 rounded-xl border border-line-subtle bg-surface-sunken p-4 text-xs text-fg-dim">
        <Lock size={14} />
        {t('rbac.permissions.readonlyNote')}
      </aside>
    </Page>
  )
}
