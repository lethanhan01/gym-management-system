import { Suspense, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Analytics } from '@vercel/analytics/react'
import { Toaster } from 'sonner'
import { FullScreenLoader } from './components/shared/spinner/Spinner'
import { ErrorBoundary } from './components/shared/error-boundary/ErrorBoundary'
import { useTheme } from './stores/themeStore'
import { AppRoutes } from './routes'

export default function App() {
  const { i18n } = useTranslation()
  const { resolvedTheme } = useTheme()

  useEffect(() => {
    document.documentElement.lang = i18n.language
  }, [i18n.language])

  return (
    <Suspense fallback={<FullScreenLoader />}>
      <Toaster
        theme={resolvedTheme}
        position="top-right"
        duration={3500}
        visibleToasts={3}
        mobileOffset="12px"
      />
      <Analytics />
      <ErrorBoundary>
        <AppRoutes />
      </ErrorBoundary>
    </Suspense>
  )
}
