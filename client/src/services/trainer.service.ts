import api from './api'
import type { Trainer } from '@/types/trainer'

const trainerService = {
  list: async (): Promise<Trainer[]> => {
    const res = await api.get<{ success: boolean; data: Trainer[] }>('/staff/trainers')
    return res.data.data
  },
}

export default trainerService
