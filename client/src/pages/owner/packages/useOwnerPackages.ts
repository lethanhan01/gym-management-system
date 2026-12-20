import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { getApiError, isApiConflict } from '@/lib/api-error'
import packageService from '@/services/package.service'
import type { ListPackagesParams, Package } from '@/types/package'

export const PACKAGES_PAGE_SIZE = 20

export function useOwnerPackages() {
  const { t } = useTranslation('owner')
  const [packages, setPackages] = useState<Package[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<ListPackagesParams['status']>('active')

  const [editingPkg, setEditingPkg] = useState<Package | undefined>()
  const [showCreate, setShowCreate] = useState(false)
  const [deletingPkg, setDeletingPkg] = useState<Package | undefined>()
  const [deleting, setDeleting] = useState(false)

  const fetchPackages = useCallback(
    async (pg: number) => {
      setLoading(true)
      setError(null)
      try {
        const params: ListPackagesParams = {
          page: pg,
          pageSize: PACKAGES_PAGE_SIZE,
          status: statusFilter,
          search: search || undefined,
        }
        const { data, meta } = await packageService.list(params)
        setPackages(data)
        setTotal(meta.total)
      } catch (err) {
        setError(getApiError(err, t('packages.loadFailed')))
      } finally {
        setLoading(false)
      }
    },
    [search, statusFilter, t]
  )

  useEffect(() => {
    void fetchPackages(page)
  }, [fetchPackages, page])

  function handleSearchChange(val: string) {
    setSearch(val)
    setPage(1)
  }

  function handleStatusFilterChange(val: string) {
    setStatusFilter(val as ListPackagesParams['status'])
    setPage(1)
  }

  function handleSaved(pkg: Package) {
    setPackages((prev) =>
      prev.some((p) => p.packageId === pkg.packageId)
        ? prev.map((p) => (p.packageId === pkg.packageId ? pkg : p))
        : [pkg, ...prev]
    )
    setShowCreate(false)
    setEditingPkg(undefined)
  }

  async function handleDeleteConfirm() {
    if (!deletingPkg) return
    setDeleting(true)
    try {
      if (deletingPkg.status === 'active') {
        await packageService.updateStatus(deletingPkg.packageId, 'inactive')
      } else {
        await packageService.delete(deletingPkg.packageId)
      }
      setPackages((prev) => prev.filter((p) => p.packageId !== deletingPkg.packageId))
      setDeletingPkg(undefined)
      void fetchPackages(page)
    } catch (err) {
      if (isApiConflict(err)) {
        setError(t('packages.deleteModal.conflictError'))
      } else {
        setError(getApiError(err, t('packages.deleteModal.deleteFailed')))
      }
    } finally {
      setDeleting(false)
    }
  }

  const totalPages = Math.max(1, Math.ceil(total / PACKAGES_PAGE_SIZE))

  return {
    packages,
    total,
    page,
    totalPages,
    loading,
    error,
    search,
    statusFilter,
    editingPkg,
    showCreate,
    deletingPkg,
    deleting,
    setPage,
    setEditingPkg,
    setShowCreate,
    setDeletingPkg,
    fetchPackages,
    handleSearchChange,
    handleStatusFilterChange,
    handleSaved,
    handleDeleteConfirm,
  }
}
