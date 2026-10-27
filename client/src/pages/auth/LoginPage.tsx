import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useQueryClient } from '@tanstack/react-query'
import { Lock, Mail } from 'lucide-react'
import { authService } from '@/services/auth.service'
import subscriptionService from '@/services/subscription.service'
import { hasActiveSubscription } from '@/utils/subscription'
import { useAuthStore, type AuthUser } from '@/stores/authStore'
import { queryKeys } from '@/lib/query-keys'
import { getApiError, isApiUnauthorized, isNetworkError } from '@/lib/api-error'
import { Form } from '@/components/ui/forms'
import { LineIcon } from '@/components/ui/typography'
import { AuthShell, BtnPrimary, TextLink, MutedLink, Field, PasswordField, ErrorMsg } from './_authui'

const roleRouteMap: Record<string, string> = {
  member: '/member',
  trainer: '/trainer',
  staff: '/staff',
  owner: '/owner',
}

export default function LoginPage() {
  const location = useLocation()
  const [email, setEmail] = useState(() => new URLSearchParams(location.search).get('email') ?? '')
  const [pass, setPass] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [lineLoading, setLineLoading] = useState(false)
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const setAuth = useAuthStore(state => state.setAuth)
  const clearAuth = useAuthStore(state => state.clearAuth)
  const { t } = useTranslation('auth')

  async function resolveMemberSubscription(user: AuthUser, token: string) {
    const memberId = String(user.memberId)
    try {
      const subs = await subscriptionService.getByMember(memberId, {
        accessToken: token,
        suppressAuthRedirect: true,
      })
      const hasActiveSub = hasActiveSubscription(subs)
      setAuth(user, token, 'credentials')
      queryClient.setQueryData(queryKeys.subscription.member(memberId), {
        subscriptions: subs,
        hasActiveSub,
      })
      if (hasActiveSub) {
        navigate('/member', { replace: true })
        return
      }

      const pendingSub = subs.find((s) => s.status === 'pending' && s.package)
      if (pendingSub?.package) {
        navigate('/member/subscription/buy/payment', {
          replace: true,
          state: {
            packageId: pendingSub.packageId,
            packageName: pendingSub.package.name,
            price: Number(pendingSub.package.price),
            durationDays: pendingSub.package.durationDays,
            trainerId: pendingSub.trainerId,
            subscriptionId: pendingSub.subscriptionId,
          },
        })
      } else {
        navigate('/member/subscription/setup', { replace: true })
      }
    } catch (subscriptionError) {
      if (isApiUnauthorized(subscriptionError)) {
        clearAuth()
        queryClient.removeQueries({ queryKey: queryKeys.subscription.all })
        setError(t('login.invalidCredentials'))
        return
      }

      setAuth(user, token, 'credentials')
      const query = queryClient.getQueryCache().build(queryClient, {
        queryKey: queryKeys.subscription.member(memberId),
      })
      query.setState({
        status: 'error',
        error: subscriptionError as Error,
        fetchStatus: 'idle',
        errorUpdatedAt: Date.now(),
      })
      navigate('/member', { replace: true })
    }
  }

  function handleLoginError(err: unknown) {
    console.error('[LoginPage] login error:', err)
    const response = (err as { response?: { status?: number; data?: { code?: string; message?: string } } })?.response
    if (response?.status === 403 && response.data?.code === 'EMAIL_NOT_VERIFIED') {
      navigate('/member/verify-email', { state: { email: email.trim().toLowerCase() } })
      return
    }

    if (isNetworkError(err)) {
      setError(t('login.networkError'))
      return
    }

    if (response?.status === 401) {
      setError(t('login.invalidCredentials'))
      return
    }

    if (response?.status === 403) {
      setError(response.data?.message || t('login.accountLocked'))
      return
    }

    if (response?.status && response.status >= 500) {
      setError(t('login.serverError'))
      return
    }

    setError(getApiError(err, t('login.invalidCredentials')))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const { user, token } = await authService.login(email, pass)
      queryClient.removeQueries({ queryKey: queryKeys.subscription.all })

      const isMember = user.roles.includes('member')

      if (isMember && user.memberId) {
        await resolveMemberSubscription(user, token)
      } else if (isMember) {
        // DashboardLayout refreshes /auth/me once and owns the missing-profile error state.
        setAuth(user, token, 'credentials')
        navigate('/member', { replace: true })
      } else {
        setAuth(user, token, 'credentials')
        navigate(roleRouteMap[user.roles[0]] ?? '/', { replace: true })
      }
    } catch (err) {
      handleLoginError(err)
    } finally {
      setLoading(false)
    }
  }

  function handleLineLogin() {
    setLineLoading(true)
    setError('')
    // Full page redirect — để LiffEntryPage xử lý liff.init() và LINE auth params đúng cách.
    // React Router navigate('/liff') bỏ qua LINE redirect, khiến LIFF auto-redirect
    // về LIFF Endpoint URL thay vì redirectUri được chỉ định.
    window.location.href = '/liff'
  }

  return (
    <AuthShell>
      <Form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
        <div className="text-center space-y-1.5">
          <h1 className="text-2xl font-bold text-white">{t('login.title')}</h1>
          <p className="text-sm text-white/70">{t('login.subtitle')}</p>
        </div>

        <div className="space-y-4">
          <Field
            label={t('login.email')}
            type="email"
            name="email"
            autoComplete="email"
            placeholder="ten@email.com"
            value={email}
            onChange={setEmail}
            icon={Mail}
          />
          <PasswordField
            label={t('login.password')}
            name="current-password"
            autoComplete="current-password"
            placeholder="••••••••"
            value={pass}
            onChange={setPass}
            icon={Lock}
          />
        </div>

        <div className="flex justify-end">
          <MutedLink to="/forgot-password">{t('login.forgotPassword')}</MutedLink>
        </div>

        {error && <ErrorMsg message={error} />}

        <BtnPrimary type="submit" disabled={loading} className="h-[52px]">
          {loading ? t('login.submitting') : t('login.submit')}
        </BtnPrimary>

        <div className="relative my-4">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-line-subtle" />
          </div>
          <div className="relative flex justify-center text-xs">
            <span className="bg-surface-deep px-2 text-fg-muted">{t('login.or')}</span>
          </div>
        </div>

        <BtnPrimary 
          type="button" 
          onClick={handleLineLogin} 
          disabled={lineLoading || loading}
          className="h-[52px] bg-[var(--brand-line-green)] text-[var(--brand-line-contrast)] hover:bg-[var(--brand-line-green-hover)]"
        >
          {lineLoading ? (
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
          ) : (
            <LineIcon size={20} className="fill-white text-white" />
          )}
          {t('login.lineLogin')}
        </BtnPrimary>

        <p className="text-center text-sm text-white/70">
          <TextLink to="/member/register">{t('login.noAccount')}</TextLink>
        </p>
      </Form>
    </AuthShell>
  )
}
