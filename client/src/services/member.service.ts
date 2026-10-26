import api from './api'

import type {
  MemberProfile,
  MemberProgress,
  TrainerStudentSummary,
  TrainerStudentDetail,
  TrainerSummary,
  TrainerReviewDetail,
  GetTrainerReviewsParams,
  ListMembersParams,
  CreateMemberDto,
  CreateMemberResult,
  CreateProgressDto,
} from '@/types/member'

export const memberService = {
  list: async (
    params: ListMembersParams = {}
  ): Promise<{
    data: TrainerStudentSummary[]
    total: number
    page: number
    totalPages: number
  }> => {
    const res = await api.get<{
      success: boolean
      data: TrainerStudentSummary[]
      meta?: { page: number; totalItems: number; totalPages: number }
    }>('/members', { params })
    return {
      data: res.data.data,
      total: res.data.meta?.totalItems ?? res.data.data.length,
      page: res.data.meta?.page ?? params.page ?? 1,
      totalPages: res.data.meta?.totalPages ?? 1,
    }
  },

  getById: async (memberId: string): Promise<TrainerStudentDetail> => {
    const res = await api.get<{ success: boolean; data: TrainerStudentDetail }>(
      `/members/${memberId}`
    )
    return res.data.data
  },

  getProfile: async (_memberId: string): Promise<MemberProfile> => {
    const res = await api.get<{ success: boolean; data: MemberProfile }>('/members/me')
    return res.data.data
  },

  updateProfile: async (
    _memberId: string,
    data: Partial<Pick<MemberProfile, 'fullName' | 'phone' | 'dateOfBirth' | 'address'>>
  ): Promise<MemberProfile> => {
    const res = await api.patch<{ success: boolean; data: MemberProfile }>('/members/me', data)
    return res.data.data
  },

  getProgress: async (
    memberId: string,
    params?: { from?: string; to?: string; limit?: number }
  ): Promise<MemberProgress[]> => {
    const res = await api.get<{ success: boolean; data: MemberProgress[] }>(
      `/members/${memberId}/progress`, // training controller: GET /members/:id/progress
      { params }
    )
    return res.data.data
  },

  createProgress: async (memberId: string, data: CreateProgressDto): Promise<MemberProgress> => {
    const res = await api.post<{ success: boolean; data: MemberProgress }>(
      `/members/${memberId}/progress`,
      data
    )
    return res.data.data
  },

  deleteProgress: async (progressId: string): Promise<void> => {
    await api.delete(`/member-progress/${progressId}`)
  },

  getAvailableTrainers: async (): Promise<TrainerSummary[]> => {
    const res = await api.get<{ success: boolean; data: TrainerSummary[] }>('/members/me/trainers')
    return res.data.data
  },

  getTrainerReviews: async (
    staffId: string,
    params?: GetTrainerReviewsParams
  ): Promise<TrainerReviewDetail> => {
    const res = await api.get<{ success: boolean; data: TrainerReviewDetail }>(
      `/members/me/trainers/${staffId}/reviews`,
      { params }
    )
    return res.data.data
  },

  selfAssignTrainer: async (
    trainerId: number | null
  ): Promise<{ primaryTrainerId: string | null; trainerName: string | null }> => {
    const res = await api.patch<{
      success: boolean
      data: { primaryTrainerId: string | null; trainerName: string | null }
    }>('/members/me/trainer', { trainerId })
    return res.data.data
  },

  recordSelfProgress: async (data: {
    weight: number
    height?: number
  }): Promise<MemberProgress> => {
    const res = await api.post<{ success: boolean; data: MemberProgress }>(
      '/members/me/progress',
      data
    )
    return res.data.data
  },

  createMember: async (data: CreateMemberDto): Promise<CreateMemberResult> => {
    const res = await api.post<{ success: boolean; data: CreateMemberResult }>('/members', data)
    return res.data.data
  },
}
