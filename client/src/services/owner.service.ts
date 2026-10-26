import api from './api'
import type { OwnerProfile } from '@/types/owner'

export const ownerService = {
  getMe: async (): Promise<OwnerProfile> => {
    const res = await api.get<{ success: boolean; data: OwnerProfile }>('/auth/me')
    return res.data.data
  },
}
