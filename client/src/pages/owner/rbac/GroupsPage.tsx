import { useTranslation } from 'react-i18next'
import { SearchToolbar } from '@/components/ui/forms'
import { Page, PageEmptyState, PageErrorState, PageHeader, PageSkeleton } from '@/components/ui/layout'
import { Pagination } from '@/components/ui/navigation'
import { GroupCard } from './GroupCard'
import { GroupFormModal } from './GroupFormModal'
import { GroupPermissionsMatrix } from './GroupPermissionsMatrix'
import { useRbacGroups } from './useRbacGroups'

export default function GroupsPage() {
  const { t } = useTranslation('owner')
  const rbac = useRbacGroups()

  function renderContent() {
    if (rbac.loading) return <PageSkeleton rows={6} />
    if (rbac.error) {
      return (
        <PageErrorState
          message={rbac.error}
          onRetry={() => {
            void rbac.fetchGroups(rbac.page)
          }}
        />
      )
    }
    if (rbac.groups.length === 0) {
      return (
        <PageEmptyState
          title={t('rbac.groups.notFound')}
          description={t('rbac.groups.notFoundDesc')}
        />
      )
    }
    return (
      <>
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rbac.groups.map((group) => (
            <GroupCard
              key={group.groupId}
              group={group}
              onOpenPermissions={(g) => {
                void rbac.openPermissions(g)
              }}
              onEdit={rbac.setEditingGroup}
              onDelete={(g) => {
                void rbac.handleDelete(g)
              }}
            />
          ))}
        </section>

        <Pagination page={rbac.page} totalPages={rbac.totalPages} onPageChange={rbac.setPage} />
      </>
    )
  }

  return (
    <Page>
      <PageHeader
        eyebrow={t('rbac.groups.eyebrow')}
        title={t('rbac.groups.title')}
        description={t('rbac.groups.totalCount', { total: rbac.total })}
      />

      <SearchToolbar
        value={rbac.search}
        onChange={rbac.handleSearchChange}
        placeholder={t('rbac.groups.searchPlaceholder')}
      />

      {rbac.deleteError && (
        <p
          role="alert"
          className="rounded-xl border border-status-danger-border bg-status-danger-bg px-4 py-3 text-sm text-status-danger-fg"
        >
          {rbac.deleteError}
        </p>
      )}

      {rbac.permissionsError && (
        <p
          role="alert"
          className="rounded-xl border border-status-danger-border bg-status-danger-bg px-4 py-3 text-sm text-status-danger-fg"
        >
          {rbac.permissionsError}
        </p>
      )}

      {renderContent()}

      {rbac.editingGroup && (
        <GroupFormModal
          group={rbac.editingGroup}
          onClose={() => rbac.setEditingGroup(undefined)}
          onUpdated={rbac.handleGroupUpdated}
        />
      )}

      {rbac.permissionsGroup && (
        <GroupPermissionsMatrix
          group={rbac.permissionsGroup}
          allPermissions={rbac.allPermissions}
          onClose={() => rbac.setPermissionsGroup(undefined)}
          onSaved={() => {
            void rbac.fetchGroups(rbac.page)
          }}
        />
      )}
    </Page>
  )
}
