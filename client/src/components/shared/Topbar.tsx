import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { User, CreditCard, LogOut, ShoppingBag } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useAuthStore } from '@/stores/authStore'
import { useSubscriptionStore } from '@/stores/subscriptionStore'
import {
  LanguageSwitcher,
  ThemeToggle,
  ThemeSegmentedControl,
  Avatar,
  Button,
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from '@/components/ui'
import NotificationBell from '@/components/shared/NotificationBell'
import { cn } from '@/lib/utils'

export default function Topbar({ className }: { className?: string } = {}) {
  const user = useAuthStore((state) => state.user)
  const clearAuth = useAuthStore((state) => state.clearAuth)
  const clearSubscription = useSubscriptionStore((state) => state.clear)
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const { t: tCommon } = useTranslation('common')
  const { t: tMember } = useTranslation('member')

  const role = user?.roles[0]
  const initials = user?.fullName
    ? user.fullName.trim().charAt(0).toUpperCase()
    : '?'

  const hasActiveSub = useSubscriptionStore((s) => s.hasActiveSub)
  const showSubCta = role === 'member' && hasActiveSub === false && pathname !== '/member/subscription/setup'

  function goProfile() {
    setOpen(false)
    const isOwnerInStaffMode = role === 'owner' && pathname.startsWith('/staff')
    navigate(`/${isOwnerInStaffMode ? 'staff' : role}/profile`)
  }

  function goPayment() {
    setOpen(false)
    navigate('/member/payment-accounts')
  }

  function handleLogout() {
    setOpen(false)
    clearSubscription()
    clearAuth()
    navigate('/login', { replace: true })
  }

  return (
    <header className={cn('fixed top-4 right-5 z-10 flex items-center gap-3', className)}>
      {showSubCta && (
        <Button
          variant="primary"
          size="sm"
          onClick={() => navigate('/member/subscription/setup')}
          leftIcon={<ShoppingBag size={14} />}
          className="hidden sm:inline-flex rounded-full text-xs font-bold"
        >
          {tMember('subscription.setup.title')}
        </Button>
      )}

      <ThemeToggle />
      <LanguageSwitcher />
      <NotificationBell />

      {/* Avatar button + Radix DropdownMenu */}
      <DropdownMenu open={open} onOpenChange={setOpen}>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="flex shrink-0 items-center justify-center rounded-full border-2 border-transparent transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-line-focus cursor-pointer"
            aria-label={tCommon('user.menu', 'Menu người dùng')}
          >
            <Avatar
              src={user?.avatarUrl}
              name={user?.fullName}
              fallback={initials}
              size="sm"
              tone="accent"
              className={cn(open && 'ring-2 ring-line-focus')}
            />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" sideOffset={8} className="w-56 z-20">
          <div className="flex items-center gap-2.5 border-b border-line-subtle px-3 py-2.5">
            <Avatar
              src={user?.avatarUrl}
              name={user?.fullName}
              fallback={initials}
              size="sm"
              tone="accent"
            />
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-semibold text-fg-primary">{user?.fullName}</div>
              <div className="truncate text-xs text-fg-dim">
                {role === 'member' ? (user?.memberCode ?? '--') : user?.email}
              </div>
            </div>
          </div>

          <div className="py-1">
            <DropdownMenuItem onClick={goProfile} className="cursor-pointer">
              <User size={15} className="mr-2 text-fg-secondary" />
              <span>{tCommon('nav.profile')}</span>
            </DropdownMenuItem>
            {role === 'member' && (
              <DropdownMenuItem onClick={goPayment} className="cursor-pointer">
                <CreditCard size={15} className="mr-2 text-fg-secondary" />
                <span>{tMember('paymentAccounts.title')}</span>
              </DropdownMenuItem>
            )}
          </div>

          <div className="border-t border-line-subtle px-3 py-2">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-fg-muted mb-2">
              {tCommon('theme.title')}
            </div>
            <ThemeSegmentedControl size="sm" fullWidth />
          </div>

          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={handleLogout}
            className="text-status-danger-fg focus:bg-status-danger-bg focus:text-status-danger-fg cursor-pointer"
          >
            <LogOut size={15} className="mr-2" />
            <span>{tCommon('nav.logout')}</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  )
}
