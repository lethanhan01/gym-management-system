import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { queryKeys } from '@/lib/query-keys'
import paymentAccountService from '@/services/paymentAccount.service'
import type { CreatePaymentAccountPayload } from '@/types/payment-account'
import { useAuthStore } from '@/stores/authStore'

export function usePaymentAccounts() {
  const queryClient = useQueryClient()
  const user = useAuthStore((state) => state.user)
  const memberId = user?.memberId ?? undefined

  const {
    data: accounts = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey: queryKeys.payments.accounts(memberId),
    queryFn: ({ signal }) => (memberId ? paymentAccountService.list({ memberId, signal }) : Promise.resolve([])),
    enabled: Boolean(memberId),
  })

  const createMutation = useMutation({
    mutationFn: (payload: CreatePaymentAccountPayload) => {
      if (!memberId) throw new Error('Missing memberId')
      return paymentAccountService.create(memberId, payload)
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.payments.accounts(memberId) })
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (accountId: number) => {
      if (!memberId) throw new Error('Missing memberId')
      return paymentAccountService.remove(memberId, accountId)
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.payments.accounts(memberId) })
    },
  })

  const setDefaultMutation = useMutation({
    mutationFn: (accountId: number) => {
      if (!memberId) throw new Error('Missing memberId')
      return paymentAccountService.setDefault(memberId, accountId)
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.payments.accounts(memberId) })
    },
  })

  return {
    accounts,
    isLoading,
    isError,
    createAccount: createMutation.mutateAsync,
    deleteAccount: deleteMutation.mutateAsync,
    setDefaultAccount: setDefaultMutation.mutateAsync,
    isSaving: createMutation.isPending,
  }
}
