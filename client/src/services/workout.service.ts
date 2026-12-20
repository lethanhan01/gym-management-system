import api from './api'

import type {
  ExerciseBodyPart,
  ExerciseEquipment,
  ExerciseMuscle,
  Exercise,
  ExerciseCatalogPage,
  WorkoutPlanExercise,
  WorkoutPlanDay,
  WorkoutPlan,
  PlanAssignment,
  MemberWorkoutPlan,
  WorkoutAssignmentSummary,
  WorkoutAssignmentStatus,
  WorkoutLog,
  CreateExerciseDto,
  UpdateExerciseDto,
  CreateWorkoutPlanDto,
  UpdateWorkoutPlanDto,
  AddPlanDayDto,
  AddPlanExerciseDto,
  UpdatePlanExerciseDto,
  AssignPlanDto,
  CreateWorkoutLogDto,
} from '@/types/workout'

const workoutService = {
  // Exercises
  async getExercises({
    signal,
    ...params
  }: {
    bodyPartId?: number
    targetMuscleId?: number
    equipmentId?: number
    q?: string
    page?: number
    pageSize?: number
    signal?: AbortSignal
  } = {}): Promise<ExerciseCatalogPage> {
    const res = await api.get<{ success: boolean } & ExerciseCatalogPage>('/exercises', {
      params,
      signal,
    })
    return { data: res.data.data, meta: res.data.meta }
  },

  async getBodyParts({ signal }: { signal?: AbortSignal } = {}): Promise<ExerciseBodyPart[]> {
    const res = await api.get<{ success: boolean; data: ExerciseBodyPart[] }>(
      '/exercises/body-parts',
      { signal }
    )
    return res.data.data
  },

  async getEquipments({ signal }: { signal?: AbortSignal } = {}): Promise<ExerciseEquipment[]> {
    const res = await api.get<{ success: boolean; data: ExerciseEquipment[] }>(
      '/exercises/equipments',
      { signal }
    )
    return res.data.data
  },

  async getMuscles({ signal }: { signal?: AbortSignal } = {}): Promise<ExerciseMuscle[]> {
    const res = await api.get<{ success: boolean; data: ExerciseMuscle[] }>('/exercises/muscles', {
      signal,
    })
    return res.data.data
  },

  async createExercise(dto: CreateExerciseDto): Promise<Exercise> {
    const res = await api.post<{ success: boolean; data: Exercise }>('/exercises', dto)
    return res.data.data
  },

  async updateExercise(id: string, dto: UpdateExerciseDto): Promise<Exercise> {
    const res = await api.patch<{ success: boolean; data: Exercise }>(`/exercises/${id}`, dto)
    return res.data.data
  },

  async deleteExercise(id: string): Promise<void> {
    await api.delete(`/exercises/${id}`)
  },

  async getPlanAssignments({
    planId,
    signal,
  }: {
    planId: string
    signal?: AbortSignal
  }): Promise<PlanAssignment[]> {
    const res = await api.get<{ success: boolean; data: PlanAssignment[] }>(
      `/workout-plans/${planId}/assignments`,
      { signal }
    )
    return res.data.data
  },

  async unassignMember(assignmentId: string): Promise<void> {
    await api.delete(`/workout-plans/assignments/${assignmentId}`)
  },

  // Workout Plans
  async getPlans({ signal }: { signal?: AbortSignal } = {}): Promise<WorkoutPlan[]> {
    const res = await api.get<{ success: boolean; data: WorkoutPlan[] }>('/workout-plans', {
      signal,
    })
    return res.data.data
  },

  async getSuggestedPlans({ signal }: { signal?: AbortSignal } = {}): Promise<WorkoutPlan[]> {
    const res = await api.get<{ success: boolean; data: WorkoutPlan[] }>(
      '/workout-plans/suggested',
      { signal }
    )
    return res.data.data
  },

  async getPlan({ id, signal }: { id: string; signal?: AbortSignal }): Promise<WorkoutPlan> {
    const res = await api.get<{ success: boolean; data: WorkoutPlan }>(`/workout-plans/${id}`, {
      signal,
    })
    return res.data.data
  },

  async createPlan(dto: CreateWorkoutPlanDto): Promise<WorkoutPlan> {
    const res = await api.post<{ success: boolean; data: WorkoutPlan }>('/workout-plans', dto)
    return res.data.data
  },

  async updatePlan(id: string, dto: UpdateWorkoutPlanDto): Promise<WorkoutPlan> {
    const res = await api.patch<{ success: boolean; data: WorkoutPlan }>(
      `/workout-plans/${id}`,
      dto
    )
    return res.data.data
  },

  async deletePlan(id: string): Promise<void> {
    await api.delete(`/workout-plans/${id}`)
  },

  async addPlanDay(planId: string, dto: AddPlanDayDto): Promise<WorkoutPlanDay> {
    const res = await api.post<{ success: boolean; data: WorkoutPlanDay }>(
      `/workout-plans/${planId}/days`,
      dto
    )
    return res.data.data
  },

  async updatePlanDay(
    planId: string,
    dayId: string,
    dto: Partial<AddPlanDayDto>
  ): Promise<WorkoutPlanDay> {
    const res = await api.patch<{ success: boolean; data: WorkoutPlanDay }>(
      `/workout-plans/${planId}/days/${dayId}`,
      dto
    )
    return res.data.data
  },

  async deletePlanDay(planId: string, dayId: string): Promise<void> {
    await api.delete(`/workout-plans/${planId}/days/${dayId}`)
  },

  async addPlanExercise(
    planId: string,
    dayId: string,
    dto: AddPlanExerciseDto
  ): Promise<WorkoutPlanExercise> {
    const res = await api.post<{ success: boolean; data: WorkoutPlanExercise }>(
      `/workout-plans/${planId}/days/${dayId}/exercises`,
      dto
    )
    return res.data.data
  },

  async deletePlanExercise(planId: string, dayId: string, peId: string): Promise<void> {
    await api.delete(`/workout-plans/${planId}/days/${dayId}/exercises/${peId}`)
  },

  async updatePlanExercise(
    planId: string,
    dayId: string,
    peId: string,
    dto: UpdatePlanExerciseDto
  ): Promise<WorkoutPlanExercise> {
    const res = await api.patch<{ success: boolean; data: WorkoutPlanExercise }>(
      `/workout-plans/${planId}/days/${dayId}/exercises/${peId}`,
      dto
    )
    return res.data.data
  },

  async assignPlan(memberId: string, dto: AssignPlanDto): Promise<MemberWorkoutPlan> {
    const res = await api.post<{ success: boolean; data: MemberWorkoutPlan }>(
      `/workout-plans/members/${memberId}/assign`,
      dto
    )
    return res.data.data
  },

  async getAssignments({
    memberId,
    signal,
    ...params
  }: {
    memberId: string
    status?: WorkoutAssignmentStatus
    limit?: number
    signal?: AbortSignal
  }): Promise<WorkoutAssignmentSummary[]> {
    const res = await api.get<{ success: boolean; data: WorkoutAssignmentSummary[] }>(
      `/workout-plans/members/${memberId}/assignments`,
      { params: Object.keys(params).length > 0 ? params : undefined, signal }
    )
    return res.data.data
  },

  // Workout Logs
  async getLogs({
    signal,
    ...params
  }: {
    assignmentId?: string
    planDayId?: string
    limit?: number
    page?: number
    pageSize?: number
    signal?: AbortSignal
  } = {}): Promise<WorkoutLog[]> {
    const res = await api.get<{ success: boolean; data: WorkoutLog[] }>('/workout-logs', {
      params,
      signal,
    })
    return res.data.data
  },

  async createLog(dto: CreateWorkoutLogDto): Promise<WorkoutLog> {
    const res = await api.post<{ success: boolean; data: WorkoutLog }>('/workout-logs', dto)
    return res.data.data
  },

  async updateLog(id: string, dto: { notes?: string; durationMin?: number }): Promise<WorkoutLog> {
    const res = await api.patch<{ success: boolean; data: WorkoutLog }>(`/workout-logs/${id}`, dto)
    return res.data.data
  },
}

export default workoutService
