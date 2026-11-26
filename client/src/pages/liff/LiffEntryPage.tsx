import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { initLiff } from '@/lib/liff'
import { authService } from '@/services/auth.service'
import { useAuthStore } from '@/stores/authStore'
import { getApiError } from '@/lib/api-error'
import { Button, ButtonLink } from '@/components/ui/actions'
import { Box } from '@/components/ui/layout'
import { LanguageSwitcher } from '@/components/ui/typography'
import { Spinner } from '@/components/shared/spinner/Spinner'

import { extractLiffRedirectPath, getCleanLiffRedirectUri, storeLiffRedirectPath, consumeLiffRedirectPath } from './liff-redirect'

type LiffInstance = Awaited<ReturnType<typeof initLiff>>

async function syncLineLanguage(liffInstance: LiffInstance, i18nInstance: { language: string; changeLanguage: (l: string) => Promise<unknown> }) {
  const savedLocale = localStorage.getItem('gym-locale')
  if (!savedLocale && typeof liffInstance.getLanguage === 'function') {
    const liffLang = liffInstance.getLanguage() || ''
    const detectedLang = liffLang.toLowerCase().startsWith('ja') ? 'ja' : 'vi'
    if (i18nInstance.language !== detectedLang) {
      await i18nInstance.changeLanguage(detectedLang)
    }
    document.documentElement.lang = detectedLang
    localStorage.setItem('gym-locale', detectedLang)
  }
}

function handleLiffOAuthRedirect(
  liffInstance: LiffInstance,
  cleanRedirectUri: string,
  pathToStore: string,
  shouldLogout = false
) {
  storeLiffRedirectPath(pathToStore)
  if (shouldLogout) {
    liffInstance.logout()
  }
  liffInstance.login({ redirectUri: cleanRedirectUri })
}

function isTokenExpired(decoded: { exp?: number } | null): boolean {
  if (decoded && typeof decoded.exp === 'number') {
    const expMs = decoded.exp * 1000
    return expMs - 30_000 <= Date.now()
  }
  return false
}

export default function LiffEntryPage() {
  const { t, i18n } = useTranslation(['auth', 'common'])
  const navigate = useNavigate()
  const setAuth = useAuthStore((s) => s.setAuth)
  const [error, setError] = useState<string | null>(null)
  const [attemptCount, setAttemptCount] = useState(0)
  const attemptCountRef = useRef(0)
  const lastAttemptTimeRef = useRef(0)
  const MAX_ATTEMPTS = 3
  const CIRCUIT_BREAKER_DELAY = 5000

  useEffect(() => {
    let cancelled = false

    async function run() {
      // Circuit breaker logic
      if (attemptCountRef.current >= MAX_ATTEMPTS) {
        const timeSinceLastAttempt = Date.now() - lastAttemptTimeRef.current
        if (timeSinceLastAttempt < CIRCUIT_BREAKER_DELAY) {
          return
        }
      }

      try {
        const redirectPath = extractLiffRedirectPath(window.location.search)

        const liff = await initLiff()
        lastAttemptTimeRef.current = Date.now()

        if (window.location.search.includes('liff.state') || window.location.search.includes('code=')) {
          const cleanUrl = `/liff?redirect=${encodeURIComponent(redirectPath)}`
          window.history.replaceState(null, '', cleanUrl)
        }

        const redirectFromStorage = consumeLiffRedirectPath()
        await syncLineLanguage(liff, i18n)

        const cleanRedirectUri = getCleanLiffRedirectUri()
        const targetPathToStore = redirectFromStorage || redirectPath

        if (!liff.isLoggedIn()) {
          if (attemptCountRef.current >= MAX_ATTEMPTS) {
            setError(t('liff.maxAttemptsError'))
            return
          }
          handleLiffOAuthRedirect(liff, cleanRedirectUri, targetPathToStore)
          attemptCountRef.current += 1
          setAttemptCount(attemptCountRef.current)
          return
        }

        if (isTokenExpired(liff.getDecodedIDToken())) {
          if (attemptCountRef.current >= MAX_ATTEMPTS) {
            setError(t('liff.sessionExpired'))
            return
          }
          handleLiffOAuthRedirect(liff, cleanRedirectUri, targetPathToStore, true)
          attemptCountRef.current += 1
          setAttemptCount(attemptCountRef.current)
          return
        }

        const idToken = liff.getIDToken()
        if (!idToken) throw new Error(t('liff.idTokenError'))

        const { user, token } = await authService.lineLogin(idToken)
        if (cancelled) return

        setAuth(user, token, 'line')

        // Di chuyen toi redirect path tu sessionStorage (neu co), neu khong thi redirectPath tu URL
        const finalRedirectPath = redirectFromStorage || redirectPath
        navigate(finalRedirectPath, { replace: true })
      } catch (err) {
        if (cancelled) return
        setError(getApiError(err, t('error.network', { ns: 'common' })))
      }
    }

    void run()
    return () => {
      cancelled = true
    }
  }, [i18n, navigate, setAuth, t])

  const circuitBreakerError =
    attemptCount >= MAX_ATTEMPTS ? t('liff.circuitBreakerError') : null
  const displayError = error ?? circuitBreakerError

  return (
    <>
      <Box className="fixed top-4 right-5 z-50">
        <LanguageSwitcher />
      </Box>
      <main className="flex min-h-screen items-center justify-center bg-background">
        {displayError ? (
          <section className="text-center">
            <p className="text-error mb-4">{displayError}</p>
            <Box className="space-x-2">
              <Button
                type="button"
                variant="primary"
                onClick={() => window.location.reload()}
              >
                {t('liff.retry')}
              </Button>
              <ButtonLink to="/login" variant="secondary">
                {t('liff.backToLogin')}
              </ButtonLink>
            </Box>
          </section>
        ) : (
          <section className="text-center">
            <Spinner size={40} className="mb-4 text-action-primary mx-auto block" />
            <p className="text-on-surface-variant text-sm">{t('liff.loggingIn')}</p>
            <p className="text-on-surface-variant text-xs mt-2 opacity-70">
              Loading {attemptCount}/{MAX_ATTEMPTS}
            </p>
          </section>
        )}
      </main>
    </>
  )
}
