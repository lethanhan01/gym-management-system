import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { usePreviewPromotionMutation } from '@/hooks/queries/usePromotions'
import { getApiError } from '@/lib/api-error'
import promotionService from '@/services/promotion.service'
import type { PromotionPreviewContext, PromotionPreviewResult } from '@/types/promotion'

export interface UsePromotionPreviewParams {
  packageId: string | null | undefined
  context: PromotionPreviewContext
  memberId?: string | null
  referralCode?: string
  enabled?: boolean
}

export function usePromotionPreview({
  packageId,
  context,
  memberId,
  referralCode,
  enabled = true,
}: UsePromotionPreviewParams) {
  const numericPackageId = packageId ? Number(packageId) : 0
  const numericMemberId = memberId ? Number(memberId) : undefined
  const trimmedReferral = referralCode?.trim().toUpperCase() || undefined
  const canAutoPreview = enabled && Number.isInteger(numericPackageId) && numericPackageId > 0

  const [codeInput, setCodeInput] = useState('')
  const [appliedPromoCode, setAppliedPromoCode] = useState<string | null>(null)
  const [manualPreview, setManualPreview] = useState<PromotionPreviewResult | null>(null)
  const [promoError, setPromoError] = useState<string | null>(null)

  const previewMutation = usePreviewPromotionMutation()

  const autoPreviewQuery = useQuery({
    queryKey: [
      'promotions',
      'preview',
      numericPackageId,
      context,
      numericMemberId ?? null,
      trimmedReferral ?? null,
    ],
    queryFn: () =>
      promotionService.preview({
        packageId: numericPackageId,
        context,
        ...(numericMemberId ? { memberId: numericMemberId } : {}),
        ...(trimmedReferral ? { referralCode: trimmedReferral } : {}),
      }),
    enabled: canAutoPreview,
    retry: false,
  })

  useEffect(() => {
    setAppliedPromoCode(null)
    setManualPreview(null)
    setPromoError(null)
    setCodeInput('')
  }, [numericPackageId, numericMemberId, context, trimmedReferral])

  async function applyCode() {
    const normalized = codeInput.trim().toUpperCase()
    if (!normalized || !canAutoPreview) return
    setPromoError(null)
    try {
      const result = await previewMutation.mutateAsync({
        packageId: numericPackageId,
        context,
        ...(numericMemberId ? { memberId: numericMemberId } : {}),
        ...(trimmedReferral ? { referralCode: trimmedReferral } : {}),
        promoCode: normalized,
      })
      setAppliedPromoCode(result.appliedPromoCode ?? normalized)
      setManualPreview(result)
    } catch (err) {
      setPromoError(getApiError(err, 'Mã khuyến mãi không hợp lệ'))
    }
  }

  function removeCode() {
    setAppliedPromoCode(null)
    setManualPreview(null)
    setPromoError(null)
    setCodeInput('')
  }

  const activePreview = manualPreview ?? autoPreviewQuery.data ?? null
  const isFree = activePreview !== null && activePreview.finalAmount === 0

  return {
    codeInput,
    setCodeInput: (val: string) => {
      setCodeInput(val.toUpperCase())
      if (promoError) setPromoError(null)
    },
    appliedPromoCode,
    activePreview,
    isFree,
    promoError,
    autoError: autoPreviewQuery.isError
      ? getApiError(autoPreviewQuery.error, '')
      : null,
    isLoadingAuto: autoPreviewQuery.isLoading,
    isApplying: previewMutation.isPending,
    applyCode,
    removeCode,
  }
}
