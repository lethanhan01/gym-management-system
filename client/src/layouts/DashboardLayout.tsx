import { Suspense, useEffect, useRef, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Menu } from 'lucide-react'
import { Sidebar } from '@/components/shared/sidebar/Sidebar'
import { Topbar } from '@/components/shared/topbar/Topbar'
import { BottomNav } from '@/components/shared/bottom-nav/BottomNav'
import { toast } from '@/lib/toast'
import { PageLoader } from '@/components/shared/spinner/Spinner'
import { ErrorBoundary } from '@/components/shared/error-boundary/ErrorBoundary'
import { Button } from '@/components/ui/actions'
import { useAuthStore } from '@/stores/authStore'
import {
  classifySubscriptionCheckError,
  useSubscriptionStore,
} from '@/stores/subscriptionStore'
import { authService } from '@/services/auth.service'
import { useSubscriptionExpiry } from '@/hooks/useSubscriptionExpiry'
import { useChatNotifications } from '@/hooks/useChatNotifications'
import { FloatingChatWidget } from '@/components/chat/FloatingChatWidget'

const MEMBER_SUBSCRIPTION_SETUP_PATH = '/member/subscription/setup'
const EXPIRED_MEMBER_ALLOWED_PATHS = new Set([
  MEMBER_SUBSCRIPTION_SETUP_PATH,
  '/member/subscription/buy',
  '/member/subscription/buy/payment',
  '/member/subscription/current',
  '/member/subscription/renew',
  '/member/subscription/renew/payment',
  '/member/subscription/history',
  '/member/profile',
  '/member/payment-accounts',
])

function canExpiredMemberAccess(pathname: string): boolean {
  return EXPIRED_MEMBER_ALLOWED_PATHS.has(pathname)
}

export default function DashboardLayout() {
  const user = useAuthStore((state) => state.user)
  const setUser = useAuthStore((state) => state.setUser)
  const hasActiveSub = useSubscriptionStore((state) => state.hasActiveSub)
  const subscriptionStatus = useSubscriptionStore((state) => state.status)
  const checkedMemberId = useSubscriptionStore((state) => state.checkedMemberId)
  const checkSubscription = useSubscriptionStore((state) => state.check)
  const setSubscriptionError = useSubscriptionStore((state) => state.setError)
  const navigate = useNavigate()
  const location = useLocation()
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const refreshedUserIdRef = useRef<string | null>(null)

  const isMember = user?.roles.includes('member') ?? false

  useEffect(() => {
    if (!isMember) return

    const memberId = user?.memberId ? String(user.memberId) : null
    if (memberId) {
      if (checkedMemberId === memberId && subscriptionStatus !== 'idle') return
      void checkSubscription(memberId).catch(() => {
        // Store owns the terminal error state; the guard renders it with retry controls.
      })
      return
    }

    const userId = user?.userId
    if (!userId || refreshedUserIdRef.current === userId) return
    refreshedUserIdRef.current = userId
    let cancelled = false

    void authService
      .me()
      .then((refreshedUser) => {
        if (cancelled) return
        setUser(refreshedUser)
        if (refreshedUser.roles.includes('member') && !refreshedUser.memberId) {
          setSubscriptionError('missing_member_profile')
        }
      })
      .catch((error: unknown) => {
        if (cancelled) return
        const code = classifySubscriptionCheckError(error)
        setSubscriptionError(code === 'unknown' ? 'missing_member_profile' : code)
      })

    return () => {
      cancelled = true
    }
  }, [
    checkSubscription,
    checkedMemberId,
    isMember,
    setSubscriptionError,
    setUser,
    subscriptionStatus,
    user?.memberId,
    user?.userId,
  ])

  useEffect(() => {
    if (!isMember || subscriptionStatus !== 'success' || hasActiveSub !== false) return
    if (canExpiredMemberAccess(location.pathname)) return

    navigate(MEMBER_SUBSCRIPTION_SETUP_PATH, { replace: true })
  }, [hasActiveSub, isMember, location.pathname, navigate, subscriptionStatus])

  useSubscriptionExpiry(() => {
    if (!isMember) return
    toast.error('Gói tập đã hết hạn. Đang chuyển về trang đăng ký...')
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
    toastTimerRef.current = setTimeout(() => {
      navigate(MEMBER_SUBSCRIPTION_SETUP_PATH, { replace: true })
    }, 3000)
  })

  useChatNotifications()

  useEffect(
    () => () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
    },
    []
  )

  const showSidebar = isMember ? hasActiveSub === true : true

  // Trạng thái drawer mobile — chỉ có hiệu lực khi viewport < 768px
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)

  const getDashboardHome = () => {
    const role = user?.roles[0]
    if (role === 'member') return '/member'
    if (role === 'trainer') return '/trainer'
    if (role === 'staff') return '/staff'
    if (role === 'owner') return '/owner'
    return '/'
  }

  return (
    <div
      className={`rogym-dashboard-layout min-h-screen bg-background ${showSidebar ? 'has-sidebar' : ''}`}
    >
      {showSidebar && (
        <>
          {/* Backdrop — chỉ hiện trên mobile khi drawer mở */}
          {isSidebarOpen && (
            <Button
              variant="plain"
              className="rogym-sidebar-backdrop md:hidden"
              aria-label="Đóng menu điều hướng"
              onClick={() => setIsSidebarOpen(false)}
            />
          )}
          <Sidebar isMobileOpen={isSidebarOpen} onCloseMobile={() => setIsSidebarOpen(false)} />
        </>
      )}
      <div className="flex flex-col min-h-screen">
        {/* Mobile Header Bar */}
        <header className="md:hidden fixed top-0 left-0 right-0 h-16 z-40 px-4 bg-surface-base/90 backdrop-blur-md border-b border-line-subtle flex items-center justify-between pointer-events-none">
          {showSidebar ? (
            <Button
              variant="icon"
              onClick={() => setIsSidebarOpen(true)}
              className="pointer-events-auto flex h-10 w-10 items-center justify-center rounded-xl border border-line-subtle bg-surface-card text-fg-primary"
              aria-label="Mở menu điều hướng"
            >
              <Menu size={20} />
            </Button>
          ) : (
            <div className="w-10" />
          )}
        </header>

        {/* Unified Topbar - single instance mounted for both mobile and desktop */}
        <Topbar className="fixed top-3 right-4 z-50 flex items-center gap-2.5 md:top-4 md:right-5 md:gap-3" />

        <main className="flex-1 overflow-auto px-4 sm:px-6 pt-20 pb-24 md:px-6 md:pt-20 md:pb-6">
          <Suspense fallback={<PageLoader />}>
            <ErrorBoundary
              resetKeys={[location.pathname]}
              onNavigateHome={() => navigate(getDashboardHome())}
            >
              <Outlet />
            </ErrorBoundary>
          </Suspense>
        </main>
      </div>
      <BottomNav />
      <FloatingChatWidget />
    </div>
  )
}
