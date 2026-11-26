import api from './api'
import type {
  Package,
  ListPackagesParams,
  CreatePackageDto,
  UpdatePackageDto,
  PackageMeta,
  PackageStatus,
} from '@/types/package'

const packageService = {
  async list({
    signal,
    ...params
  }: ListPackagesParams & { signal?: AbortSignal } = {}): Promise<{
    data: Package[]
    meta: PackageMeta
  }> {
    const res = await api.get<{ success: boolean; data: Package[]; meta: PackageMeta }>('/packages', {
      params,
      signal,
    })
    return { data: res.data.data, meta: res.data.meta }
  },

  async get({ id, signal }: { id: string; signal?: AbortSignal }): Promise<Package> {
    const res = await api.get<{ success: boolean; data: Package }>(`/packages/${id}`, { signal })
    return res.data.data
  },

  async create(dto: CreatePackageDto): Promise<Package> {
    const res = await api.post<{ success: boolean; data: Package }>('/packages', dto)
    return res.data.data
  },

  async update(id: string, dto: UpdatePackageDto): Promise<Package> {
    const res = await api.patch<{ success: boolean; data: Package }>(`/packages/${id}`, dto)
    return res.data.data
  },

  async updateStatus(id: string, status: PackageStatus): Promise<Package> {
    const res = await api.patch<{ success: boolean; data: Package }>(`/packages/${id}/status`, { status })
    return res.data.data
  },

  async delete(id: string): Promise<void> {
    await api.delete(`/packages/${id}`)
  },
}

export default packageService
