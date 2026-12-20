import api from './api'
import type {
  TrainingSession,
  TrainingSessionDetail,
  TrainingSessionPayload,
  TrainerAvailabilityData,
  MemberActivePlanBookingData,
  CreateMemberBookingPayload,
} from '@/types/training-session'

export const trainingSessionService = {
  getSessions: async ({
    signal,
    ...params
  }: {
    memberId?: string
    trainerStaffId?: string
    roomId?: string
    status?: string
    from?: string
    to?: string
    sort?: string
    page?: number
    pageSize?: number
    signal?: AbortSignal
  } = {}): Promise<{ data: TrainingSession[]; total: number }> => {
    const res = await api.get<{
      success: boolean
      data: TrainingSession[]
      meta?: { totalItems: number }
    }>('/training-sessions', { params, ...(signal ? { signal } : {}) })
    return {
      data: res.data.data,
      total: res.data.meta?.totalItems ?? res.data.data.length,
    }
  },

  getSession: async ({
    id,
    signal,
  }: {
    id: string
    signal?: AbortSignal
  }): Promise<TrainingSessionDetail> => {
    const res = await api.get<{ success: boolean; data: TrainingSessionDetail }>(
      `/training-sessions/${id}`,
      { signal }
    )
    return res.data.data
  },

  createSession: async (
    data: Required<Pick<TrainingSessionPayload, 'memberId' | 'roomId' | 'startTime' | 'endTime'>> &
      Pick<TrainingSessionPayload, 'assignmentId' | 'planDayId'>
  ): Promise<TrainingSession> => {
    const res = await api.post<{ success: boolean; data: TrainingSession }>(
      '/training-sessions',
      data
    )
    return res.data.data
  },

  updateSession: async (
    id: string,
    data: Omit<TrainingSessionPayload, 'memberId'>
  ): Promise<TrainingSession> => {
    const res = await api.patch<{ success: boolean; data: TrainingSession }>(
      `/training-sessions/${id}`,
      data
    )
    return res.data.data
  },

  cancelSession: async (id: string, reason?: string): Promise<void> => {
    await api.post(`/training-sessions/${id}/cancel`, { reason })
  },

  updateSessionStatus: async (
    id: string,
    status: 'in_progress' | 'completed'
  ): Promise<TrainingSession> => {
    const res = await api.post<{ success: boolean; data: TrainingSession }>(
      `/training-sessions/${id}/status`,
      { status }
    )
    return res.data.data
  },

  getTrainerAvailability: async (date: string): Promise<TrainerAvailabilityData> => {
    const res = await api.get<
      TrainerAvailabilityData & { success: boolean; data?: TrainerAvailabilityData }
    >('/training-sessions/trainer-availability', { params: { date } })
    return (res.data?.data ?? res.data) as TrainerAvailabilityData
  },

  getTrainerAvailabilityForTrainer: async ({
    date,
    trainerStaffId,
    memberId,
    signal,
  }: {
    date: string
    trainerStaffId: string
    memberId?: string
    signal?: AbortSignal
  }): Promise<TrainerAvailabilityData> => {
    const params = new URLSearchParams({ date })
    if (trainerStaffId) params.set('trainerStaffId', trainerStaffId)
    if (memberId) params.set('memberId', memberId)
    const res = await api.get<TrainerAvailabilityData>(
      `/training-sessions/trainer-availability-for-trainer?${params.toString()}`,
      { signal }
    )
    return res.data
  },

  getActivePlanDaysForBooking: async ({
    signal,
  }: { signal?: AbortSignal } = {}): Promise<MemberActivePlanBookingData> => {
    const res = await api.get<{ success: boolean; data: MemberActivePlanBookingData }>(
      '/training-sessions/member-booking/plan-days',
      { signal }
    )
    return res.data.data
  },

  bookSession: async (payload: CreateMemberBookingPayload): Promise<TrainingSession> => {
    const res = await api.post<{ success: boolean; data: TrainingSession }>(
      '/training-sessions/book',
      payload
    )
    return res.data.data
  },

  cancelBooking: async (
    sessionId: string,
    reason: string
  ): Promise<{ success: boolean; message: string }> => {
    const res = await api.post<{ success: boolean; message: string }>(
      `/training-sessions/${sessionId}/cancel-booking`,
      { reason }
    )
    return res.data
  },
}
