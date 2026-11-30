import api from './api'
import type { ChatMessage } from '@/types/chat'
import type {
  AssignNutritionPlanDto,
  CopyNutritionDayDto,
  CreateNutritionPlanDto,
  LineDeliveryStatus,
  MemberNutritionAssignment,
  NutritionMealItemInput,
  NutritionPlan,
  NutritionPlanMeal,
  NutritionPlanMealItem,
  SendNutritionConsultationDto,
  UpdateNutritionPlanDto,
  UpsertNutritionMealDto,
} from '@/types/nutrition'

export const nutritionService = {
  getPlans: async ({ signal }: { signal?: AbortSignal } = {}): Promise<NutritionPlan[]> => {
    const res = await api.get<{ success: boolean; data: NutritionPlan[] }>('/nutrition-plans', {
      signal,
    })
    return res.data.data
  },

  getPlan: async ({
    id,
    signal,
  }: {
    id: string
    signal?: AbortSignal
  }): Promise<NutritionPlan> => {
    const res = await api.get<{ success: boolean; data: NutritionPlan }>(
      `/nutrition-plans/${id}`,
      { signal }
    )
    return res.data.data
  },

  createPlan: async (dto: CreateNutritionPlanDto): Promise<NutritionPlan> => {
    const res = await api.post<{ success: boolean; data: NutritionPlan }>('/nutrition-plans', dto)
    return res.data.data
  },

  updatePlan: async (id: string, dto: UpdateNutritionPlanDto): Promise<NutritionPlan> => {
    const res = await api.patch<{ success: boolean; data: NutritionPlan }>(
      `/nutrition-plans/${id}`,
      dto
    )
    return res.data.data
  },

  duplicatePlan: async (id: string): Promise<NutritionPlan> => {
    const res = await api.post<{ success: boolean; data: NutritionPlan }>(
      `/nutrition-plans/${id}/duplicate`
    )
    return res.data.data
  },

  deletePlan: async (id: string): Promise<void> => {
    await api.delete(`/nutrition-plans/${id}`)
  },

  addMeal: async (planId: string, dto: UpsertNutritionMealDto): Promise<NutritionPlanMeal> => {
    const res = await api.post<{ success: boolean; data: NutritionPlanMeal }>(
      `/nutrition-plans/${planId}/meals`,
      dto
    )
    return res.data.data
  },

  updateMeal: async (
    planId: string,
    mealId: string,
    dto: Partial<UpsertNutritionMealDto>
  ): Promise<NutritionPlanMeal> => {
    const res = await api.patch<{ success: boolean; data: NutritionPlanMeal }>(
      `/nutrition-plans/${planId}/meals/${mealId}`,
      dto
    )
    return res.data.data
  },

  deleteMeal: async (planId: string, mealId: string): Promise<void> => {
    await api.delete(`/nutrition-plans/${planId}/meals/${mealId}`)
  },

  addMealItem: async (
    planId: string,
    mealId: string,
    dto: NutritionMealItemInput
  ): Promise<NutritionPlanMealItem> => {
    const res = await api.post<{ success: boolean; data: NutritionPlanMealItem }>(
      `/nutrition-plans/${planId}/meals/${mealId}/items`,
      dto
    )
    return res.data.data
  },

  updateMealItem: async (
    planId: string,
    mealId: string,
    itemId: string,
    dto: Partial<NutritionMealItemInput>
  ): Promise<NutritionPlanMealItem> => {
    const res = await api.patch<{ success: boolean; data: NutritionPlanMealItem }>(
      `/nutrition-plans/${planId}/meals/${mealId}/items/${itemId}`,
      dto
    )
    return res.data.data
  },

  deleteMealItem: async (planId: string, mealId: string, itemId: string): Promise<void> => {
    await api.delete(`/nutrition-plans/${planId}/meals/${mealId}/items/${itemId}`)
  },

  copyDay: async (
    planId: string,
    dayOfWeek: number,
    dto: CopyNutritionDayDto
  ): Promise<NutritionPlan> => {
    const res = await api.post<{ success: boolean; data: NutritionPlan }>(
      `/nutrition-plans/${planId}/days/${dayOfWeek}/copy`,
      dto
    )
    return res.data.data
  },

  getMemberAssignments: async ({
    memberId,
    signal,
  }: {
    memberId: string
    signal?: AbortSignal
  }): Promise<MemberNutritionAssignment[]> => {
    const res = await api.get<{ success: boolean; data: MemberNutritionAssignment[] }>(
      `/nutrition-plans/members/${memberId}/assignments`,
      { signal }
    )
    return res.data.data
  },

  assignPlan: async (
    memberId: string,
    dto: AssignNutritionPlanDto
  ): Promise<{ assignment: MemberNutritionAssignment; lineDeliveryStatus: LineDeliveryStatus }> => {
    const res = await api.post<{
      success: boolean
      data: { assignment: MemberNutritionAssignment; lineDeliveryStatus: LineDeliveryStatus }
    }>(`/nutrition-plans/members/${memberId}/assign`, dto)
    return res.data.data
  },

  unassignMember: async (assignmentId: string): Promise<void> => {
    await api.delete(`/nutrition-plans/assignments/${assignmentId}`)
  },

  sendConsultation: async (
    dto: SendNutritionConsultationDto
  ): Promise<{
    message: ChatMessage
    assignment?: MemberNutritionAssignment | null
    lineDeliveryStatus: LineDeliveryStatus
  }> => {
    const res = await api.post<{
      success: boolean
      data: {
        message: ChatMessage
        assignment?: MemberNutritionAssignment | null
        lineDeliveryStatus: LineDeliveryStatus
      }
    }>('/nutrition-plans/consultations', dto)
    return res.data.data
  },
}

export default nutritionService
