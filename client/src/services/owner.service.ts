import api from './api'
import type { OwnerProfile } from '@/types/owner'

export const ownerService = {
  getMe: async ({ signal }: { signal?: AbortSignal } = {}): Promise<OwnerProfile> => {
    const res = await api.get<{ success: boolean; data: OwnerProfile }>('/auth/me', { signal })
    return res.data.data
  },
}
