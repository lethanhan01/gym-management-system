import { Navigate, Outlet, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/actions'
import { PageErrorState } from '@/components/ui/layout'
import { Spinner } from '@/components/shared/spinner'
import { useAuthStore } from '@/stores/authStore'
import { useActiveSubscription } from '@/hooks/queries/useSubscriptionQueries'
import { RETRYABLE_ERRORS } from './subscription-required.types'

export function SubscriptionRequired() {
  const { t } = useTranslation('member')
  const navigate = useNavigate()
  const clearAuth = useAuthStore((state) => state.clearAuth)
  const {
    hasActiveSub,
    isLoading,
    isError,
    errorCode,
    checkedMemberId,
    refetch,
  } = useActiveSubscription()

  if (isLoading) {
    return (
      <output
        className="flex min-h-[60vh] items-center justify-center"
        aria-label={t('subscription.access.loading')}
      >
        <Spinner size={32} className="text-action-primary" />
      </output>
    )
  }

  if (isError) {
    const code = errorCode ?? 'unknown'
    const message = t(`subscription.access.errors.${code}`)
    const canRetry = RETRYABLE_ERRORS.has(code) && checkedMemberId !== null
    const requiresLogout = code === 'missing_member_profile' || checkedMemberId === null

    return (
      <div className="mx-auto flex min-h-[60vh] max-w-2xl flex-col justify-center gap-4">
        <PageErrorState
          message={message}
          onRetry={canRetry ? () => void refetch() : undefined}
          retryLabel={t('subscription.access.retry')}
        />
        {requiresLogout && (
          <Button
            type="button"
            variant="outline"
            className="self-center"
            onClick={() => {
              clearAuth()
              navigate('/login', { replace: true })
            }}
          >
            {t('subscription.access.logout')}
          </Button>
        )}
      </div>
    )
  }

  if (hasActiveSub === false) {
    return <Navigate to="/member/subscription/setup" replace />
  }

  return <Outlet />
}

export type { SubscriptionCheckErrorCode } from './subscription-required.types'
