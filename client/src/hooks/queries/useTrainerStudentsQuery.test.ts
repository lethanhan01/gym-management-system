import { describe, expect, it, vi, beforeEach } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { useTrainerStudentsQuery } from './useTrainerStudentsQuery'
import { memberService } from '@/services/member.service'
import type { TrainerStudentSummary } from '@/types/member'
import { createQueryWrapper } from '@/test/query-test-utils'

vi.mock('@/services/member.service', () => ({
  memberService: {
    list: vi.fn(),
  },
}))

const sampleStudents: TrainerStudentSummary[] = [
  {
    memberId: 'm-1',
    memberCode: 'MEM-001',
    userId: 'u-1',
    fullName: 'Nguyễn Văn A',
    email: 'a@example.com',
    phone: '0901234567',
    dateOfBirth: '1995-05-15',
    address: 'Hà Nội',
    primaryTrainerId: 'staff-1',
    trainerName: 'HLV Minh',
    createdAt: '2026-01-01',
    status: 'active',
    activeSubscription: null,
  },
]

describe('useTrainerStudentsQuery', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('fetches trainer students successfully with pagination and search', async () => {
    vi.mocked(memberService.list).mockResolvedValue({
      data: sampleStudents,
      total: 1,
      page: 1,
      totalPages: 1,
    })

    const params = { page: 1, pageSize: 10, search: 'Nguyễn' }
    const { result } = renderHook(() => useTrainerStudentsQuery(params), {
      wrapper: createQueryWrapper(),
    })

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true)
    })

    expect(result.current.data).toEqual({
      data: sampleStudents,
      total: 1,
      page: 1,
      totalPages: 1,
    })
    expect(memberService.list).toHaveBeenCalledWith({
      ...params,
      signal: expect.any(AbortSignal),
    })
  })

  it('handles error when fetching trainer students fails', async () => {
    vi.mocked(memberService.list).mockRejectedValue(new Error('Fetch failed'))

    const { result } = renderHook(() => useTrainerStudentsQuery(), {
      wrapper: createQueryWrapper(),
    })

    await waitFor(() => {
      expect(result.current.isError).toBe(true)
    })

    expect(result.current.error).toBeInstanceOf(Error)
    expect(result.current.error?.message).toBe('Fetch failed')
  })
})
