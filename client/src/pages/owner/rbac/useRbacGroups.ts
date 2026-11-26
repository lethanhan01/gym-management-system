import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { getApiError, isApiConflict } from '@/lib/api-error'
import { rbacService } from '@/services/rbac.service'
import type { Group, GroupDetail, Permission } from '@/types/rbac'

export const PAGE_SIZE = 20
export const SYSTEM_GROUPS = new Set(['owner', 'staff', 'trainer', 'member'])

export function useRbacGroups() {
  const { t } = useTranslation('owner')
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

  const handleDelete = useCallback(
    async (group: Group) => {
      if (SYSTEM_GROUPS.has(group.name)) return
      setDeleteError(null)
      try {
        await rbacService.deleteGroup(group.groupId)
        setGroups((prev) => prev.filter((g) => g.groupId !== group.groupId))
        setTotal((prevTotal) => prevTotal - 1)
      } catch (err) {
        if (isApiConflict(err)) {
          setDeleteError(t('rbac.groups.deleteConflict'))
        } else {
          setDeleteError(getApiError(err, t('rbac.groups.deleteFailed')))
        }
      }
    },
    [t]
  )

  const openPermissions = useCallback(
    async (group: Group) => {
      if (group.name === 'owner') return
      setPermissionsError(null)
      try {
        const detail = await rbacService.getGroup({ id: group.groupId })
        setPermissionsGroup(detail)
      } catch (err) {
        setPermissionsError(getApiError(err, t('rbac.groups.permissionsLoadFailed')))
      }
    },
    [t]
  )

  const handleGroupUpdated = useCallback((group: Group) => {
    setGroups((prev) =>
      prev.some((g) => g.groupId === group.groupId)
        ? prev.map((g) => (g.groupId === group.groupId ? group : g))
        : [group, ...prev]
    )
    setEditingGroup(undefined)
  }, [])

  const handleSearchChange = useCallback((value: string) => {
    setSearch(value)
    setPage(1)
  }, [])

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))

  return {
    groups,
    total,
    totalPages,
    page,
    setPage,
    loading,
    error,
    search,
    handleSearchChange,
    allPermissions,
    editingGroup,
    setEditingGroup,
    permissionsGroup,
    setPermissionsGroup,
    permissionsError,
    deleteError,
    fetchGroups,
    handleDelete,
    openPermissions,
    handleGroupUpdated,
  }
}
