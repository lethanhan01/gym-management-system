import { Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Menu } from 'lucide-react'
import { Sidebar } from '@/components/shared/sidebar/Sidebar'
import { Topbar } from '@/components/shared/topbar/Topbar'
import { BottomNav } from '@/components/shared/bottom-nav/BottomNav'
import { toast } from '@/lib/toast'
import { PageLoader } from '@/components/shared/spinner/Spinner'
import { ErrorBoundary } from '@/components/shared/error-boundary/ErrorBoundary'
import { Button } from '@/components/ui/actions'
import { Box, Flex } from '@/components/ui/layout'
import { useAuthStore } from '@/stores/authStore'
import { useActiveSubscription } from '@/hooks/queries/useSubscriptionQueries'
import { authService } from '@/services/auth.service'
import { useSubscriptionExpiry } from '@/hooks/useSubscriptionExpiry'

const MEMBER_SUBSCRIPTION_SETUP_PATH = '/member/subscription/setup'
const SIDEBAR_STORAGE_KEY = 'rogym-sidebar-expanded'
const DESKTOP_EXPANDED_MEDIA_QUERY = '(min-width: 1024px)'
const HIDE_NAV_PATHS = new Set([
  MEMBER_SUBSCRIPTION_SETUP_PATH,
  '/member/subscription/buy',
  '/member/subscription/buy/payment',
  '/member/subscription/renew',
  '/member/subscription/renew/payment',
])
const EXPIRED_MEMBER_ALLOWED_PATHS = new Set([
  ...HIDE_NAV_PATHS,
  '/member/subscription/current',
  '/member/subscription/history',
  '/member/profile',
  '/member/payment-accounts',
])

function canExpiredMemberAccess(pathname: string): boolean {
  return EXPIRED_MEMBER_ALLOWED_PATHS.has(pathname)
}

function readStoredSidebarPref(): boolean | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(SIDEBAR_STORAGE_KEY)
    if (raw === 'true') return true
    if (raw === 'false') return false
    return null
  } catch {
    return null
  }
}

function getDefaultSidebarExpanded(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return true
  }
  return window.matchMedia(DESKTOP_EXPANDED_MEDIA_QUERY).matches
}

export default function DashboardLayout() {
  const user = useAuthStore((state) => state.user)
  const setUser = useAuthStore((state) => state.setUser)
  const { hasActiveSub, isSuccess } = useActiveSubscription()
  const navigate = useNavigate()
  const location = useLocation()
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const refreshedUserIdRef = useRef<string | null>(null)

  const isMember = user?.roles.includes('member') ?? false

  useEffect(() => {
    if (!isMember) return
    if (user?.memberId) return

    const userId = user?.userId
    if (!userId || refreshedUserIdRef.current === userId) return
    refreshedUserIdRef.current = userId
    let cancelled = false

    void authService
      .me()
      .then((refreshedUser) => {
        if (cancelled) return
        setUser(refreshedUser)
      })
      .catch(() => {
        // Ignored, user will retry on subsequent action
      })

    return () => {
      cancelled = true
    }
  }, [isMember, setUser, user?.memberId, user?.userId])

  useEffect(() => {
    if (!isMember || !isSuccess || hasActiveSub !== false) return
    if (canExpiredMemberAccess(location.pathname)) return

    navigate(MEMBER_SUBSCRIPTION_SETUP_PATH, { replace: true })
  }, [hasActiveSub, isMember, isSuccess, location.pathname, navigate])

  useSubscriptionExpiry(() => {
    if (!isMember) return
    toast.error('Gói tập đã hết hạn. Đang chuyển về trang đăng ký...')
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
    toastTimerRef.current = setTimeout(() => {
      navigate(MEMBER_SUBSCRIPTION_SETUP_PATH, { replace: true })
    }, 3000)
  })

  useEffect(
    () => () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
    },
    []
  )

  const [sidebarPref, setSidebarPref] = useState<boolean | null>(readStoredSidebarPref)
  const [isDesktopWide, setIsDesktopWide] = useState<boolean>(getDefaultSidebarExpanded)
  const isSidebarExpanded = sidebarPref ?? isDesktopWide

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return
    const mediaQuery = window.matchMedia(DESKTOP_EXPANDED_MEDIA_QUERY)
    const handleChange = (event: MediaQueryListEvent) => {
      setIsDesktopWide(event.matches)
    }
    setIsDesktopWide(mediaQuery.matches)
    mediaQuery.addEventListener('change', handleChange)
    return () => mediaQuery.removeEventListener('change', handleChange)
  }, [])

  const handleToggleSidebar = () => {
    const next = !isSidebarExpanded
    setSidebarPref(next)
    try {
      window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next))
    } catch {
      // Ignore storage quota or private mode restrictions
    }
  }

  // Trạng thái drawer mobile — chỉ có hiệu lực khi viewport < 768px
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const contentRef = useRef<HTMLElement>(null)
  const [hasNestedMain, setHasNestedMain] = useState(false)

  useLayoutEffect(() => {
    const node = contentRef.current
    if (!node) return

    const syncNestedMain = () => {
      setHasNestedMain(Boolean(node.querySelector('main, [role="main"]')))
    }

    syncNestedMain()
    const observer = new MutationObserver(syncNestedMain)
    observer.observe(node, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['role'],
    })
    return () => observer.disconnect()
  }, [location.pathname])

  const getDashboardHome = () => {
    const role = user?.roles[0]
    if (role === 'member') return '/member'
    if (role === 'trainer') return '/trainer'
    if (role === 'staff') return '/staff'
    if (role === 'owner') return '/owner'
    return '/'
  }

  const isChatRoute = location.pathname === '/member/chat' || location.pathname === '/trainer/chat'
  const showSidebar = !HIDE_NAV_PATHS.has(location.pathname)
  const sidebarShellClass = showSidebar
    ? isSidebarExpanded
      ? 'has-sidebar is-sidebar-expanded'
      : 'has-sidebar'
    : ''

  return (
    <Box className={`rogym-dashboard-layout min-h-screen bg-background ${sidebarShellClass}`}>
      {/* Backdrop — chỉ hiện trên mobile khi drawer mở */}
      {showSidebar && isSidebarOpen && (
        <Button
          variant="plain"
          className="rogym-sidebar-backdrop md:hidden"
          aria-label="Đóng menu điều hướng"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}
      {showSidebar && (
        <Sidebar
          isExpanded={isSidebarExpanded}
          onToggleExpand={handleToggleSidebar}
          isMobileOpen={isSidebarOpen}
          onCloseMobile={() => setIsSidebarOpen(false)}
        />
      )}
      <Flex
        direction="column"
        className={`rogym-dashboard-main min-w-0 ${isChatRoute ? 'h-dvh overflow-hidden' : 'min-h-screen'}`}
      >
        {isChatRoute ? (
          <Flex
            align="center"
            justify="between"
            className="shrink-0 h-16 z-40 px-3 sm:px-5 bg-surface-base/90 backdrop-blur-md border-b border-line-subtle gap-2"
          >
            <Button
              variant="icon"
              onClick={() => setIsSidebarOpen(true)}
              className="md:hidden flex h-11 w-11 items-center justify-center rounded-xl border border-line-subtle bg-surface-card text-fg-primary"
              aria-label="Mở menu điều hướng"
            >
              <Menu size={20} />
            </Button>
            <Topbar className="static top-auto right-auto z-auto ml-auto flex items-center gap-2.5 md:gap-3" />
          </Flex>
        ) : (
          <>
            {/* Mobile Header Bar */}
            <header className="md:hidden fixed top-0 left-0 right-0 h-16 z-40 px-4 bg-surface-base/90 backdrop-blur-md border-b border-line-subtle flex items-center justify-between pointer-events-none">
              {showSidebar && (
                <Button
                  variant="icon"
                  onClick={() => setIsSidebarOpen(true)}
                  className="pointer-events-auto flex h-11 w-11 items-center justify-center rounded-xl border border-line-subtle bg-surface-card text-fg-primary"
                  aria-label="Mở menu điều hướng"
                >
                  <Menu size={20} />
                </Button>
              )}
            </header>

            {/* Unified Topbar - single instance mounted for both mobile and desktop */}
            <Topbar className="fixed top-3 right-4 z-50 flex items-center gap-2.5 md:top-4 md:right-5 md:gap-3" />
          </>
        )}

        <Box
          ref={contentRef}
          role={hasNestedMain ? undefined : 'main'}
          className={
            isChatRoute
              ? 'flex-1 min-h-0 min-w-0 overflow-hidden p-0'
              : `flex-1 min-w-0 overflow-auto px-4 sm:px-6 pt-20 md:px-6 md:pt-20 ${showSidebar ? 'pb-24 md:pb-6' : 'pb-6'}`
          }
        >
          <Suspense fallback={<PageLoader />}>
            <ErrorBoundary
              resetKeys={[location.pathname]}
              onNavigateHome={() => navigate(getDashboardHome())}
            >
              <Outlet />
            </ErrorBoundary>
          </Suspense>
        </Box>
      </Flex>
      {!isChatRoute && showSidebar && <BottomNav />}
    </Box>
  )
}
