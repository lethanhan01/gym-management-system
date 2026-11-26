import api from './api'
import type { Trainer } from '@/types/trainer'

const trainerService = {
  list: async ({ signal }: { signal?: AbortSignal } = {}): Promise<Trainer[]> => {
    const res = await api.get<{ success: boolean; data: Trainer[] }>('/staff/trainers', { signal })
    return res.data.data
  },
}

export default trainerService
