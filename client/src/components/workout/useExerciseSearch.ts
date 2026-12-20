import { useCallback, useEffect, useRef, useState } from 'react'
import workoutService from '@/services/workout.service'
import type { Exercise } from '@/types/workout'

export interface UseExerciseSearchParams {
  search: string
  bodyPartId?: number
  targetMuscleId?: number
  equipmentId?: number
}

export function useExerciseSearch({
  search,
  bodyPartId,
  targetMuscleId,
  equipmentId,
}: UseExerciseSearchParams) {
  const [exercises, setExercises] = useState<Exercise[]>([])
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalCount, setTotalCount] = useState(0)
  const [loading, setLoading] = useState(false)
  const [loadingMore, setLoadingMore] = useState(false)

  const requestSeq = useRef(0)

  const fetchExercises = useCallback(
    async (
      q: string,
      bpId: number | undefined,
      mId: number | undefined,
      eqId: number | undefined
    ) => {
      const seq = ++requestSeq.current
      setLoading(true)
      try {
        const res = await workoutService.getExercises({
          q: q.trim() || undefined,
          bodyPartId: bpId,
          targetMuscleId: mId,
          equipmentId: eqId,
          page: 1,
          pageSize: 24,
        })
        if (seq === requestSeq.current) {
          setExercises(res.data)
          setPage(res.meta.page)
          setTotalPages(res.meta.totalPages)
          setTotalCount(res.meta.total)
        }
      } catch (err) {
        if (seq === requestSeq.current) {
          console.error('Failed to fetch exercises', err)
        }
      } finally {
        if (seq === requestSeq.current) {
          setLoading(false)
        }
      }
    },
    []
  )

  useEffect(() => {
    void fetchExercises(search, bodyPartId, targetMuscleId, equipmentId)
  }, [search, bodyPartId, targetMuscleId, equipmentId, fetchExercises])

  const handleLoadMore = useCallback(async () => {
    if (loadingMore || page >= totalPages) return
    setLoadingMore(true)
    const nextPage = page + 1
    try {
      const res = await workoutService.getExercises({
        q: search.trim() || undefined,
        bodyPartId,
        targetMuscleId,
        equipmentId,
        page: nextPage,
        pageSize: 24,
      })
      setExercises((prev) => [...prev, ...res.data])
      setPage(res.meta.page)
      setTotalPages(res.meta.totalPages)
      setTotalCount(res.meta.total)
    } catch (err) {
      console.error('Failed to load more exercises', err)
    } finally {
      setLoadingMore(false)
    }
  }, [bodyPartId, equipmentId, loadingMore, page, search, targetMuscleId, totalPages])

  return {
    exercises,
    page,
    totalPages,
    totalCount,
    loading,
    loadingMore,
    handleLoadMore,
  }
}
