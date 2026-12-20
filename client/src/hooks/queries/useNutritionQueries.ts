import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { queryKeys } from '@/lib/query-keys'
import nutritionService from '@/services/nutrition.service'
import type {
  AssignNutritionPlanDto,
  CopyNutritionDayDto,
  CreateNutritionPlanDto,
  NutritionMealItemInput,
  SendNutritionConsultationDto,
  UpdateNutritionPlanDto,
  UpsertNutritionMealDto,
} from '@/types/nutrition'

export function useNutritionPlans(enabled = true) {
  return useQuery({
    queryKey: queryKeys.nutrition.plans(),
    queryFn: ({ signal }) => nutritionService.getPlans({ signal }),
    enabled,
  })
}

export function useNutritionPlanDetail(planId?: string) {
  return useQuery({
    queryKey: queryKeys.nutrition.planDetail(planId ?? ''),
    queryFn: ({ signal }) => nutritionService.getPlan({ id: planId!, signal }),
    enabled: Boolean(planId),
  })
}

export function useMemberNutritionAssignments(memberId?: string) {
  return useQuery({
    queryKey: queryKeys.nutrition.memberAssignments(memberId ?? ''),
    queryFn: ({ signal }) => nutritionService.getMemberAssignments({ memberId: memberId!, signal }),
    enabled: Boolean(memberId),
  })
}

export function useCreateNutritionPlan() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (dto: CreateNutritionPlanDto) => nutritionService.createPlan(dto),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.nutrition.plans() })
    },
  })
}

export function useUpdateNutritionPlan(planId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (dto: UpdateNutritionPlanDto) => nutritionService.updatePlan(planId, dto),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.nutrition.plans() })
      void queryClient.invalidateQueries({ queryKey: queryKeys.nutrition.planDetail(planId) })
    },
  })
}

export function useDuplicateNutritionPlan() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (planId: string) => nutritionService.duplicatePlan(planId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.nutrition.plans() })
    },
  })
}

export function useDeleteNutritionPlan() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (planId: string) => nutritionService.deletePlan(planId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.nutrition.plans() })
    },
  })
}

export function useAddNutritionMeal(planId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (dto: UpsertNutritionMealDto) => nutritionService.addMeal(planId, dto),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.nutrition.planDetail(planId) })
      void queryClient.invalidateQueries({ queryKey: queryKeys.nutrition.plans() })
    },
  })
}

export function useUpdateNutritionMeal(planId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ mealId, dto }: { mealId: string; dto: Partial<UpsertNutritionMealDto> }) =>
      nutritionService.updateMeal(planId, mealId, dto),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.nutrition.planDetail(planId) })
      void queryClient.invalidateQueries({ queryKey: queryKeys.nutrition.plans() })
    },
  })
}

export function useDeleteNutritionMeal(planId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (mealId: string) => nutritionService.deleteMeal(planId, mealId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.nutrition.planDetail(planId) })
      void queryClient.invalidateQueries({ queryKey: queryKeys.nutrition.plans() })
    },
  })
}

export function useAddNutritionMealItem(planId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ mealId, dto }: { mealId: string; dto: NutritionMealItemInput }) =>
      nutritionService.addMealItem(planId, mealId, dto),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.nutrition.planDetail(planId) })
      void queryClient.invalidateQueries({ queryKey: queryKeys.nutrition.plans() })
    },
  })
}

export function useUpdateNutritionMealItem(planId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      mealId,
      itemId,
      dto,
    }: {
      mealId: string
      itemId: string
      dto: Partial<NutritionMealItemInput>
    }) => nutritionService.updateMealItem(planId, mealId, itemId, dto),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.nutrition.planDetail(planId) })
      void queryClient.invalidateQueries({ queryKey: queryKeys.nutrition.plans() })
    },
  })
}

export function useDeleteNutritionMealItem(planId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ mealId, itemId }: { mealId: string; itemId: string }) =>
      nutritionService.deleteMealItem(planId, mealId, itemId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.nutrition.planDetail(planId) })
      void queryClient.invalidateQueries({ queryKey: queryKeys.nutrition.plans() })
    },
  })
}

export function useCopyNutritionDay(planId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ dayOfWeek, dto }: { dayOfWeek: number; dto: CopyNutritionDayDto }) =>
      nutritionService.copyDay(planId, dayOfWeek, dto),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.nutrition.planDetail(planId) })
      void queryClient.invalidateQueries({ queryKey: queryKeys.nutrition.plans() })
    },
  })
}

export function useAssignNutritionPlan() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ memberId, dto }: { memberId: string; dto: AssignNutritionPlanDto }) =>
      nutritionService.assignPlan(memberId, dto),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.nutrition.plans() })
      void queryClient.invalidateQueries({
        queryKey: queryKeys.nutrition.memberAssignments(variables.memberId),
      })
    },
  })
}

export function useUnassignNutritionPlan(memberId?: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (assignmentId: string) => nutritionService.unassignMember(assignmentId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.nutrition.plans() })
      if (memberId) {
        void queryClient.invalidateQueries({
          queryKey: queryKeys.nutrition.memberAssignments(memberId),
        })
      }
    },
  })
}

export function useSendNutritionConsultation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (dto: SendNutritionConsultationDto) => nutritionService.sendConsultation(dto),
    onSuccess: (_data, variables) => {
      if (variables.assignPlanToMember) {
        void queryClient.invalidateQueries({
          queryKey: queryKeys.nutrition.memberAssignments(variables.memberId),
        })
        void queryClient.invalidateQueries({ queryKey: queryKeys.nutrition.plans() })
      }
    },
  })
}
