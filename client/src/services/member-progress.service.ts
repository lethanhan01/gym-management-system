import api from './api'
import type { MemberProgress, MemberProgressResponse } from '@/types/member-progress'

function toNullableNumber(value: number | string | null): number | null {
  if (value === null) return null
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : null
}

export const memberProgressService = {
  listProgress: async ({
    memberId,
    signal,
    ...params
  }: {
    memberId: string
    from?: string
    to?: string
    limit?: string
    signal?: AbortSignal
  }): Promise<MemberProgress[]> => {
    const res = await api.get<{ success: boolean; data: MemberProgressResponse[] }>(
      `/members/${memberId}/progress`,
      { params: Object.keys(params).length > 0 ? params : undefined, signal }
    )
    return res.data.data.map((progress) => ({
      ...progress,
      weight: toNullableNumber(progress.weight),
      height: toNullableNumber(progress.height),
      bmi: toNullableNumber(progress.bmi),
    }))
  },
}
